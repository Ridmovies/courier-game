import { CONFIG } from '../config.js';

export class DestructibleDoor {
  constructor(startX) {
    const cfg = CONFIG.OBSTACLES.DOOR;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.maxHealth = cfg.MAX_HEALTH;
    this.health = this.maxHealth;
    this.scoreReward = cfg.SCORE_REWARD;

    this.isDestroyed = false;
    this.hitFlashTimer = 0;
    this.shakeTimer = 0;

    // Массив разлетающихся деревянных щепок после поломки двери
    this.splinters = [];
  }

  takeDamage(amount = 1) {
    if (this.isDestroyed) return;

    this.health -= amount;
    this.hitFlashTimer = 0.12;
    this.shakeTimer = 0.22; // Запускаем дрожание двери от удара

    if (0 >= this.health) {
      this.health = 0;
      this.isDestroyed = true;
      this.spawnSplinters(); // Взрыв щепок при разрушении!
    }
  }

  // Создаём 12 разлетающихся деревянных обломков
  spawnSplinters() {
    for (let i = 0; 12 > i; i++) {
      this.splinters.push({
        x: this.x + this.width / 2 + (Math.random() - 0.5) * 24,
        y: this.y + 40 + Math.random() * (this.height - 60),
        vx: 120 + Math.random() * 280,         // Летят вправо по направлению удара
        vy: -180 - Math.random() * 240,        // Подлетают вверх
        w: 10 + Math.round(Math.random() * 14),
        h: 6 + Math.round(Math.random() * 6),
        angle: Math.random() * Math.PI,
        vAngle: (Math.random() - 0.5) * 14,
        life: 0.65                             // Живут 0.65 секунды
      });
    }
  }

  update(worldScrollSpeed, deltaTime) {
    // Сдвигаем саму дверь или её щепки вместе с миром
    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
      for (const s of this.splinters) {
        s.x -= worldScrollSpeed * deltaTime;
      }
    }

    if (this.hitFlashTimer > 0) this.hitFlashTimer -= deltaTime;
    if (this.shakeTimer > 0) this.shakeTimer -= deltaTime;

    // Обновляем полёт щепок после поломки двери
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
    const cfg = CONFIG.OBSTACLES.DOOR;
    const baseDrawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    // 1. ВЕРХНЯЯ ПЕРЕГОРОДКА ДО ПОТОЛКА (в серо-коричневых тонах под цвет двери)
    if (drawY > 0) {
      // Основная серо-коричневая стена-перегородка над дверью
      ctx.fillStyle = '#5A4E46';
      ctx.fillRect(baseDrawX - 4, 0, this.width + 8, drawY);

      // Лёгкая рельефная фактура стены
      ctx.fillStyle = '#4A3F38';
      for (let wy = 16; drawY - 12 > wy; wy += 28) {
        ctx.fillRect(baseDrawX - 4, wy, this.width + 8, 3);
      }

      // Серо-коричневая перемычка (балка) прямо над дверным проёмом
      ctx.fillStyle = '#6B5E55';
      ctx.fillRect(baseDrawX - 6, drawY - 14, this.width + 12, 14);
      ctx.fillStyle = '#362D27';
      ctx.fillRect(baseDrawX - 6, drawY - 2, this.width + 12, 2);
    }

    // 2. Если дверь уже сломана — оставляем чистый проём внизу и рисуем разлетающиеся щепки
    if (this.isDestroyed) {
      for (const s of this.splinters) {
        if (0 >= s.life) continue;
        ctx.save();
        ctx.translate(Math.round(s.x), Math.round(s.y));
        ctx.rotate(s.angle);
        ctx.fillStyle = '#6D4C41';
        ctx.fillRect(-s.w / 2, -s.h / 2, s.w, s.h);
        ctx.fillStyle = '#3E2723';
        ctx.fillRect(-s.w / 2, -s.h / 2, s.w, 2);
        ctx.restore();
      }
      return;
    }

    // 3. Если дверь ещё целая — рисуем её в перспективном развороте (3/4) под перегородкой
    const shakeX = this.shakeTimer > 0 ? Math.round(Math.sin(this.shakeTimer * 70) * 4) : 0;
    const drawX = baseDrawX + shakeX;

    // Тёмный дверной косяк
    ctx.fillStyle = '#2C1A12';
    ctx.fillRect(drawX, drawY, 10, this.height);
    ctx.fillRect(drawX, drawY, this.width, 10);

    // Полотно двери под углом
    const leafX = drawX + 10;
    const leafW = this.width - 10;
    const skewY = 14;

    ctx.fillStyle = this.hitFlashTimer > 0 ? '#FFFFFF' : '#795548';
    ctx.beginPath();
    ctx.moveTo(leafX, drawY + 10);
    ctx.lineTo(leafX + leafW, drawY + 10 + skewY);
    ctx.lineTo(leafX + leafW, drawY + this.height - skewY);
    ctx.lineTo(leafX, drawY + this.height);
    ctx.closePath();
    ctx.fill();

    // Объёмные филёнки на двери
    ctx.fillStyle = this.hitFlashTimer > 0 ? '#EFEBE9' : '#5D4037';
    ctx.fillRect(leafX + 8, drawY + 34, leafW - 16, 75);
    ctx.fillRect(leafX + 8, drawY + 135, leafW - 16, 85);

    ctx.fillStyle = '#8D6E63';
    ctx.fillRect(leafX + 8, drawY + 34, 3, 75);
    ctx.fillRect(leafX + 8, drawY + 135, 3, 85);

    // Латунная ручка
    ctx.fillStyle = '#FFD300';
    ctx.fillRect(leafX + 6, drawY + 120, 12, 5);
    ctx.fillStyle = '#1A110E';
    ctx.fillRect(leafX + 9, drawY + 128, 4, 7);

    // Трещины при получении урона
    const damageTaken = this.maxHealth - this.health;
    if (damageTaken >= 1) {
      ctx.fillStyle = '#1A110E';
      ctx.fillRect(leafX + 14, drawY + 95, 4, 24);
      ctx.fillRect(leafX + 18, drawY + 115, 5, 22);
    }
    if (damageTaken >= 2) {
      ctx.fillRect(leafX + 10, drawY + 45, 5, 30);
      ctx.fillRect(leafX + 15, drawY + 70, 4, 25);
    }
    if (damageTaken >= 3) {
      ctx.fillStyle = '#0D0806';
      ctx.fillRect(leafX + 12, drawY + 110, 14, 28);
    }

    // Фиолетовая рамка хитбокса самой двери
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#D500F9';
      ctx.lineWidth = 2;
      ctx.strokeRect(baseDrawX, drawY, this.width, this.height);
    }
  }


}
