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
          this.animator.addAnimation(animName, cleanedSheet, animData.frames);
          this.hasLoadedAnyAnim = true;
        }
      );
    }
  }

  update(player, isMovingHorizontally, sprintProgress, deltaTime) {
    const cfg = CONFIG.PLAYER;

    // В приседе шагаем спокойно, а при беге стоя ускоряем кадры от разгона
    if (player.isCrouching) {
      this.animator.frameInterval = cfg.FRAME_INTERVAL;
    } else {
      this.animator.frameInterval = Math.round(cfg.FRAME_INTERVAL - 50 * sprintProgress);
    }

    this.animator.flipX = (player.facing === -1);
    const combat = player.combat;

    // Приоритеты анимаций:
    // 1. Удары (сумкой, ногой в приседе, кулаком стоя)
    if (combat.isAttacking && combat.attackType === 'bag' && this.animator.hasAnimation('bag_attack')) {
      this.animator.play('bag_attack');
    } else if (combat.isAttacking && combat.attackType === 'crouch_kick' && this.animator.hasAnimation('crouch_kick')) {
      this.animator.play('crouch_kick');
    } else if (combat.isAttacking && this.animator.hasAnimation('punch')) {
      this.animator.play('punch');
    }
    // 2. В воздухе (прыжок)
    else if (!player.isGrounded && this.animator.hasAnimation('jump')) {
      this.animator.play('jump');
    }
    // 3. В приседе (ходьба гуськом или присед на месте)
    else if (player.isCrouching && isMovingHorizontally && this.animator.hasAnimation('crouch_walk')) {
      this.animator.play('crouch_walk');
    } else if (player.isCrouching && this.animator.hasAnimation('crouch')) {
      this.animator.play('crouch');
    }
    // 4. Стоя на земле (бег или покой)
    else if (isMovingHorizontally && player.isGrounded && this.animator.hasAnimation('run')) {
      this.animator.play('run');
    } else if (this.animator.hasAnimation('idle')) {
      this.animator.play('idle');
    } else if (this.animator.hasAnimation('run')) {
      this.animator.play('run');
    }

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
