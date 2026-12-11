import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';
import { SpriteAnimator } from '../core/animator.js';
import { sound } from '../core/sound.js';

export class Player {
  constructor() {
    const cfg = CONFIG.PLAYER;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;
    this.speed = cfg.SPEED;

    this.x = cfg.START_X;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.velocityY = 0;
    this.isGrounded = true;
    this.isCrouching = false;
    this.facing = 1; // 1 — смотрит вправо, -1 — смотрит влево

    // Таймер плавного разгона для спринта
    this.runTimer = 0;

    // Здоровье и неуязвимость
    this.maxHealth = cfg.MAX_HEALTH;
    this.health = this.maxHealth;
    this.invulnerableTimer = 0;

    // Боевая система (кулак и жёлтая термосумка)
    this.isAttacking = false;
    this.attackType = 'punch'; // 'punch' (кулак) или 'bag' (термосумка)
    this.attackTimer = 0;
    this.attackDuration = 0;
    this.attackCooldownTimer = 0;
    this.hasHitInCurrentSwing = false;

    // Покадровая анимация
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

  // Возвращает зону удара, силу урона (1 или 2) и тип атаки ('punch' / 'bag')
  getAttackBox() {
    if (!this.isAttacking) return null;

    const cfg = CONFIG.PLAYER;
    const isBag = (this.attackType === 'bag');

    const range = isBag ? cfg.BAG_ATTACK_RANGE : cfg.ATTACK_RANGE;
    const height = isBag ? cfg.BAG_ATTACK_HEIGHT : cfg.ATTACK_HEIGHT;
    const damage = isBag ? cfg.BAG_ATTACK_DAMAGE : cfg.ATTACK_DAMAGE;

    const boxX = this.facing === 1
      ? this.x + this.width
      : this.x - range;

    const boxY = this.y + Math.round((this.height - height) / 2);

    return {
      x: boxX,
      y: boxY,
      width: range,
      height: height,
      damage: damage,
      type: this.attackType
    };
  }

  takeDamage(amount = 1) {
    if (this.invulnerableTimer > 0 || this.health <= 0) return false;

    this.health = Math.max(0, this.health - amount);
    this.invulnerableTimer = CONFIG.PLAYER.INVULNERABILITY_TIME;
    this.velocityY = -350;
    this.isGrounded = false;
    this.runTimer = 0; // Сбрасываем разгон при получении удара

    return true;
  }

  update(input, platforms, pits, deltaTime) {
    const cfg = CONFIG.PLAYER;

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= deltaTime;
    }

    if (this.attackCooldownTimer > 0) {
      this.attackCooldownTimer -= deltaTime;
    }
    if (this.isAttacking) {
      this.attackTimer -= deltaTime;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
      }
    }

    // Запуск ударов (если нет активного удара и прошла перезарядка)
    if (!this.isAttacking && this.attackCooldownTimer <= 0) {
      if (input.keys.bagAttack) {
        // 1. Тяжёлый удар термосумкой (E или Shift)
        this.isAttacking = true;
        this.attackType = 'bag';
        this.attackDuration = cfg.BAG_ATTACK_DURATION;
        this.attackTimer = cfg.BAG_ATTACK_DURATION;
        this.attackCooldownTimer = cfg.BAG_ATTACK_COOLDOWN;
        this.hasHitInCurrentSwing = false;

        this.x += this.facing * 12;
        sound.playBagSwing();
      } else if (input.keys.attack) {
        // 2. Быстрый удар кулаком (Пробел)
        this.isAttacking = true;
        this.attackType = 'punch';
        this.attackDuration = cfg.ATTACK_DURATION;
        this.attackTimer = cfg.ATTACK_DURATION;
        this.attackCooldownTimer = cfg.ATTACK_COOLDOWN;
        this.hasHitInCurrentSwing = false;
        sound.playPunchSwing();
      }
    }

    let worldScrollSpeed = 0;
    const prevX = this.x;
    let isMovingHorizontally = false;

    // Расчёт плавного разгона при непрерывном беге
    const isTryingToMove = (input.keys.left || input.keys.right) && !(input.keys.left && input.keys.right);

    if (isTryingToMove && !this.isCrouching) {
      this.runTimer = Math.min(cfg.RUN_ACCEL_TIME, this.runTimer + deltaTime);
    } else {
      this.runTimer = 0;
    }

    const sprintProgress = this.runTimer / cfg.RUN_ACCEL_TIME;
    const currentSpeed = cfg.SPEED + (cfg.MAX_RUN_SPEED - cfg.SPEED) * sprintProgress;

    // Ускоряем анимацию ног при спринте (от 120мс до 70мс)
    this.animator.frameInterval = Math.round(cfg.FRAME_INTERVAL - 50 * sprintProgress);

    // 1. Движение влево
    if (input.keys.left) {
      this.x -= currentSpeed * deltaTime;
      this.facing = -1;
      isMovingHorizontally = true;
    }

    // 2. Движение вправо
    if (input.keys.right) {
      this.facing = 1;
      isMovingHorizontally = true;

      if (CONFIG.WORLD.CAMERA_THRESHOLD_X > this.x) {
        this.x += currentSpeed * deltaTime;
      } else {
        this.x += currentSpeed * deltaTime;
        worldScrollSpeed = currentSpeed;
      }
    }

    Physics.resolveHorizontalPlatforms(this, platforms);

    if (input.keys.right && prevX >= CONFIG.WORLD.CAMERA_THRESHOLD_X) {
      if (prevX + currentSpeed * deltaTime - 1 > this.x) {
        worldScrollSpeed = 0;
        this.runTimer = 0; // Сбрасываем разгон при упоре в машину
      } else {
        this.x = CONFIG.WORLD.CAMERA_THRESHOLD_X;
      }
    }

    // 3. Приседание
    if (input.keys.down && this.isGrounded) {
      if (!this.isCrouching) {
        this.isCrouching = true;
        this.y += (cfg.HEIGHT - cfg.CROUCH_HEIGHT);
        this.height = cfg.CROUCH_HEIGHT;
      }
    } else if (this.isCrouching) {
      this.isCrouching = false;
      this.y -= (cfg.HEIGHT - cfg.CROUCH_HEIGHT);
      this.height = cfg.HEIGHT;
    }

    // 4. Прыжок
    if (input.keys.jump && this.isGrounded && !this.isCrouching) {
      this.velocityY = -cfg.JUMP_FORCE;
      this.isGrounded = false;
      sound.playJump();
    }

    // 5. Гравитация с учётом машин и ям
    Physics.applyGravityWithWorld(this, platforms, pits, deltaTime);

    // 6. Ограничение левого края
    if (0 > this.x) this.x = 0;

    // 7. Управление аниматором
    this.animator.flipX = (this.facing === -1);

    if (this.isAttacking && this.attackType === 'bag' && this.animator.hasAnimation('bag_attack')) {
      this.animator.play('bag_attack');
    } else if (this.isAttacking && this.animator.hasAnimation('punch')) {
      this.animator.play('punch');
    } else if (!this.isGrounded && this.animator.hasAnimation('jump')) {
      this.animator.play('jump');
    } else if (isMovingHorizontally && this.isGrounded && this.animator.hasAnimation('run')) {
      this.animator.play('run');
    } else if (this.animator.hasAnimation('idle')) {
      this.animator.play('idle');
    } else if (this.animator.hasAnimation('run')) {
      this.animator.play('run');
    }

    this.animator.update(deltaTime * 1000);

    return worldScrollSpeed;
  }

  draw(ctx) {
    if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 15) % 2 === 0) {
      return;
    }

    // Лёгкий наклон корпуса при ударе термосумкой
    const isBagSwing = this.isAttacking && this.attackType === 'bag';
    const leanOffsetX = isBagSwing ? (this.facing * 8) : 0;

    if (this.hasLoadedAnyAnim) {
      const cfg = CONFIG.PLAYER;
      const finalWidth = cfg.FRAME_WIDTH * cfg.SCALE;
      const finalHeight = cfg.FRAME_HEIGHT * cfg.SCALE;

      const drawX = Math.round(this.x + (this.width - finalWidth) / 2 + leanOffsetX);
      const drawY = Math.round((this.y + this.height) - finalHeight + cfg.SPRITE_OFFSET_Y);

      this.animator.draw(ctx, drawX, drawY);
    } else {
      ctx.fillStyle = CONFIG.PLAYER.BODY_COLOR;
      ctx.fillRect(Math.round(this.x + leanOffsetX), Math.round(this.y), this.width, this.height);
    }

    // Псевдо-анимация ударов
    if (this.isAttacking) {
      const attackBox = this.getAttackBox();

      if (this.attackType === 'bag') {
        const progress = 1 - (this.attackTimer / this.attackDuration);
        const arcOffsetY = Math.round((progress - 0.5) * 26);

        const bagW = 34;
        const bagH = 38;
        const bagY = Math.round(attackBox.y + (attackBox.height - bagH) / 2 + arcOffsetY);
        const bagX = this.facing === 1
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
        const fistX = this.facing === 1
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

    if (CONFIG.PLAYER.SHOW_HITBOX) {
      ctx.strokeStyle = '#FFD300';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(this.x), Math.round(this.y), this.width, this.height);
    }
  }
}
