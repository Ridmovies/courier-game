import { CONFIG } from '../config.js';

export class FinishPoint {
  constructor(startX) {
    const cfg = CONFIG.FINISH;

    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    this.x = startX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.pulseTimer = 0; // Таймер для анимации стрелки и мигания вывески
  }

  update(worldScrollSpeed, deltaTime) {
    this.pulseTimer += deltaTime;

    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }
  }

  draw(ctx) {
    const cfg = CONFIG.FINISH;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);
    const centerX = Math.round(drawX + this.width / 2);

    ctx.save();

    // 1. Полупрозрачный зелёный луч / финишный коридор на всю высоту зоны
    const glowAlpha = 0.14 + Math.sin(this.pulseTimer * 5) * 0.06;
    ctx.fillStyle = `rgba(46, 204, 113, ${glowAlpha.toFixed(2)})`;
    ctx.fillRect(drawX + 8, drawY + 46, this.width - 16, this.height - 46);

    // 2. Два тёмных металлических столба по бокам арки
    ctx.fillStyle = '#1E272E';
    ctx.fillRect(drawX + 6, drawY + 42, 8, this.height - 42);
    ctx.fillRect(drawX + this.width - 14, drawY + 42, 8, this.height - 42);

    // 3. Финишная разметка «шашечка» на земле у основания
    const checkerY = drawY + this.height - 10;
    for (let i = 0; 6 > i; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#2ECC71' : '#FFFFFF';
      ctx.fillRect(drawX + 6 + i * 12, checkerY, 12, 10);
    }

    // 4. Светящаяся 16-битная вывеска [ EXIT ] сверху
    const signW = this.width + 16;
    const signH = 38;
    const signX = Math.round(centerX - signW / 2);
    const signY = drawY + 12;
    const isBlink = Math.floor(this.pulseTimer * 4) % 2 === 0;

    // Тёмный корпус табло
    ctx.fillStyle = '#0D1117';
    ctx.fillRect(signX, signY, signW, signH);

    // Мигающая неоновая рамка (ярко-зелёная / золотая)
    ctx.lineWidth = 3;
    ctx.strokeStyle = isBlink ? '#2ECC71' : '#FFD300';
    ctx.strokeRect(signX, signY, signW, signH);

    // Крупная надпись EXIT внутри табло
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isBlink ? '#FFFFFF' : '#2ECC71';
    ctx.fillText('EXIT', centerX, signY + signH / 2 + 2);

    // 5. Прыгающая пиксельная стрелка вниз над вывеской EXIT
    const arrowBounce = Math.round(Math.sin(this.pulseTimer * 7) * 6);
    const arrowY = signY - 26 + arrowBounce;

    ctx.fillStyle = '#FFD300';
    // Ножка стрелки
    ctx.fillRect(centerX - 4, arrowY, 8, 10);
    // Треугольный наконечник вниз
    ctx.fillRect(centerX - 12, arrowY + 10, 24, 4);
    ctx.fillRect(centerX - 8, arrowY + 14, 16, 4);
    ctx.fillRect(centerX - 4, arrowY + 18, 8, 4);

    ctx.restore();

    // 6. Зелёная рамка хитбокса (если включена отладка)
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#2ECC71';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
