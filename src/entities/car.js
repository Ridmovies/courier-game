import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class Car {
  // partType: 'hood' (капот), 'cabin' (высокая крыша), 'trunk' (багажник)
  constructor(x, width, height, partType = 'cabin') {
    const cfg = CONFIG.OBSTACLES.CAR;

    this.x = x;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - height;
    this.width = width;
    this.height = height;
    this.partType = partType;

    this.sprite = null;
    this.isSpriteLoaded = false;

    // Картинку такси загружает и рисует только центральный блок (кабина)
    if (this.partType === 'cabin' && cfg.SPRITE_IMAGE) {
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

  // Создаёт сразу 3 составных хитбокса одной машины (капот + крыша + багажник)
  static createCompoundCar(startX) {
    const cfg = CONFIG.OBSTACLES.CAR;
    const totalW = cfg.WIDTH;     // Общая длина машины (по умолчанию 270)
    const maxH = cfg.HEIGHT;      // Высота крыши (по умолчанию 102)

    // Пропорции частей машины: капот (26%), высокая кабина (48%), багажник (26%)
    const hoodW = Math.round(totalW * 0.26);
    const cabinW = Math.round(totalW * 0.48);
    const trunkW = totalW - hoodW - cabinW;

    // Высота капота и багажника (примерно 56% от высоты крыши, чтобы легко запрыгивать)
        // Высота капота и багажника (подняли на 10 пикселей вверх)
    const lowH = Math.round(maxH * 0.56) + 10;

    const hood = new Car(startX, hoodW, lowH, 'hood');
    const cabin = new Car(startX + hoodW, cabinW, maxH, 'cabin');
    const trunk = new Car(startX + hoodW + cabinW, trunkW, lowH, 'trunk');

    return [hood, cabin, trunk];
  }

  update(worldScrollSpeed, deltaTime) {
    if (worldScrollSpeed > 0) {
      this.x -= worldScrollSpeed * deltaTime;
    }
  }

  draw(ctx) {
    const cfg = CONFIG.OBSTACLES.CAR;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    // 1. Рисуем общую картинку (или примитив) только один раз — от центрального блока
    if (this.partType === 'cabin') {
      if (this.isSpriteLoaded && this.sprite) {
        const spriteW = cfg.SPRITE_WIDTH;
        const spriteH = cfg.SPRITE_HEIGHT;
        // Центрируем картинку ровно посередине кабины (то есть всей машины)
        const spriteX = Math.round(this.x + (this.width - spriteW) / 2);
        const spriteY = Math.round((this.y + this.height) - spriteH + cfg.SPRITE_OFFSET_Y);

        ctx.drawImage(this.sprite, spriteX, spriteY, spriteW, spriteH);
      } else {
        // Временный примитив такси (если PNG ещё нет)
        const fullX = drawX - Math.round(cfg.WIDTH * 0.26);
        const fullW = cfg.WIDTH;

        ctx.fillStyle = '#F4A261';
        ctx.fillRect(fullX, drawY + 44, fullW, this.height - 54);
        ctx.fillStyle = '#E9C46A';
        ctx.fillRect(drawX + 4, drawY + 2, this.width - 8, 44);
        ctx.fillStyle = '#1D1E22';
        ctx.fillRect(fullX + 32, drawY + this.height - 24, 36, 24);
        ctx.fillRect(fullX + fullW - 68, drawY + this.height - 24, 36, 24);
      }
    }

    // 2. Рисуем голубой контур каждой из трёх ступенек хитбокса
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
