import { CONFIG } from '../config.js';
import { sound } from '../core/sound.js';

export class PlayerCombat {
  constructor() {
    this.isAttacking = false;
    this.attackType = 'punch'; // 'punch', 'bag' или 'crouch_kick'
    this.attackTimer = 0;
    this.attackDuration = 0;
    this.attackCooldownTimer = 0;
    this.hasHitInCurrentSwing = false;
  }

  getAttackBox(player) {
    if (!this.isAttacking) return null;

    const cfg = CONFIG.PLAYER;
    const isBag = (this.attackType === 'bag');
    const isKick = (this.attackType === 'crouch_kick');

    const range = isBag ? cfg.BAG_ATTACK_RANGE : cfg.ATTACK_RANGE;
    const height = isBag ? cfg.BAG_ATTACK_HEIGHT : cfg.ATTACK_HEIGHT;
    const damage = isBag ? cfg.BAG_ATTACK_DAMAGE : cfg.ATTACK_DAMAGE;

    const boxX = player.facing === 1
      ? player.x + player.width
      : player.x - range;

    // Если удар ногой в приседе — зона удара идёт у самой земли
    const boxY = isKick
      ? player.y + player.height - height
      : player.y + Math.round((player.height - height) / 2);

    return {
      x: boxX,
      y: boxY,
      width: range,
      height: height,
      damage: damage,
      type: this.attackType
    };
  }

  update(input, player, deltaTime) {
    const cfg = CONFIG.PLAYER;

    if (this.attackCooldownTimer > 0) {
      this.attackCooldownTimer -= deltaTime;
    }

    if (this.isAttacking) {
      this.attackTimer -= deltaTime;
      if (0 >= this.attackTimer) {
        this.isAttacking = false;
      }
    }

    if (!this.isAttacking && 0 >= this.attackCooldownTimer) {
      if (input.keys.bagAttack && !player.isCrouching) {
        // 1. Мощный удар термосумкой стоя (E или Shift)
        this.isAttacking = true;
        this.attackType = 'bag';
        this.attackDuration = cfg.BAG_ATTACK_DURATION;
        this.attackTimer = cfg.BAG_ATTACK_DURATION;
        this.attackCooldownTimer = cfg.BAG_ATTACK_COOLDOWN;
        this.hasHitInCurrentSwing = false;

        player.x += player.facing * 12;
        sound.playBagSwing();
      } else if (input.keys.attack) {
        // 2. Удар ногой в приседе (S + Пробел) ИЛИ быстрый удар кулаком стоя (Пробел)
        this.isAttacking = true;
        this.attackType = player.isCrouching ? 'crouch_kick' : 'punch';
        this.attackDuration = cfg.ATTACK_DURATION;
        this.attackTimer = cfg.ATTACK_DURATION;
        this.attackCooldownTimer = cfg.ATTACK_COOLDOWN;
        this.hasHitInCurrentSwing = false;
        sound.playPunchSwing();
      }
    }
  }

  draw(ctx, player) {
    if (!this.isAttacking) return;

    const anim = player.visuals.animator;

    // Если загружен настоящий спрайт для этого удара — фейковую заглушку не рисуем!
    if (this.attackType === 'bag' && anim.hasAnimation('bag_attack')) return;
    if (this.attackType === 'punch' && anim.hasAnimation('punch')) return;
    if (this.attackType === 'crouch_kick' && anim.hasAnimation('crouch_kick')) return;

    // Запасная фейковая анимация (если файл ещё не добавлен)
    const attackBox = this.getAttackBox(player);

    if (this.attackType === 'bag') {
      const progress = 1 - (this.attackTimer / this.attackDuration);
      const arcOffsetY = Math.round((progress - 0.5) * 26);

      const bagW = 34;
      const bagH = 38;
      const bagY = Math.round(attackBox.y + (attackBox.height - bagH) / 2 + arcOffsetY);
      const bagX = player.facing === 1
        ? Math.round(attackBox.x + attackBox.width - bagW)
        : Math.round(attackBox.x);

      ctx.fillStyle = 'rgba(255, 211, 0, 0.35)';
      ctx.fillRect(Math.round(attackBox.x), attackBox.y, attackBox.width, attackBox.height);

      ctx.fillStyle = '#1A1A1A';
      ctx.fillRect(bagX - 2, bagY - 2, bagW + 4, bagH + 4);
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(bagX, bagY, bagW, bagH);
    } else {
      const fistSize = 18;
      const fistY = Math.round(attackBox.y + (attackBox.height - fistSize) / 2);
      const fistX = player.facing === 1
        ? Math.round(attackBox.x + attackBox.width - fistSize)
        : Math.round(attackBox.x);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(Math.round(attackBox.x), fistY + 4, attackBox.width, fistSize - 8);
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(fistX - 2, fistY - 2, fistSize + 4, fistSize + 4);
      ctx.fillStyle = '#222831';
      ctx.fillRect(fistX, fistY, fistSize, fistSize);
    }
  }
}
