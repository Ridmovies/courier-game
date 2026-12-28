import { CONFIG } from '../config.js';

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

    this.isActive = true;
    this.rotation = 0; // Угол вращения банки в полёте
  }

  update(worldScrollSpeed, deltaTime) {
    if (!this.isActive) return;

    const totalSpeedX = this.velocityX - (worldScrollSpeed > 0 ? worldScrollSpeed : 0);
    this.x += totalSpeedX * deltaTime;

    this.velocityY += CONFIG.PHYSICS.GRAVITY * deltaTime;
    this.y += this.velocityY * deltaTime;

    // Вращаем банку в воздухе
    this.rotation -= 8 * deltaTime;

    const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;
    if (this.y + this.height >= groundY || -50 > this.x + this.width) {
      this.isActive = false;
    }
  }

  draw(ctx) {
    if (!this.isActive) return;

    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    ctx.save();
    ctx.translate(drawX + this.width / 2, drawY + this.height / 2);
    ctx.rotate(this.rotation);

    // Встроенная 16-битная консервная банка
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

    ctx.restore();

    if (CONFIG.ENEMIES.CASHIER.SHOW_HITBOX) {
      ctx.strokeStyle = '#FF3B30';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
