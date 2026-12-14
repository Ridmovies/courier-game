import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';
import { SpriteAnimator } from '../core/animator.js';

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
    this.facing = -1; // -1 — идёт влево, 1 — идёт вправо

    // Здоровье и бой
    this.health = cfg.MAX_HEALTH;
    this.scoreReward = cfg.SCORE_REWARD;
    this.isDead = false;
    this.hitFlashTimer = 0;

    this.velocityY = 0;
    this.isGrounded = true;

    // Инициализируем модуль покадровой анимации
    this.animator = new SpriteAnimator(cfg.FRAME_WIDTH, cfg.FRAME_HEIGHT, cfg.SCALE);
    this.animator.frameInterval = cfg.FRAME_INTERVAL;
    this.hasLoadedAnyAnim = false;

    if (cfg.ANIMATIONS) {
      for (const [animName, animData] of Object.entries(cfg.ANIMATIONS)) {
        SpriteLoader.loadCleanSprite(
          animData.src,
          cfg.REMOVE_MAGENTA,
          (cleanedSheet) => {
            this.animator.addAnimation(animName, cleanedSheet, animData.frames);
            this.hasLoadedAnyAnim = true;
          }
        );
      }
    }
  }

  takeDamage(amount = 1, knockbackDirection = 1) {
    if (this.isDead) return;

    this.health -= amount;
    this.hitFlashTimer = 0.15;

    this.anchorX += knockbackDirection * 45;
    this.velocityY = -220;
    this.isGrounded = false;

    if (0 >= this.health) {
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

    // Патрулирование влево-вправо
    this.patrolOffset += this.speed * this.facing * deltaTime;

    if (this.patrolOffset >= this.patrolDistance) {
      this.patrolOffset = this.patrolDistance;
      this.facing = -1;
    }
    if (-this.patrolDistance >= this.patrolOffset) {
      this.patrolOffset = -this.patrolDistance;
      this.facing = 1;
    }

    this.x = this.anchorX + this.patrolOffset;
    Physics.applyGravity(this, deltaTime);

    // Обновляем аниматор (предполагаем, что в walk.png гопник нарисован лицом вправо)
    this.animator.flipX = (this.facing === -1);
    if (this.animator.hasAnimation('walk')) {
      this.animator.play('walk');
    }
    this.animator.update(deltaTime * 1000);
  }

  draw(ctx) {
    if (this.isDead) return;

    const cfg = CONFIG.ENEMIES.GOPNIK;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.hasLoadedAnyAnim) {
      const finalWidth = cfg.FRAME_WIDTH * cfg.SCALE;
      const finalHeight = cfg.FRAME_HEIGHT * cfg.SCALE;

      const spriteX = Math.round(this.x + (this.width - finalWidth) / 2);
      const spriteY = Math.round((this.y + this.height) - finalHeight + cfg.SPRITE_OFFSET_Y);

      ctx.save();
      // При получении удара слегка подмигиваем прозрачностью, чтобы чувствовалось попадание
      if (this.hitFlashTimer > 0) {
        ctx.globalAlpha = 0.5;
      }
      this.animator.draw(ctx, spriteX, spriteY);
      ctx.restore();
    } else {
      // Временный примитив (если walk.png ещё не добавлен)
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
