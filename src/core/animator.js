export class SpriteAnimator {
  constructor(spriteWidth, spriteHeight, scale = 2) {
    this.spriteWidth = spriteWidth;   // Ширина 1 кадра в файле
    this.spriteHeight = spriteHeight; // Высота 1 кадра в файле
    this.scale = scale;               // Множитель размера на экране

    this.animations = {};             // Словарь анимаций ('idle', 'run' и т.д.)
    this.currentAnimName = null;      // Активная анимация

    this.currentFrame = 0;            // Текущий кадр (0, 1, 2...)
    this.finished = false;
    this.frameTimer = 0;              // Накопленное время
    this.frameInterval = 120;         // Задержка между кадрами в мс
    this.flipX = false;               // Отражение по горизонтали (true = влево)
  }

  addAnimation(name, image, totalFrames, options = {}) {
    if (!Number.isInteger(totalFrames) || totalFrames < 1) {
      throw new RangeError('Некорректное число кадров: ' + name);
    }
    const positive = n => Number.isFinite(n) && n > 0;
    const interval = positive(options.interval) ? options.interval
      : positive(this.frameInterval) ? this.frameInterval : 120;
    this.animations[name] = {
      image, totalFrames,
      width: positive(options.frameWidth) ? options.frameWidth : this.spriteWidth,
      height: positive(options.frameHeight) ? options.frameHeight : this.spriteHeight,
      duration: positive(options.duration) ? options.duration : interval * totalFrames,
      loop: options.loop !== false,
      playToEnd: options.playToEnd === true
    };
    if (!this.currentAnimName) this.play(name);
  }

  hasAnimation(name) {
    return Boolean(this.animations[name]?.image);
  }

  play(name, restart = false) {
    if (!this.hasAnimation(name) || (!restart && this.currentAnimName === name)) return;
    this.currentAnimName = name;
    this.currentFrame = 0;
    this.frameTimer = 0;
    this.finished = false;
  }

  update(deltaMs) {
    const anim = this.animations[this.currentAnimName];
    if (!anim || this.finished || !Number.isFinite(deltaMs) || deltaMs <= 0) return;
    // Считаем время от начала цикла, сохраняя остаток при переходе через границу.
    this.frameTimer += deltaMs;
    if (this.frameTimer + 1e-7 >= anim.duration) {
      if (!anim.loop) {
        this.finished = true;
        this.currentFrame = anim.totalFrames - 1;
        return;
      }
      this.frameTimer = (this.frameTimer + 1e-7) % anim.duration;
      this.frameTimer = Math.max(0, this.frameTimer - 1e-7);
    }
    this.currentFrame = Math.min(anim.totalFrames - 1,
      Math.floor((this.frameTimer + 1e-7) * anim.totalFrames / anim.duration));
  }

  draw(ctx, x, y) {
    const anim = this.animations[this.currentAnimName];
    if (!anim || !anim.image) return;

    const finalWidth = anim.width * this.scale;
    const finalHeight = anim.height * this.scale;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (this.flipX) {
      ctx.translate(x + finalWidth, y);
      ctx.scale(-1, 1);
      ctx.drawImage(
        anim.image,
        this.currentFrame * anim.width, 0, anim.width, anim.height,
        0, 0, finalWidth, finalHeight
      );
    } else {
      ctx.drawImage(
        anim.image,
        this.currentFrame * anim.width, 0, anim.width, anim.height,
        x, y, finalWidth, finalHeight
      );
    }

    ctx.restore();
  }
}
