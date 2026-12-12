import { CONFIG } from '../config.js';
import { sound } from '../core/sound.js';

export class PlayerCombat {
  constructor() {
    this.isAttacking = false;
    this.attackType = 'punch'; // 'punch', 'kick' или 'bag'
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

    const boxY = this.attackType === 'kick'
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
      if (input.keys.bagAttack && !player.isCrouching && !input.keys.down) {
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
        this.attackType = player.isGrounded && (input.keys.down || player.isCrouching) ? 'kick' : 'punch';
        this.attackDuration = cfg.ATTACK_DURATION;
        this.attackTimer = cfg.ATTACK_DURATION;
        this.attackCooldownTimer = cfg.ATTACK_COOLDOWN;
        this.hasHitInCurrentSwing = false;
        sound.playPunchSwing();
      }
    }
  }

}
