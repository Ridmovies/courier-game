import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { sound } from '../core/sound.js';
import { PlayerCombat } from './playerCombat.js';
import { PlayerVisuals } from './playerVisuals.js';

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
    this.hasSolidGround = true;
    this.isCrouching = false;
    this.crouchProgress = 0;
    this.facing = 1;
    this.runTimer = 0;

    this.maxHealth = cfg.MAX_HEALTH;
    this.health = this.maxHealth;
    this.invulnerableTimer = 0;

    // Подключаем независимые модули боя и визуала
    this.combat = new PlayerCombat();
    this.visuals = new PlayerVisuals();
  }

  // Пробрасываем свойства для совместимости с main.js
  get hasHitInCurrentSwing() {
    return this.combat.hasHitInCurrentSwing;
  }
  set hasHitInCurrentSwing(value) {
    this.combat.hasHitInCurrentSwing = value;
  }

  getAttackBox() {
    return this.combat.getAttackBox(this);
  }

  takeDamage(amount = 1) {
    if (this.invulnerableTimer > 0 || this.health <= 0) return false;

    this.health = Math.max(0, this.health - amount);
    this.invulnerableTimer = CONFIG.PLAYER.INVULNERABILITY_TIME;
    this.velocityY = -350;
    this.isGrounded = false;
    this.runTimer = 0;

    return true;
  }

  update(input, platforms, pits, deltaTime) {
    const cfg = CONFIG.PLAYER;

    if (this.invulnerableTimer > 0) {
      this.invulnerableTimer -= deltaTime;
    }

    // 1. Обновляем боевую систему
    this.combat.update(input, this, deltaTime);

    let worldScrollSpeed = 0;
    const prevX = this.x;
    let isMovingHorizontally = false;

    // 2. Расчёт плавного разгона
    const isTryingToMove = (input.keys.left || input.keys.right) && !(input.keys.left && input.keys.right);

    if (isTryingToMove && !this.isCrouching && !input.keys.down) {
      this.runTimer = Math.min(cfg.RUN_ACCEL_TIME, this.runTimer + deltaTime);
    } else {
      this.runTimer = 0;
    }

    const sprintProgress = this.runTimer / cfg.RUN_ACCEL_TIME;
    const low = this.isCrouching || (input.keys.down && this.isGrounded);
    const currentSpeed = low ? (cfg.CRAWL_SPEED ?? 96) : cfg.SPEED + (cfg.MAX_RUN_SPEED - cfg.SPEED) * sprintProgress;

    // 3. Движение влево-вправо
    if (input.keys.left) {
      this.x -= currentSpeed * deltaTime;
      this.facing = -1;
      isMovingHorizontally = true;
    }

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
    isMovingHorizontally = isTryingToMove && (this.x !== prevX || worldScrollSpeed > 0) && this.x > 0;

    if (input.keys.right && prevX >= CONFIG.WORLD.CAMERA_THRESHOLD_X) {
      if (prevX + currentSpeed * deltaTime - 1 > this.x) {
        worldScrollSpeed = 0;
        this.runTimer = 0;
      } else {
        this.x = CONFIG.WORLD.CAMERA_THRESHOLD_X;
      }
    }

    // 4. Меняем высоту от уровня стоп, не сдвигая их по вертикали.
    const pose = cfg.ANIMATIONS.crouch || {};
    const down = input.keys.down && this.isGrounded;
    const foot = this.y + this.height;
    const standing = { x: this.x, y: foot - cfg.HEIGHT, width: this.width, height: cfg.HEIGHT };
    const blocked = this.isCrouching && platforms.some(p =>
      !p.isDestroyed && !p.isOneWay && Physics.checkCollision(standing, p));
    const ms = deltaTime * 1000;
    const duration = pose.duration > 0 ? pose.duration :
      (pose.frames || 1) * (pose.interval || cfg.FRAME_INTERVAL);
    const reverse = pose.reverseDuration > 0 ? pose.reverseDuration : duration;
    if (down) {
      this.crouchProgress = Math.min(1, this.crouchProgress + ms / duration);
    } else if (!blocked) {
      this.crouchProgress = pose.reverseOnRelease === false ? 0 :
        Math.max(0, this.crouchProgress - ms / reverse);
    }
    if (this.crouchProgress < 1e-8) this.crouchProgress = 0;
    this.isCrouching = this.crouchProgress > 0;
    this.height = Math.round(cfg.HEIGHT - (cfg.HEIGHT - cfg.CROUCH_HEIGHT) * this.crouchProgress);
    this.y = foot - this.height;

    if (input.keys.jump && this.isGrounded && !this.isCrouching) {
      this.velocityY = -cfg.JUMP_FORCE;
      this.isGrounded = false;
      sound.playJump();
    }

    // 5. Гравитация и границы экрана
    Physics.applyGravityWithWorld(this, platforms, pits, deltaTime, this.hasSolidGround);
    if (0 > this.x) this.x = 0;

    // 6. Обновляем анимации
    this.visuals.update(this, isMovingHorizontally, sprintProgress, deltaTime);

    return worldScrollSpeed;
  }

  draw(ctx) {
    if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 15) % 2 === 0) {
      return;
    }

    this.visuals.draw(ctx, this);
  }
}
