import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';
import { Projectile } from './projectile.js';
import { sound } from '../core/sound.js';

export class Cashier {
  constructor(startX) {
    const cfg = CONFIG.ENEMIES.CASHIER;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.health = cfg.MAX_HEALTH;
    this.scoreReward = cfg.SCORE_REWARD;
    this.isDead = false;
    this.hitFlashTimer = 0;

    // Таймер броска банок
    this.throwTimer = 1.0; // Первый бросок сделает через 1 секунду после появления в зоне видимости
    this.isThrowingAnim = false;
    this.idleTime = 0;
    this.attackElapsed = null;
    this.recoveryTime = null;
    this.idleSprite = null;

    this.velocityY = 0;
    this.isGrounded = true;

    this.sprite = null;
    this.isSpriteLoaded = false;

    if (cfg.ANIMATIONS?.idle?.src) {
      SpriteLoader.loadCleanSprite(cfg.ANIMATIONS.idle.src, false,
        image => { this.idleSprite = image; });
    }
    if (cfg.SPRITE_IMAGE) {
      SpriteLoader.loadCleanSprite(
        cfg.SPRITE_IMAGE,
        cfg.REMOVE_MAGENTA,
        (cleanedSprite) => {
          this.sprite = cleanedSprite;
          this.isSpriteLoaded = true;
        }
      );
    }
  }

  takeDamage(amount = 1, knockbackDirection = 1) {
    if (this.isDead) return;

    this.health -= amount;
    this.hitFlashTimer = 0.15;
    this.x += knockbackDirection * 35;
    this.velocityY = -200;
    this.isGrounded = false;

    if (this.health <= 0) {
      this.isDead = true;
    }
  }

  // Обрати внимание: передаём playerX и массив projectiles, чтобы продавщица могла кидать в него банки
  update(worldScrollSpeed, deltaTime, playerX, projectiles) {
    if (this.isDead) return;

    const cfg = CONFIG.ENEMIES.CASHIER;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= deltaTime;
    }

    this.idleTime += deltaTime;
    const attack = cfg.ANIMATIONS.throw;
    const windUp = attack.releaseFrame * attack.interval / 1000;
    const attackDuration = attack.frames * attack.interval / 1000;
    if (this.recoveryTime !== null) {
      this.recoveryTime += deltaTime;
      this.attackElapsed = windUp + this.recoveryTime;
      if (this.attackElapsed >= attackDuration) {
        this.recoveryTime = null;
        this.attackElapsed = null;
      }
    }

    // Двигаемся вместе с миром
    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }

    // Проверяем расстояние до курьера (кидает только если курьер впереди и в зоне видимости)
    const distanceToPlayer = this.x - playerX;
    const isPlayerInFront = distanceToPlayer > 40;
    const isPlayerInRange = cfg.THROW_RANGE > distanceToPlayer;

    if (isPlayerInFront && isPlayerInRange) {
      this.throwTimer -= deltaTime;

      // За 0.25 сек до броска поднимает руку (визуальная подсказка игроку!)
      this.isThrowingAnim = (windUp >= this.throwTimer);
      if (this.isThrowingAnim) {
        this.attackElapsed = Math.max(0, windUp - this.throwTimer);
        this.recoveryTime = null;
      }

      if (this.throwTimer <= 0) {
        this.throwTimer = cfg.THROW_INTERVAL;
        this.isThrowingAnim = false;
        this.attackElapsed = windUp;
        this.recoveryTime = 0;

        // Создаём новую консервную банку на уровне плеча продавщицы
        const canStartX = this.x - 10;
        const canStartY = this.y + 30;
        projectiles.push(new Projectile(canStartX, canStartY));
        sound.playThrow();
      }
    } else {
      this.isThrowingAnim = false;
      if (this.recoveryTime === null) this.attackElapsed = null;
    }

    Physics.applyGravity(this, deltaTime);
  }

  draw(ctx) {
    if (this.isDead) return;

    const cfg = CONFIG.ENEMIES.CASHIER;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      const spriteSize = cfg.SPRITE_SIZE;
      const spriteX = Math.round(this.x + (this.width - spriteSize) / 2);
      const spriteY = Math.round((this.y + this.height) - spriteSize + cfg.SPRITE_OFFSET_Y);

      const useAttack = this.attackElapsed !== null || !this.idleSprite;
      const anim = useAttack ? cfg.ANIMATIONS.throw : cfg.ANIMATIONS.idle;
      const elapsed = useAttack ? (this.attackElapsed || 0) : this.idleTime;
      const base = Math.floor(elapsed * 1000 / anim.interval);
      const frame = useAttack ? Math.min(anim.frames - 1, base) : base % anim.frames;
      const sheet = useAttack ? this.sprite : this.idleSprite;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (useAttack) {
        ctx.translate(spriteX + spriteSize, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(sheet, frame * cfg.FRAME_SIZE, 0, cfg.FRAME_SIZE, cfg.FRAME_SIZE,
          0, spriteY, spriteSize, spriteSize);
      } else {
        ctx.drawImage(sheet, frame * cfg.FRAME_SIZE, 0, cfg.FRAME_SIZE, cfg.FRAME_SIZE,
          spriteX, spriteY, spriteSize, spriteSize);
      }
      ctx.restore();
    } else {
      // Временный пиксельный примитив: продавщица супермаркета в синем халате/фартуке
      ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#1D3557';
      ctx.fillRect(drawX, drawY + 24, this.width, this.height - 24);

      // Белый передник
      ctx.fillStyle = '#F1FAEE';
      ctx.fillRect(drawX + 8, drawY + 42, 26, this.height - 46);

      // Голова и белая пилотка/шапочка продавца
      ctx.fillStyle = '#F4A261';
      ctx.fillRect(drawX + 14, drawY + 6, 34, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(drawX + 12, drawY, 38, 8);

      // Рука с банкой перед броском (поднимается вверх для предупреждения)
      ctx.fillStyle = '#E63946';
      if (this.isThrowingAnim) {
        ctx.fillRect(drawX - 10, drawY + 10, 16, 16);
      } else {
        ctx.fillRect(drawX - 6, drawY + 46, 14, 14);
      }
    }

    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#FF3B30';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
