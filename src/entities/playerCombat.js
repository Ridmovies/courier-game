import { CONFIG } from '../config.js';
import { sound } from '../core/sound.js';

export class PlayerCombat {
  constructor() {
    this.isAttacking = false;
    this.attackType = 'punch'; // 'punch' или 'bag'
    this.attackTimer = 0;
    this.attackDuration = 0;
    this.attackCooldownTimer = 0;
    this.hasHitInCurrentSwing = false;
  }

  // Возвращает зону удара, силу урона (1 или 2) и тип атаки
  getAttackBox(player) {
    if (!this.isAttacking) return null;

    const cfg = CONFIG.PLAYER;
    const isBag = (this.attackType === 'bag');

    const range = isBag ? cfg.BAG_ATTACK_RANGE : cfg.ATTACK_RANGE;
    const height = isBag ? cfg.BAG_ATTACK_HEIGHT : cfg.ATTACK_HEIGHT;
    const damage = isBag ? cfg.BAG_ATTACK_DAMAGE : cfg.ATTACK_DAMAGE;

    const boxX = player.facing === 1
      ? player.x + player.width
      : player.x - range;

    const boxY = player.y + Math.round((player.height - height) / 2);

    return {
      x: boxX,
      y: boxY,
      width: range,
      height: height,
      damage: damage,
      type: this.attackType
    };
  }

  // Обновление таймеров атаки и запуск новых ударов
  update(input, player, deltaTime) {
    const cfg = CONFIG.PLAYER;

    if (this.attackCooldownTimer > 0) {
      this.attackCooldownTimer -= deltaTime;
    }

    if (this.isAttacking) {
      this.attackTimer -= deltaTime;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
      }
    }

    if (!this.isAttacking && this.attackCooldownTimer <= 0) {
      if (input.keys.bagAttack) {
        this.isAttacking = true;
        this.attackType = 'bag';
        this.attackDuration = cfg.BAG_ATTACK_DURATION;
        this.attackTimer = cfg.BAG_ATTACK_DURATION;
        this.attackCooldownTimer = cfg.BAG_ATTACK_COOLDOWN;
        this.hasHitInCurrentSwing = false;

        player.x += player.facing * 12;
        sound.playBagSwing();
      } else if (input.keys.attack) {
        this.isAttacking = true;
        this.attackType = 'punch';
        this.attackDuration = cfg.ATTACK_DURATION;
        this.attackTimer = cfg.ATTACK_DURATION;
        this.attackCooldownTimer = cfg.ATTACK_COOLDOWN;
        this.hasHitInCurrentSwing = false;
        sound.playPunchSwing();
      }
    }
  }

  // Отрисовка псевдо-анимации удара (сумки или кулака)
  draw(ctx, player) {
    if (!this.isAttacking) return;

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

      ctx.fillStyle = '#222831';
      ctx.fillRect(bagX, bagY + 8, bagW, 6);
      ctx.fillRect(bagX + 10, bagY, 4, bagH);
      ctx.fillRect(bagX + 20, bagY, 4, bagH);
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
