import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class DestructibleDoor {
  constructor(startX) {
    const cfg = CONFIG.OBSTACLES.DOOR;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.maxHealth = cfg.MAX_HEALTH;
    this.health = this.maxHealth;
    this.scoreReward = cfg.SCORE_REWARD;

    this.isDestroyed = false;
    this.hitFlashTimer = 0; // Белая вспышка при ударе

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

  // Получение урона от кулака или термосумки
  takeDamage(amount = 1) {
    if (this.isDestroyed) return;

    this.health -= amount;
    this.hitFlashTimer = 0.12;

    if (0 >= this.health) {
      this.health = 0;
      this.isDestroyed = true;
    }
  }

  update(worldScrollSpeed, deltaTime) {
    if (this.isDestroyed) return;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= deltaTime;
    }

    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }
  }

  draw(ctx) {
    if (this.isDestroyed) return;

    const cfg = CONFIG.OBSTACLES.DOOR;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      const spriteW = cfg.SPRITE_WIDTH;
      const spriteH = cfg.SPRITE_HEIGHT;
      const spriteX = Math.round(this.x + (this.width - spriteW) / 2);
      const spriteY = Math.round((this.y + this.height) - spriteH + cfg.SPRITE_OFFSET_Y);

      ctx.drawImage(this.sprite, spriteX, spriteY, spriteW, spriteH);
    } else {
      // Временный пиксельный примитив: заколоченная деревянная дверь
      // Основное полотно двери (вспыхивает белым при ударе)
      ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#6D4C41';
      ctx.fillRect(drawX, drawY, this.width, this.height);

      // Тёмная дверная коробка по краям
      ctx.fillStyle = '#3E2723';
      ctx.fillRect(drawX, drawY, 6, this.height);
      ctx.fillRect(drawX + this.width - 6, drawY, 6, this.height);
      ctx.fillRect(drawX, drawY, this.width, 8);

      // Поперечные доски (баррикада)
      ctx.fillStyle = '#8D6E63';
      ctx.fillRect(drawX - 3, drawY + 60, this.width + 6, 16);
      ctx.fillRect(drawX - 3, drawY + 130, this.width + 6, 16);
      ctx.fillRect(drawX - 3, drawY + 200, this.width + 6, 16);

      // Дверная ручка
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(drawX + 10, drawY + 152, 8, 6);

      // Если дверь уже повреждена — рисуем тёмные трещины!
      if (this.maxHealth > this.health) {
        ctx.fillStyle = '#1A110E';
        ctx.fillRect(drawX + 16, drawY + 85, 6, 35);
        ctx.fillRect(drawX + 22, drawY + 115, 6, 30);
        if (2 >= this.health) {
          ctx.fillRect(drawX + 12, drawY + 165, 8, 45);
        }
      }
    }

    // Фиолетовая рамка хитбокса разрушаемого объекта
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#D500F9';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
