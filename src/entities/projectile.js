import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class Projectile {
  constructor(startX, startY) {
    const cfg = CONFIG.ENEMIES.CASHIER;

    this.width = cfg.CAN_WIDTH;
    this.height = cfg.CAN_HEIGHT;

    this.x = startX;
    this.y = startY;

    // Скорость полёта по параболе (навесом влево)
    this.velocityX = -cfg.CAN_SPEED_X;
    this.velocityY = -cfg.CAN_THROW_FORCE;

    this.isActive = true; // Станет false, когда банка ударится о пол или попадёт в курьера
    this.rotation = 0;    // Угол вращения банки в полёте

    this.sprite = null;
    this.isSpriteLoaded = false;

    if (cfg.CAN_SPRITE) {
      SpriteLoader.loadCleanSprite(
        cfg.CAN_SPRITE,
        cfg.REMOVE_MAGENTA,
        (cleanedSprite) => {
          this.sprite = cleanedSprite;
          this.isSpriteLoaded = true;
        }
      );
    }
  }

  update(worldScrollSpeed, deltaTime) {
    if (!this.isActive) return;

    // 1. Сдвигаем банку по горизонтали (учитывая скорость прокрутки мира, если курьер бежит)
    const totalSpeedX = this.velocityX - (worldScrollSpeed > 0 ? worldScrollSpeed : 0);
    this.x += totalSpeedX * deltaTime;

    // 2. Применяем гравитацию для дуги навеса
    this.velocityY += CONFIG.PHYSICS.GRAVITY * deltaTime;
    this.y += this.velocityY * deltaTime;

    // Вращаем банку в воздухе для динамики
    this.rotation -= 8 * deltaTime;

    // 3. Если банка упала на пол супермаркета или улетела за левый край экрана — удаляем её
    const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;
    if (this.y + this.height >= groundY || this.x + this.width < -50) {
      this.isActive = false;
    }
  }

  draw(ctx) {
    if (!this.isActive) return;

    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    ctx.save();
    // Переносим центр в середину банки для вращения
    ctx.translate(drawX + this.width / 2, drawY + this.height / 2);
    ctx.rotate(this.rotation);

    if (this.isSpriteLoaded && this.sprite) {
      ctx.drawImage(this.sprite, -this.width / 2, -this.height / 2, this.width, this.height);
    } else {
      // Временный пиксельный примитив: консервная банка (серебристые крышки + красная этикетка)
      const hw = this.width / 2;
      const hh = this.height / 2;

      // Металлический корпус
      ctx.fillStyle = '#BDC3C7';
      ctx.fillRect(-hw, -hh, this.width, this.height);

      // Красная этикетка посередине
      ctx.fillStyle = '#E63946';
      ctx.fillRect(-hw, -hh + 6, this.width, this.height - 12);

      // Жёлтая полоска на этикетке
      ctx.fillStyle = '#FFD300';
      ctx.fillRect(-hw + 3, -2, this.width - 6, 4);
    }

    ctx.restore();

    // Рамка хитбокса банки
    if (CONFIG.ENEMIES.CASHIER.SHOW_HITBOX) {
      ctx.strokeStyle = '#FF3B30';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
