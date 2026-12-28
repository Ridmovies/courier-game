import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class RoofBlock {
  constructor(startX, topY, width) {
    this.x = startX;
    this.y = topY;
    this.width = width;

    // Физический хитбокс — только верхняя кромка крыши (16px), стена прозрачна
    this.height = 16;
    this.isOneWay = true;

    this.visualHeight = CONFIG.CANVAS_HEIGHT - topY;

    RoofBlock.initSprites();
  }

  static initSprites() {
    if (RoofBlock.isInitStarted) return;
    RoofBlock.isInitStarted = true;

    RoofBlock.wallSprite = null;
    const cfg = CONFIG.OBSTACLES.ROOF;

    if (cfg.WALL_SPRITE) {
      SpriteLoader.loadCleanSprite(cfg.WALL_SPRITE, cfg.REMOVE_MAGENTA, (img) => {
        RoofBlock.wallSprite = img;
      });
    }
  }

  update(worldScrollSpeed, deltaTime) {
    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }
  }

  draw(ctx) {
    const cfg = CONFIG.OBSTACLES.ROOF;
    const tileSize = cfg.TILE_SIZE;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    // 1. Отрисовка стены дома от самого верха (drawY + 12) до низа экрана
    if (RoofBlock.wallSprite) {
      for (let ty = drawY + 12; CONFIG.CANVAS_HEIGHT > ty; ty += tileSize) {
        for (let tx = drawX; drawX + this.width > tx; tx += tileSize) {
          ctx.drawImage(RoofBlock.wallSprite, tx, ty, tileSize, tileSize);
        }
      }
    } else {
      // Запасной примитив стены (если roof_wall.png ещё не добавлен)
      ctx.fillStyle = '#2B303A';
      ctx.fillRect(drawX, drawY + 12, this.width, this.visualHeight - 12);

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
    }

    // 2. Чёткий 16-битный бетонный карниз крыши поверх стены
    ctx.fillStyle = '#7F8C8D';
    ctx.fillRect(drawX - 2, drawY, this.width + 4, 14);
    ctx.fillStyle = '#1A1D24';
    ctx.fillRect(drawX, drawY + 14, this.width, 6);

    // 3. Голубая рамка хитбокса самой крыши
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
