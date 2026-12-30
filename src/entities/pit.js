import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class Pit {
  // type: 'manhole' (открытый люк) или 'trench' (раскопанный асфальт)
  constructor(startX, type = 'manhole') {
    this.type = type;
    const cfg = type === 'trench'
      ? CONFIG.OBSTACLES.TRENCH
      : CONFIG.OBSTACLES.MANHOLE;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    // Располагаем провал прямо на линии дороги (чуть ниже уровня ног курьера)
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - 6;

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

  // Сдвигаем люк/яму влево вместе со скроллом мира
  update(worldScrollSpeed, deltaTime) {
    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }
  }

  draw(ctx) {
    const cfg = this.type === 'trench'
      ? CONFIG.OBSTACLES.TRENCH
      : CONFIG.OBSTACLES.MANHOLE;

    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      const spriteW = cfg.SPRITE_WIDTH;
      const spriteH = cfg.SPRITE_HEIGHT;
      const spriteX = Math.round(this.x + (this.width - spriteW) / 2 + (cfg.SPRITE_OFFSET_X || 0));
      const spriteY = Math.round(drawY + cfg.SPRITE_OFFSET_Y);

      ctx.drawImage(this.sprite, spriteX, spriteY, spriteW, spriteH);
    } else if (this.type === 'manhole') {
      // --- ПРИМИТИВ 1: Открытый канализационный люк ---
      // Серый бетонный обод люка
      ctx.fillStyle = '#7F8C8D';
      ctx.fillRect(drawX - 4, drawY, this.width + 8, this.height);

      // Тёмная бездна внутри люка
      ctx.fillStyle = '#0D1117';
      ctx.fillRect(drawX + 4, drawY + 4, this.width - 8, this.height - 6);

      // Откинутая чугунная крышка люка слева на асфальте
      ctx.fillStyle = '#34495E';
      ctx.fillRect(drawX - 36, drawY + 4, 30, 12);
      ctx.fillStyle = '#5D6D7E';
      ctx.fillRect(drawX - 32, drawY + 6, 22, 4);
    } else {
      // --- ПРИМИТИВ 2: Раскопанный асфальт / стройка ---
      // Рваные края асфальта и тёмная земля внутри траншеи
      ctx.fillStyle = '#4E342E';
      ctx.fillRect(drawX - 4, drawY, this.width + 8, this.height + 6);

      ctx.fillStyle = '#120C0A';
      ctx.fillRect(drawX + 4, drawY + 4, this.width - 8, this.height);

      // Красно-белый строительный барьер (предупреждение перед ямой слева)
      const barrierX = drawX - 24;
      const barrierY = drawY - 34;
      // Ножки барьера
      ctx.fillStyle = '#2C3E50';
      ctx.fillRect(barrierX + 2, barrierY + 12, 4, 24);
      ctx.fillRect(barrierX + 16, barrierY + 12, 4, 24);
      // Полосатая доска
      ctx.fillStyle = '#E74C3C';
      ctx.fillRect(barrierX, barrierY, 22, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(barrierX + 6, barrierY, 5, 12);
      ctx.fillRect(barrierX + 16, barrierY, 4, 12);
    }

    // Оранжевая рамка опасной зоны (хитбокса провала)
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#FF9500';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
