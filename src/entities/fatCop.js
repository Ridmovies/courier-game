import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class FatCop {
  constructor(startX = 0) {
    const cfg = CONFIG.ENEMIES.FAT_COP;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.speed = cfg.SPEED;
    this.isInvincible = true; // Неуязвим для ударов курьера
    this.animTimer = 0;       // Таймер лёгкой раскачки при беге (для примитива)

    this.velocityY = 0;
    this.isGrounded = true;

    this.sprite = null;
    this.isSpriteLoaded = false;

    if (cfg.SPRITE_IMAGE) {
      SpriteLoader.loadCleanSprite(
        cfg.SPRITE_IMAGE,
        cfg.REMOVE_MAGENTA,
        (cleanedSprite) => {
          this.sprite = cleanedSprite;
          this.isSpriteLoaded = true;
        }
      );
    }
  }

  update(worldScrollSpeed, deltaTime) {
    this.animTimer += deltaTime;

    // Бежит вправо за курьером, при этом учитывает сдвиг экрана мира влево
    const netSpeedX = this.speed - (worldScrollSpeed > 0 ? worldScrollSpeed : 0);
    this.x += netSpeedX * deltaTime;

    // Не даём полицейскому уйти слишком далеко за левый край экрана,
    // чтобы он всегда держал игрока в напряжении неподалёку!
    if (-180 > this.x) {
      this.x = -180;
    }

    Physics.applyGravity(this, deltaTime);
  }

  draw(ctx) {
    const cfg = CONFIG.ENEMIES.FAT_COP;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      const spriteW = cfg.SPRITE_WIDTH;
      const spriteH = cfg.SPRITE_HEIGHT;
      const spriteX = Math.round(this.x + (this.width - spriteW) / 2);
      const spriteY = Math.round((this.y + this.height) - spriteH + cfg.SPRITE_OFFSET_Y);

      const anim = cfg.ANIMATIONS.run;
      const frame = Math.floor(this.animTimer * 1000 / anim.interval) % anim.frames;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.sprite, frame * cfg.FRAME_SIZE, 0, cfg.FRAME_SIZE, cfg.FRAME_SIZE,
        spriteX, spriteY, spriteW, spriteH);
      ctx.restore();
    } else {
      // Временный пиксельный примитив: солидный патрульный в синей форме
      const bobY = Math.round(Math.sin(this.animTimer * 14) * 3); // Лёгкая тряска при беге

      // Широкий тёмно-синий китель и брюки
      ctx.fillStyle = '#1B3B6F';
      ctx.fillRect(drawX + 4, drawY + 26 + bobY, this.width - 8, this.height - 26 - bobY);

      // Чёрный кожаный ремень с золотой пряжкой на животе
      ctx.fillStyle = '#111111';
      ctx.fillRect(drawX + 2, drawY + 76 + bobY, this.width - 4, 10);
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(drawX + this.width - 22, drawY + 75 + bobY, 12, 12);

      // Голова
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(drawX + 22, drawY + 10 + bobY, 40, 18);

      // Полицейская фуражка с кокардой и козырьком
      ctx.fillStyle = '#0D1B2A';
      ctx.fillRect(drawX + 16, drawY + bobY, 52, 10);
      ctx.fillRect(drawX + 54, drawY + 8 + bobY, 22, 4); // Козырёк вправо
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(drawX + 46, drawY + 2 + bobY, 6, 6);  // Кокарда

      // Дубинка в руке
      ctx.fillStyle = '#111111';
      ctx.fillRect(drawX + this.width - 10, drawY + 52 + bobY, 24, 8);
    }

    // Яркая синяя рамка хитбокса неуязвимого преследователя
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#2979FF';
      ctx.lineWidth = 3;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
