export class SpriteAnimator {
  constructor(spriteWidth, spriteHeight, scale = 2) {
    this.spriteWidth = spriteWidth;   // Ширина 1 кадра в файле
    this.spriteHeight = spriteHeight; // Высота 1 кадра в файле
    this.scale = scale;               // Мнотель размера на экране

    this.animations = {};             // Словарь анимаций ('idle', 'run' и т.д.)
    this.currentAnimName = null;      // Активная анимация

    this.currentFrame = 0;            // Текущий кадр (0, 1, 2...)
    this.frameTimer = 0;              // Накопленное время
    this.frameInterval = 120;         // Задержка между кадрами в мс
    this.flipX = false;               // Отражение по горизонтали (true = влево)
  }

  addAnimation(name, image, totalFrames) {
    this.animations[name] = {
      image: image,
      totalFrames: totalFrames
    };
    if (!this.currentAnimName) {
      this.currentAnimName = name;
    }
  }

    // Проверяет, загружена ли такая анимация (чтобы не переключаться на пустоту)
  hasAnimation(name) {
    return Boolean(this.animations[name] && this.animations[name].image);
  }

  play(name) {
    if (this.currentAnimName !== name && this.animations[name]) {
      this.currentAnimName = name;
      this.currentFrame = 0;
      this.frameTimer = 0;
    }
  }

  play(name) {
    if (this.currentAnimName !== name && this.animations[name]) {
      this.currentAnimName = name;
      this.currentFrame = 0;
      this.frameTimer = 0;
    }
  }

  update(deltaTime) {
    const anim = this.animations[this.currentAnimName];
    if (!anim) return;

    this.frameTimer += deltaTime;
    if (this.frameTimer >= this.frameInterval) {
      this.currentFrame = (this.currentFrame + 1) % anim.totalFrames;
      this.frameTimer = 0;
    }
  }

  draw(ctx, x, y) {
    const anim = this.animations[this.currentAnimName];
    if (!anim || !anim.image) return;

    const finalWidth = this.spriteWidth * this.scale;
    const finalHeight = this.spriteHeight * this.scale;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    if (this.flipX) {
      ctx.translate(x + finalWidth, y);
      ctx.scale(-1, 1);
      ctx.drawImage(
        anim.image,
        this.currentFrame * this.spriteWidth, 0, this.spriteWidth, this.spriteHeight,
        0, 0, finalWidth, finalHeight
      );
    } else {
      ctx.drawImage(
        anim.image,
        this.currentFrame * this.spriteWidth, 0, this.spriteWidth, this.spriteHeight,
        x, y, finalWidth, finalHeight
      );
    }

    ctx.restore();
  }
}
