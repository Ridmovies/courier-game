import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class Dog {
  constructor(startX) {
    const cfg = CONFIG.ENEMIES.DOG;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.speed = cfg.SPEED;
    this.health = cfg.MAX_HEALTH;
    this.isDead = false;
    this.isRunning = false;
    this.hitFlashTimer = 0;
    this.animTimer = 0;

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

  // Получение удара от курьера (отбрасывает пса назад, чтобы не укусил в ответ)
  takeDamage(amount = 1, knockbackDirection = 1) {
    if (this.isDead) return;

    this.health -= amount;
    this.hitFlashTimer = 0.12;

    // Отбрасываем пса назад и слегка подбрасываем
    this.x += knockbackDirection * 40;
    this.velocityY = -180;
    this.isGrounded = false;

    if (0 >= this.health) {
      this.isDead = true;
    }
  }

  update(worldScrollSpeed, deltaTime, playerX) {
    if (this.isDead) return;

    const cfg = CONFIG.ENEMIES.DOG;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= deltaTime;
    }

    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }

    const distanceToPlayer = this.x - playerX;
    if (cfg.ACTIVATION_RANGE > distanceToPlayer) {
      this.isRunning = true;
    }

    if (this.isRunning) {
      this.x -= this.speed * deltaTime;
      this.animTimer += deltaTime;
    }

    Physics.applyGravity(this, deltaTime);
  }

  draw(ctx) {
    if (this.isDead) return;

    const cfg = CONFIG.ENEMIES.DOG;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      const spriteW = cfg.SPRITE_WIDTH;
      const spriteH = cfg.SPRITE_HEIGHT;
      const spriteX = Math.round(this.x + (this.width - spriteW) / 2);
      const spriteY = Math.round((this.y + this.height) - spriteH + cfg.SPRITE_OFFSET_Y);

      ctx.save();
      if (this.hitFlashTimer > 0) {
        ctx.globalAlpha = 0.5;
      }
      ctx.drawImage(this.sprite, spriteX, spriteY, spriteW, spriteH);
      ctx.restore();
    } else {
      const legSwing = this.isRunning ? Math.round(Math.sin(this.animTimer * 24) * 5) : 0;

      // При ударе пёс вспыхивает белым
      ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#8D5524';
      ctx.fillRect(drawX + 16, drawY + 12, this.width - 24, 20);

      ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#6F3E18';
      ctx.fillRect(drawX + 2, drawY + 4, 22, 18);

      ctx.fillStyle = '#3E2009';
      ctx.fillRect(drawX + 16, drawY, 6, 8);
      ctx.fillRect(drawX, drawY + 12, 8, 8);

      ctx.fillStyle = '#E63946';
      ctx.fillRect(drawX + 20, drawY + 8, 5, 16);

      ctx.fillStyle = '#6F3E18';
      ctx.fillRect(drawX + this.width - 10, drawY + 8, 10, 6);

      ctx.fillStyle = '#522B0E';
      ctx.fillRect(drawX + 18 + legSwing, drawY + 32, 6, 12);
      ctx.fillRect(drawX + 28 - legSwing, drawY + 32, 6, 12);
      ctx.fillRect(drawX + this.width - 24 - legSwing, drawY + 32, 6, 12);
      ctx.fillRect(drawX + this.width - 14 + legSwing, drawY + 32, 6, 12);
    }

    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#FF3B30';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
