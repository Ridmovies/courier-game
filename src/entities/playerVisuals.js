import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';
import { SpriteAnimator } from '../core/animator.js';

export class PlayerVisuals {
  constructor() {
    const cfg = CONFIG.PLAYER;

    this.animator = new SpriteAnimator(cfg.FRAME_WIDTH, cfg.FRAME_HEIGHT, cfg.SCALE);
    this.animator.frameInterval = cfg.FRAME_INTERVAL;
    this.hasLoadedAnyAnim = false;

    for (const [animName, animData] of Object.entries(cfg.ANIMATIONS)) {
      SpriteLoader.loadCleanSprite(
        animData.src,
        cfg.REMOVE_MAGENTA,
        (cleanedSheet) => {
          const isLoop = (animData.loop !== false);
          this.animator.addAnimation(animName, cleanedSheet, animData.frames, isLoop);
          this.hasLoadedAnyAnim = true;
        }
      );
    }

  }

  update(player, isMovingHorizontally, sprintProgress, deltaTime) {
    const cfg = CONFIG.PLAYER;
    const combat = player.combat;

    // 1. Определяем приоритет и переключаем нужную анимацию
    if (combat.isAttacking && combat.attackType === 'bag' && this.animator.hasAnimation('bag_attack')) {
      this.animator.play('bag_attack');
    } else if (combat.isAttacking && combat.attackType === 'crouch_kick' && this.animator.hasAnimation('crouch_kick')) {
      this.animator.play('crouch_kick');
    } else if (combat.isAttacking && this.animator.hasAnimation('punch')) {
      this.animator.play('punch');
    } else if (!player.isGrounded && this.animator.hasAnimation('jump')) {
      this.animator.play('jump');
    } else if (player.isCrouching && isMovingHorizontally && this.animator.hasAnimation('crouch_walk')) {
      this.animator.play('crouch_walk');
    } else if (player.isCrouching && this.animator.hasAnimation('crouch')) {
      this.animator.play('crouch');
    } else if (isMovingHorizontally && player.isGrounded && this.animator.hasAnimation('run')) {
      this.animator.play('run');
    } else if (this.animator.hasAnimation('idle')) {
      this.animator.play('idle');
    } else if (this.animator.hasAnimation('run')) {
      this.animator.play('run');
    }

    // 2. Настраиваем скорость (задержку между кадрами) для уже выбранной анимации
    const currentAnimName = this.animator.currentAnimName;
    const animConfig = cfg.ANIMATIONS[currentAnimName];

    if (currentAnimName === 'run') {
      const baseRunInterval = (animConfig && animConfig.interval) ? animConfig.interval : cfg.FRAME_INTERVAL;
      this.animator.frameInterval = Math.round(baseRunInterval - 50 * sprintProgress);
    } else if (animConfig && animConfig.interval) {
      this.animator.frameInterval = animConfig.interval;
    } else {
      this.animator.frameInterval = cfg.FRAME_INTERVAL;
    }

    // 3. Разворот влево/вправо и обновление таймера кадров
    this.animator.flipX = (player.facing === -1);
    this.animator.update(deltaTime * 1000);
  }


  draw(ctx, player) {
    const cfg = CONFIG.PLAYER;
    const isBagSwing = player.combat.isAttacking && player.combat.attackType === 'bag';
    const leanOffsetX = isBagSwing ? (player.facing * 8) : 0;

    if (this.hasLoadedAnyAnim) {
      const finalWidth = cfg.FRAME_WIDTH * cfg.SCALE;
      const finalHeight = cfg.FRAME_HEIGHT * cfg.SCALE;

      const drawX = Math.round(player.x + (player.width - finalWidth) / 2 + leanOffsetX);
      const drawY = Math.round((player.y + player.height) - finalHeight + cfg.SPRITE_OFFSET_Y);

      this.animator.draw(ctx, drawX, drawY);
    } else {
      ctx.fillStyle = cfg.BODY_COLOR;
      ctx.fillRect(Math.round(player.x + leanOffsetX), Math.round(player.y), player.width, player.height);
    }

    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#FFD300';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(player.x), Math.round(player.y), player.width, player.height);
    }
  }
}
