import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class Car {
  constructor(startX) {
    const cfg = CONFIG.OBSTACLES.CAR;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    // Подготовка под будущий PNG-спрайт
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

  // Сдвигаем машину влево вместе с дорогой, когда курьер бежит вперёд
  update(worldScrollSpeed, deltaTime) {
    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }
  }

  draw(ctx) {
    const cfg = CONFIG.OBSTACLES.CAR;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      // Когда положишь файл assets/sprites/taxi.png
      const spriteW = cfg.SPRITE_WIDTH;
      const spriteH = cfg.SPRITE_HEIGHT;
      const spriteX = Math.round(this.x + (this.width - spriteW) / 2);
      const spriteY = Math.round((this.y + this.height) - spriteH + cfg.SPRITE_OFFSET_Y);

      ctx.drawImage(this.sprite, spriteX, spriteY, spriteW, spriteH);
    } else {
      // Временный пиксельный хитбокс-примитив (жёлтое такси)
      // Нижняя часть кузова
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(drawX, drawY + 24, this.width, this.height - 32);

      // Кабина сверху
      ctx.fillStyle = '#E9C46A';
      ctx.fillRect(drawX + 34, drawY + 2, this.width - 74, 24);

      // Стёкла
      ctx.fillStyle = '#264653';
      ctx.fillRect(drawX + 42, drawY + 6, 42, 16);
      ctx.fillRect(drawX + 92, drawY + 6, 42, 16);

      // Шашечки такси на борту
      ctx.fillStyle = '#111111';
      ctx.fillRect(drawX + 68, drawY + 34, 10, 8);
      ctx.fillRect(drawX + 88, drawY + 34, 10, 8);
      ctx.fillRect(drawX + 78, drawY + 42, 10, 8);

      // Колёса
      ctx.fillStyle = '#1D1E22';
      ctx.fillRect(drawX + 22, drawY + this.height - 20, 28, 20);
      ctx.fillRect(drawX + this.width - 50, drawY + this.height - 20, 28, 20);
    }

    // Рамка твёрдого хитбокса (голубая, чтобы отличать платформы от врагов и курьера)
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
