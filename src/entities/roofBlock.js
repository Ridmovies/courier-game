import { CONFIG } from '../config.js';

export class RoofBlock {
  constructor(startX, topY, width) {
    this.x = startX;
    this.y = topY;
    this.width = width;

    // Физический хитбокс — ТОЛЬКО сама кромка крыши (16px)!
    // Стена ниже — прозрачный фон, сквозь который можно свободно пролетать
    this.height = 16;
    this.isOneWay = true;

    // Визуальная высота стены дома до самого низа экрана
    this.visualHeight = CONFIG.CANVAS_HEIGHT - topY;
  }

  update(worldScrollSpeed, deltaTime) {
    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }
  }

  draw(ctx) {
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    // 1. Декоративная стена дома (прозрачна для физики!)
    ctx.fillStyle = '#2B303A';
    ctx.fillRect(drawX, drawY + 12, this.width, this.visualHeight - 12);

    // 2. Сама крыша (карниз/парапет), по которой бежит курьер
    ctx.fillStyle = '#7F8C8D';
    ctx.fillRect(drawX - 2, drawY, this.width + 4, 14);

    // Тёмная тень под карнизом
    ctx.fillStyle = '#1A1D24';
    ctx.fillRect(drawX, drawY + 14, this.width, 6);

    // 3. Декоративные окна на фасаде дома
    const winW = 22;
    const winH = 30;
    for (let wx = drawX + 20; this.x + this.width - 30 > wx; wx += 56) {
      for (let wy = drawY + 38; CONFIG.CANVAS_HEIGHT - 20 > wy; wy += 64) {
        ctx.fillStyle = '#14171D';
        ctx.fillRect(wx - 2, wy - 2, winW + 4, winH + 4);

        const isLit = ((wx + wy) % 3 === 0);
        ctx.fillStyle = isLit ? '#F4D03F' : '#34495E';
        ctx.fillRect(wx, wy, winW, winH);
      }
    }

    // 4. Голубая рамка хитбокса — теперь обводит ТОЛЬКО саму крышу (16px)!
    if (CONFIG.OBSTACLES.CAR.SHOW_HITBOX) {
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
