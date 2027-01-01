import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';
import { SpriteAnimator } from '../core/animator.js';
import { Projectile } from './projectile.js';
import { sound } from '../core/sound.js';

export class Cashier {
  constructor(startX) {
    const cfg = CONFIG.ENEMIES.CASHIER;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.health = cfg.MAX_HEALTH;
    this.scoreReward = cfg.SCORE_REWARD;
    this.isDead = false;
    this.hitFlashTimer = 0;

    this.hasThrownInCycle = false;
    this.fallbackTimer = 1.2;

    this.velocityY = 0;
    this.isGrounded = true;

    this.animator = new SpriteAnimator(cfg.FRAME_WIDTH, cfg.FRAME_HEIGHT, cfg.SCALE);
    this.animator.frameInterval = cfg.FRAME_INTERVAL;
    this.isSheetLoaded = false;

    if (cfg.SPRITE_SHEET) {
      SpriteLoader.loadCleanSprite(
        cfg.SPRITE_SHEET,
        cfg.REMOVE_MAGENTA,
        (cleanedSheet) => {
          this.animator.addAnimation('cycle', cleanedSheet, cfg.TOTAL_FRAMES, true);
          this.isSheetLoaded = true;
        }
      );
    }
  }

  takeDamage(amount = 1, knockbackDirection = 1) {
    if (this.isDead) return;

    this.health -= amount;
    this.hitFlashTimer = 0.15;
    this.x += knockbackDirection * 35;
    this.velocityY = -200;
    this.isGrounded = false;

    if (0 >= this.health) {
      this.isDead = true;
    }
  }

  update(worldScrollSpeed, deltaTime, playerX, projectiles) {
    if (this.isDead) return;

    const cfg = CONFIG.ENEMIES.CASHIER;

    if (this.hitFlashTimer > 0) this.hitFlashTimer -= deltaTime;
    if (worldScrollSpeed > 0) this.x -= worldScrollSpeed * deltaTime;

    const distanceToPlayer = this.x - playerX;
    const isPlayerInFront = distanceToPlayer > 40;
    const isPlayerInRange = cfg.THROW_RANGE > distanceToPlayer;

    Physics.applyGravity(this, deltaTime);

    if (this.isSheetLoaded) {
      this.animator.flipX = true;

      if (isPlayerInFront && isPlayerInRange) {
        this.animator.play('cycle');
        this.animator.update(deltaTime * 1000);

        if (this.animator.currentFrame === cfg.THROW_FRAME && !this.hasThrownInCycle) {
          this.hasThrownInCycle = true;
          projectiles.push(new Projectile(this.x - 10, this.y + 30));
          sound.playThrow();
        }

        if (this.animator.currentFrame !== cfg.THROW_FRAME) {
          this.hasThrownInCycle = false;
        }
      } else {
        this.animator.currentFrame = 0;
        this.hasThrownInCycle = false;
      }
    } else if (isPlayerInFront && isPlayerInRange) {
      this.fallbackTimer -= deltaTime;
      if (0 >= this.fallbackTimer) {
        this.fallbackTimer = 1.9;
        projectiles.push(new Projectile(this.x - 10, this.y + 30));
        sound.playThrow();
      }
    }
  }

  draw(ctx) {
    if (this.isDead) return;

    const cfg = CONFIG.ENEMIES.CASHIER;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSheetLoaded) {
      const finalWidth = cfg.FRAME_WIDTH * cfg.SCALE;
      const finalHeight = cfg.FRAME_HEIGHT * cfg.SCALE;
      const spriteX = Math.round(this.x + (this.width - finalWidth) / 2);
      const spriteY = Math.round((this.y + this.height) - finalHeight + cfg.SPRITE_OFFSET_Y);

      ctx.save();
      if (this.hitFlashTimer > 0) ctx.globalAlpha = 0.5;
      this.animator.draw(ctx, spriteX, spriteY);
      ctx.restore();
    } else {
      ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#1D3557';
      ctx.fillRect(drawX, drawY + 24, this.width, this.height - 24);
      ctx.fillStyle = '#F1FAEE';
      ctx.fillRect(drawX + 8, drawY + 42, 26, this.height - 46);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(drawX + 14, drawY + 6, 34, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(drawX + 12, drawY, 38, 8);
      ctx.fillStyle = '#E63946';
      ctx.fillRect(drawX - 6, drawY + 46, 14, 14);
    }

    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#FF3B30';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
