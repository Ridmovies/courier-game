import { CONFIG } from '../config.js';

export class Crate {
  constructor(x, y) {
    const cfg = CONFIG.OBSTACLES.CRATE;

    this.x = x;
    this.y = y;
    this.width = cfg.SIZE;
    this.height = cfg.SIZE;

    this.maxHealth = cfg.MAX_HEALTH;
    this.health = this.maxHealth;
    this.scoreReward = cfg.SCORE_REWARD;

    this.isDestroyed = false;
    this.hitFlashTimer = 0;
    this.shakeTimer = 0;
    this.splinters = [];
  }

  // Создаёт стопку из count ящиков (1, 2 или 3 друг на друга)
  static createStack(startX, count = 1) {
    const size = CONFIG.OBSTACLES.CRATE.SIZE;
    const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;
    const stack = [];

    for (let i = 0; count > i; i++) {
      const boxY = groundY - size * (i + 1);
      stack.push(new Crate(startX, boxY));
    }

    return stack;
  }

  takeDamage(amount = 1) {
    if (this.isDestroyed) return;

    this.health -= amount;
    this.hitFlashTimer = 0.12;
    this.shakeTimer = 0.18;

    if (0 >= this.health) {
      this.health = 0;
      this.isDestroyed = true;
      this.spawnSplinters();
    }
  }

  spawnSplinters() {
    for (let i = 0; 10 > i; i++) {
      this.splinters.push({
        x: this.x + this.width / 2 + (Math.random() - 0.5) * 30,
        y: this.y + this.height / 2 + (Math.random() - 0.5) * 30,
        vx: 100 + Math.random() * 260,
        vy: -160 - Math.random() * 220,
        w: 10 + Math.round(Math.random() * 12),
        h: 6 + Math.round(Math.random() * 5),
        angle: Math.random() * Math.PI,
        vAngle: (Math.random() - 0.5) * 14,
        life: 0.55
      });
    }
  }

  update(worldScrollSpeed, deltaTime) {
    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
      for (const s of this.splinters) {
        s.x -= worldScrollSpeed * deltaTime;
      }
    }

    if (this.hitFlashTimer > 0) this.hitFlashTimer -= deltaTime;
    if (this.shakeTimer > 0) this.shakeTimer -= deltaTime;

    for (const s of this.splinters) {
      if (0 >= s.life) continue;
      s.life -= deltaTime;
      s.x += s.vx * deltaTime;
      s.vy += CONFIG.PHYSICS.GRAVITY * 0.8 * deltaTime;
      s.y += s.vy * deltaTime;
      s.angle += s.vAngle * deltaTime;
    }
  }

  draw(ctx) {
    if (this.isDestroyed) {
      for (const s of this.splinters) {
        if (0 >= s.life) continue;
        ctx.save();
        ctx.translate(Math.round(s.x), Math.round(s.y));
        ctx.rotate(s.angle);
        ctx.fillStyle = '#C68B59';
        ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
        ctx.fillStyle = '#5C3D2E';
        ctx.fillRect(-s.w / 2, -s.h / 2, s.w, 2);
        ctx.restore();
      }
      return;
    }

    const cfg = CONFIG.OBSTACLES.CRATE;
    const shakeX = this.shakeTimer > 0 ? Math.round(Math.sin(this.shakeTimer * 70) * 3) : 0;
    const drawX = Math.round(this.x) + shakeX;
    const drawY = Math.round(this.y);
    const s = this.width;
    const depth = 11; // Глубина псевдо-3D перспективы (вверх и вправо)

    ctx.save();

    // 1. ВЕРХНЯЯ 3D-ГРАНЬ ЯЩИКА (светлое дерево)
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#D99B66';
    ctx.beginPath();
    ctx.moveTo(drawX, drawY);
    ctx.lineTo(drawX + depth, drawY - depth);
    ctx.lineTo(drawX + s + depth, drawY - depth);
    ctx.lineTo(drawX + s, drawY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3E2723';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. ПРАВАЯ БОКОВАЯ 3D-ГРАНЬ ЯЩИКА (затенённое дерево)
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#E0E0E0' : '#7A4922';
    ctx.beginPath();
    ctx.moveTo(drawX + s, drawY);
    ctx.lineTo(drawX + s + depth, drawY - depth);
    ctx.lineTo(drawX + s + depth, drawY + s - depth);
    ctx.lineTo(drawX + s, drawY + s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. ПЕРЕДНЯЯ ЛИЦЕВАЯ ГРАНЬ ЯЩИКА
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#B87A4B';
    ctx.fillRect(drawX, drawY, s, s);

    // Горизонтальные доски
    ctx.fillStyle = '#5C3D2E';
    ctx.fillRect(drawX + 6, drawY + 20, s - 12, 2);
    ctx.fillRect(drawX + 6, drawY + 42, s - 12, 2);

    // Диагональная рейка-распорка
    ctx.strokeStyle = this.hitFlashTimer > 0 ? '#EFEBE9' : '#8D5524';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(drawX + 8, drawY + s - 8);
    ctx.lineTo(drawX + s - 8, drawY + 8);
    ctx.stroke();

    // Внешняя деревянная рама ящика
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#8C582B';
    ctx.fillRect(drawX, drawY, s, 7);
    ctx.fillRect(drawX, drawY + s - 7, s, 7);
    ctx.fillRect(drawX, drawY, 7, s);
    ctx.fillRect(drawX + s - 7, drawY, 7, s);

    // Контур и гвоздики
    ctx.strokeStyle = '#3E2723';
    ctx.lineWidth = 2;
    ctx.strokeRect(drawX, drawY, s, s);

    ctx.fillStyle = '#2C1A12';
    ctx.fillRect(drawX + 2, drawY + 2, 3, 3);
    ctx.fillRect(drawX + s - 5, drawY + 2, 3, 3);
    ctx.fillRect(drawX + 2, drawY + s - 5, 3, 3);
    ctx.fillRect(drawX + s - 5, drawY + s - 5, 3, 3);

    // Трещина после 1-го удара
    if (this.maxHealth > this.health) {
      ctx.fillStyle = '#1A110E';
      ctx.fillRect(drawX + 26, drawY + 14, 4, 18);
      ctx.fillRect(drawX + 30, drawY + 30, 5, 16);
    }

    ctx.restore();

    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#D500F9';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(this.x), drawY, s, s);
    }
  }
}
