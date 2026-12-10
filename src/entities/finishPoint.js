import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class FinishPoint {
  constructor(startX) {
    const cfg = CONFIG.FINISH;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.pulseTimer = 0; // Таймер для лёгкого мерцания маячка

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
    this.pulseTimer += deltaTime;

    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }
  }

  draw(ctx) {
    const cfg = CONFIG.FINISH;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      const spriteW = cfg.SPRITE_WIDTH;
      const spriteH = cfg.SPRITE_HEIGHT;
      const spriteX = Math.round(this.x + (this.width - spriteW) / 2);
      const spriteY = Math.round((this.y + this.height) - spriteH + cfg.SPRITE_OFFSET_Y);

      ctx.drawImage(this.sprite, spriteX, spriteY, spriteW, spriteH);
    } else {
      // Временный пиксельный примитив: столб с зелёным флажком/вывеской доставки
      // Столб
      ctx.fillStyle = '#2C3E50';
      ctx.fillRect(drawX + 10, drawY + 12, 8, this.height - 12);

      // Флажок / табличка
      const isBright = Math.floor(this.pulseTimer * 4) % 2 === 0;
      ctx.fillStyle = isBright ? '#2ECC71' : '#27AE60';
      ctx.fillRect(drawX + 18, drawY + 16, 40, 28);

      // Пиксельный значок галочки внутри флажка
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(drawX + 26, drawY + 30, 6, 6);
      ctx.fillRect(drawX + 32, drawY + 34, 6, 6);
      ctx.fillRect(drawX + 38, drawY + 26, 6, 8);
      ctx.fillRect(drawX + 44, drawY + 20, 6, 8);
    }

    // Яркая зелёная рамка хитбокса финиша
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#2ECC71';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
