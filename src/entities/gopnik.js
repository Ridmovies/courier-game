import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class Gopnik {
  constructor(startX = CONFIG.ENEMIES.GOPNIK.START_X) {
    const cfg = CONFIG.ENEMIES.GOPNIK;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.anchorX = startX;
    this.patrolOffset = 0;

    this.x = this.anchorX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.speed = cfg.SPEED;
    this.patrolDistance = cfg.PATROL_DISTANCE;
    this.facing = -1;

    // Здоровье и состояние боя
    this.health = cfg.MAX_HEALTH;
    this.isDead = false;
    this.hitFlashTimer = 0; // Таймер белой вспышки при получении удара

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

  // Получение удара от курьера (knockbackDirection: 1 — отбросить вправо, -1 — влево)
  takeDamage(amount = 1, knockbackDirection = 1) {
    if (this.isDead) return;

    this.health -= amount;
    this.hitFlashTimer = 0.15;

    // Отбрасываем гопника назад от удара и слегка подбрасываем
    this.anchorX += knockbackDirection * 45;
    this.velocityY = -220;
    this.isGrounded = false;

    if (this.health <= 0) {
      this.isDead = true;
    }
  }

  update(worldScrollSpeed, deltaTime) {
    if (this.isDead) return;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= deltaTime;
    }

    if (worldScrollSpeed > 0) {
      this.anchorX -= worldScrollSpeed * deltaTime;
    }

    // Патрулирование
    this.patrolOffset += this.speed * this.facing * deltaTime;

    if (this.patrolOffset >= this.patrolDistance) {
      this.patrolOffset = this.patrolDistance;
      this.facing = -1;
    }
    if (this.patrolOffset <= -this.patrolDistance) {
      this.patrolOffset = -this.patrolDistance;
      this.facing = 1;
    }

    this.x = this.anchorX + this.patrolOffset;
    Physics.applyGravity(this, deltaTime);
  }

  draw(ctx) {
    if (this.isDead) return;

    const cfg = CONFIG.ENEMIES.GOPNIK;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      const spriteSize = cfg.SPRITE_SIZE;
      const spriteX = Math.round(this.x + (this.width - spriteSize) / 2);
      const spriteY = Math.round((this.y + this.height) - spriteSize + cfg.SPRITE_OFFSET_Y);

      ctx.save();
      if (this.facing === -1) {
        ctx.translate(spriteX + spriteSize / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(this.sprite, -spriteSize / 2, spriteY, spriteSize, spriteSize);
      } else {
        ctx.drawImage(this.sprite, spriteX, spriteY, spriteSize, spriteSize);
      }
      ctx.restore();
    } else {
      // Если только что получил удар — подсвечиваем белым, иначе обычный костюм
      ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#1B263B';
      ctx.fillRect(drawX, drawY, this.width, this.height);

      ctx.fillStyle = '#FFFFFF';
      const stripeX = this.facing === 1 ? drawX + 6 : drawX + this.width - 10;
      ctx.fillRect(stripeX, drawY + 18, 4, this.height - 20);

      ctx.fillStyle = '#415A77';
      ctx.fillRect(drawX - 2, drawY, this.width + 4, 12);
      const visorX = this.facing === 1 ? drawX + this.width : drawX - 10;
      ctx.fillRect(visorX, drawY + 6, 10, 5);
    }

    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#FF3B30';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
