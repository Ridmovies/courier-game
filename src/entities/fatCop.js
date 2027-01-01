import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';
import { SpriteAnimator } from '../core/animator.js';

export class FatCop {
  constructor(startX = 0) {
    const cfg = CONFIG.ENEMIES.FAT_COP;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.speed = cfg.SPEED;
    this.isInvincible = true;
    this.animTimer = 0;

    this.velocityY = 0;
    this.isGrounded = true;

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

  update(worldScrollSpeed, deltaTime) {
    this.animTimer += deltaTime;

    const netSpeedX = this.speed - (worldScrollSpeed > 0 ? worldScrollSpeed : 0);
    this.x += netSpeedX * deltaTime;

    if (-180 > this.x) {
      this.x = -180;
    }

    Physics.applyGravity(this, deltaTime);

    if (this.hasLoadedAnyAnim && this.animator.hasAnimation('run')) {
      this.animator.play('run');
      this.animator.update(deltaTime * 1000);
    }
  }

  draw(ctx) {
    const cfg = CONFIG.ENEMIES.FAT_COP;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.hasLoadedAnyAnim) {
      const finalWidth = cfg.FRAME_WIDTH * cfg.SCALE;
      const finalHeight = cfg.FRAME_HEIGHT * cfg.SCALE;
      const spriteX = Math.round(this.x + (this.width - finalWidth) / 2);
      const spriteY = Math.round((this.y + this.height) - finalHeight + cfg.SPRITE_OFFSET_Y);

      this.animator.draw(ctx, spriteX, spriteY);
    } else {
      const bobY = Math.round(Math.sin(this.animTimer * 14) * 3);

      ctx.fillStyle = '#1B3B6F';
      ctx.fillRect(drawX + 4, drawY + 26 + bobY, this.width - 8, this.height - 26 - bobY);
      ctx.fillStyle = '#111111';
      ctx.fillRect(drawX + 2, drawY + 76 + bobY, this.width - 4, 10);
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(drawX + this.width - 22, drawY + 75 + bobY, 12, 12);
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(drawX + 22, drawY + 10 + bobY, 40, 18);
      ctx.fillStyle = '#0D1B2A';
      ctx.fillRect(drawX + 16, drawY + bobY, 52, 10);
      ctx.fillRect(drawX + 54, drawY + 8 + bobY, 22, 4);
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(drawX + 46, drawY + 2 + bobY, 6, 6);
      ctx.fillStyle = '#111111';
      ctx.fillRect(drawX + this.width - 10, drawY + 52 + bobY, 24, 8);
    }

    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#2979FF';
      ctx.lineWidth = 3;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
