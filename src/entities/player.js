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
    this.facing = 1; // 1 — вправо, -1 — влево

    // Здоровье и неуязвимость
    this.maxHealth = cfg.MAX_HEALTH;
    this.health = this.maxHealth;
    this.invulnerableTimer = 0;

    // Боевая система
    this.isAttacking = false;
    this.attackTimer = 0;
    this.attackCooldownTimer = 0;
    this.hasHitInCurrentSwing = false;

    // Инициализируем твой модуль покадровой анимации
    this.animator = new SpriteAnimator(cfg.FRAME_WIDTH, cfg.FRAME_HEIGHT, cfg.SCALE);
    this.animator.frameInterval = cfg.FRAME_INTERVAL;
    this.hasLoadedAnyAnim = false;

    // Загружаем все полоски анимаций из конфига через очиститель розового контура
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

  getAttackBox() {
    if (!this.isAttacking) return null;

    const range = CONFIG.PLAYER.ATTACK_RANGE;
    const height = CONFIG.PLAYER.ATTACK_HEIGHT;

    const boxX = this.facing === 1
      ? this.x + this.width
      : this.x - range;

    const boxY = this.y + Math.round((this.height - height) / 2);

    return {
      x: boxX,
      y: boxY,
      width: range,
      height: height
    };
  }

  takeDamage(amount = 1) {
    if (this.invulnerableTimer > 0 || this.health <= 0) return false;

    this.health = Math.max(0, this.health - amount);
    this.invulnerableTimer = CONFIG.PLAYER.INVULNERABILITY_TIME;
    this.velocityY = -350;
    this.isGrounded = false;

    return true;
  }

  update(input, platforms, pits, deltaTime) {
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

    if (input.keys.attack && !this.isAttacking && this.attackCooldownTimer <= 0) {
      this.isAttacking = true;
      this.attackTimer = CONFIG.PLAYER.ATTACK_DURATION;
      this.attackCooldownTimer = CONFIG.PLAYER.ATTACK_COOLDOWN;
      this.hasHitInCurrentSwing = false;
      sound.playPunchSwing();
    }

    let worldScrollSpeed = 0;
    const prevX = this.x;
    let isMovingHorizontally = false;

    // 1. Движение влево
    if (input.keys.left) {
      this.x -= this.speed * deltaTime;
      this.facing = -1;
      isMovingHorizontally = true;
    }

    // 2. Движение вправо
    if (input.keys.right) {
      this.facing = 1;
      isMovingHorizontally = true;

      if (this.x < CONFIG.WORLD.CAMERA_THRESHOLD_X) {
        this.x += this.speed * deltaTime;
      } else {
        this.x += this.speed * deltaTime;
        worldScrollSpeed = this.speed;
      }
    }

    Physics.resolveHorizontalPlatforms(this, platforms);

    if (input.keys.right && prevX >= CONFIG.WORLD.CAMERA_THRESHOLD_X) {
      if (this.x < prevX + this.speed * deltaTime - 1) {
        worldScrollSpeed = 0;
      } else {
        this.x = CONFIG.WORLD.CAMERA_THRESHOLD_X;
      }
    }

    // 3. Приседание
    if (input.keys.down && this.isGrounded) {
      if (!this.isCrouching) {
        this.isCrouching = true;
        this.y += (CONFIG.PLAYER.HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
        this.height = CONFIG.PLAYER.CROUCH_HEIGHT;
      }
    } else if (this.isCrouching) {
      this.isCrouching = false;
      this.y -= (CONFIG.PLAYER.HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
      this.height = CONFIG.PLAYER.HEIGHT;
    }

    // 4. Прыжок
    if (input.keys.jump && this.isGrounded && !this.isCrouching) {
      this.velocityY = -CONFIG.PLAYER.JUMP_FORCE;
      this.isGrounded = false;
      sound.playJump();
    }

    // 5. Гравитация с учётом крыш автомобилей и открытых люков
    Physics.applyGravityWithWorld(this, platforms, pits, deltaTime);

    // 6. Ограничение левого края
    if (this.x < 0) this.x = 0;

    // 7. Управление аниматором (приоритет: Удар -> Прыжок -> Бег -> Покой)
    this.animator.flipX = (this.facing === -1);

    if (this.isAttacking && this.animator.hasAnimation('punch')) {
      this.animator.play('punch');
    } else if (!this.isGrounded && this.animator.hasAnimation('jump')) {
      this.animator.play('jump');
    } else if (isMovingHorizontally && this.isGrounded && this.animator.hasAnimation('run')) {
      this.animator.play('run');
    } else if (this.animator.hasAnimation('idle')) {
      this.animator.play('idle');
    } else if (this.animator.hasAnimation('run')) {
      // Запасной вариант: если idle.png ещё не нарисован, но есть run.png
      this.animator.play('run');
    }

    // Переводим deltaTime из секунд в миллисекунды для SpriteAnimator
    this.animator.update(deltaTime * 1000);

    return worldScrollSpeed;
  }

  draw(ctx) {
    // Эффект мигания при неуязвимости
    if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 15) % 2 === 0) {
      return;
    }

    if (this.hasLoadedAnyAnim) {
      const cfg = CONFIG.PLAYER;
      const finalWidth = cfg.FRAME_WIDTH * cfg.SCALE;
      const finalHeight = cfg.FRAME_HEIGHT * cfg.SCALE;

      // Выравниваем спрайт по центру хитбокса (X) и по ногам (Y)
      const drawX = Math.round(this.x + (this.width - finalWidth) / 2);
      const drawY = Math.round((this.y + this.height) - finalHeight + cfg.SPRITE_OFFSET_Y);

      this.animator.draw(ctx, drawX, drawY);
    } else {
      // Запасной примитив, пока спрайты не загружены
      ctx.fillStyle = CONFIG.PLAYER.BODY_COLOR;
      ctx.fillRect(Math.round(this.x), Math.round(this.y), this.width, this.height);
    }

    // Визуальный эффект удара кулаком
    if (this.isAttacking) {
      const attackBox = this.getAttackBox();
      const fistSize = 18;
      const fistY = Math.round(attackBox.y + (attackBox.height - fistSize) / 2);
      const fistX = this.facing === 1
        ? Math.round(attackBox.x + attackBox.width - fistSize)
        : Math.round(attackBox.x);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(
        Math.round(attackBox.x),
        fistY + 4,
        attackBox.width,
        fistSize - 8
      );

      ctx.fillStyle = '#FFD300';
      ctx.fillRect(fistX - 2, fistY - 2, fistSize + 4, fistSize + 4);
      ctx.fillStyle = '#222831';
      ctx.fillRect(fistX, fistY, fistSize, fistSize);
    }

    // Жёлтая рамка хитбокса
    if (CONFIG.PLAYER.SHOW_HITBOX) {
      ctx.strokeStyle = '#FFD300';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(this.x), Math.round(this.y), this.width, this.height);
    }
  }
}
