import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';
import { sound } from '../core/sound.js';

export class Player {
  constructor() {
    this.width = CONFIG.PLAYER.WIDTH;
    this.height = CONFIG.PLAYER.HEIGHT;
    this.speed = CONFIG.PLAYER.SPEED;

    this.x = CONFIG.PLAYER.START_X;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.velocityY = 0;
    this.isGrounded = true;
    this.isCrouching = false;
    this.facing = 1;

    // Здоровье и неуязвимость
    this.maxHealth = CONFIG.PLAYER.MAX_HEALTH;
    this.health = this.maxHealth;
    this.invulnerableTimer = 0;

    // Боевая система (удар кулаком)
    this.isAttacking = false;
    this.attackTimer = 0;
    this.attackCooldownTimer = 0;
    this.hasHitInCurrentSwing = false; // Чтобы один замах не бил врага дважды за 0.15 сек

    // Загрузка спрайта
    this.sprite = null;
    this.isSpriteLoaded = false;

    SpriteLoader.loadCleanSprite(
      CONFIG.PLAYER.SPRITE_IMAGE,
      CONFIG.PLAYER.REMOVE_MAGENTA,
      (cleanedSprite) => {
        this.sprite = cleanedSprite;
        this.isSpriteLoaded = true;
      }
    );
  }

  // Возвращает прямоугольник удара перед курьером (или null, если сейчас не бьёт)
  getAttackBox() {
    if (!this.isAttacking) return null;

    const range = CONFIG.PLAYER.ATTACK_RANGE;
    const height = CONFIG.PLAYER.ATTACK_HEIGHT;

    // Если смотрим вправо — кулак справа от тела; если влево — слева
    const boxX = this.facing === 1
      ? this.x + this.width
      : this.x - range;

    // По высоте кулак находится на уровне груди/плеч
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

  update(input, platforms, deltaTime) {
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
    const prevX = this.x; // Запоминаем позицию до шага

    // 1. Движение влево
    if (input.keys.left) {
      this.x -= this.speed * deltaTime;
      this.facing = -1;
    }

    // 2. Движение вправо
    if (input.keys.right) {
      this.facing = 1;

      if (this.x < CONFIG.WORLD.CAMERA_THRESHOLD_X) {
        this.x += this.speed * deltaTime;
      } else {
        // Временно сдвигаем курьера вперёд, чтобы проверить, не упёрся ли он в машину
        this.x += this.speed * deltaTime;
        worldScrollSpeed = this.speed;
      }
    }

    // Проверяем, не врезался ли курьер сбоку в машину
    Physics.resolveHorizontalPlatforms(this, platforms);

    // Если курьер на границе камеры: возвращаем его X на границу,
    // но если он упёрся в машину сбоку — останавливаем прокрутку мира!
    if (input.keys.right && prevX >= CONFIG.WORLD.CAMERA_THRESHOLD_X) {
      if (this.x < prevX + this.speed * deltaTime - 1) {
        // Упёрлись в препятствие! Мир больше не едет вперёд
        worldScrollSpeed = 0;
      } else {
        // Путь свободен — фиксируем курьера на границе камеры, едет сам мир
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

    // 4. Прыжок (работает и с асфальта, и с крыши машины!)
    if (input.keys.jump && this.isGrounded && !this.isCrouching) {
      this.velocityY = -CONFIG.PLAYER.JUMP_FORCE;
      this.isGrounded = false;
      sound.playJump();
    }

    // 5. Гравитация с учётом крыш автомобилей
    Physics.applyGravityWithPlatforms(this, platforms, deltaTime);

    // 6. Ограничение левого края
    if (this.x < 0) this.x = 0;

    return worldScrollSpeed;
  }


  draw(ctx) {
    // Эффект мигания при неуязвимости
    if (this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 15) % 2 === 0) {
      return;
    }

    if (this.isSpriteLoaded) {
      const spriteW = CONFIG.PLAYER.SPRITE_SIZE;
      const spriteH = this.isCrouching
        ? Math.round(CONFIG.PLAYER.SPRITE_SIZE * 0.65)
        : CONFIG.PLAYER.SPRITE_SIZE;

      const drawX = Math.round(this.x + (this.width - spriteW) / 2);
      const drawY = Math.round((this.y + this.height) - spriteH + CONFIG.PLAYER.SPRITE_OFFSET_Y);

      ctx.save();
      if (this.facing === -1) {
        ctx.translate(drawX + spriteW / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(this.sprite, -spriteW / 2, drawY, spriteW, spriteH);
      } else {
        ctx.drawImage(this.sprite, drawX, drawY, spriteW, spriteH);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = CONFIG.PLAYER.BODY_COLOR;
      ctx.fillRect(Math.round(this.x), Math.round(this.y), this.width, this.height);
    }

    // Визуальный эффект удара кулаком (вылетающий пиксельный кулак + след движения)
    if (this.isAttacking) {
      const attackBox = this.getAttackBox();
      const fistSize = 18;
      const fistY = Math.round(attackBox.y + (attackBox.height - fistSize) / 2);
      const fistX = this.facing === 1
        ? Math.round(attackBox.x + attackBox.width - fistSize)
        : Math.round(attackBox.x);

      // Белый след замаха (motion trail)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fillRect(
        Math.round(attackBox.x),
        fistY + 4,
        attackBox.width,
        fistSize - 8
      );

      // Сам кулак (в тёмной перчатке с жёлтой обводкой)
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(fistX - 2, fistY - 2, fistSize + 4, fistSize + 4);
      ctx.fillStyle = '#222831';
      ctx.fillRect(fistX, fistY, fistSize, fistSize);
    }

    if (CONFIG.PLAYER.SHOW_HITBOX) {
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(this.x), Math.round(this.y), this.width, this.height);
    }
  }
}
