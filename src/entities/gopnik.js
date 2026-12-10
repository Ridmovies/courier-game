import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class Gopnik {
  constructor(startX = CONFIG.ENEMIES.GOPNIK.START_X) {
    const cfg = CONFIG.ENEMIES.GOPNIK;

    // Размеры хитбокса
    this.width = cfg.WIDTH;
    this.height = cfg.HEIGHT;

    // Центр территории в мире, вокруг которого ходит гопник
    this.anchorX = startX;
    // Текущее смещение от центра территории (-PATROL_DISTANCE ... +PATROL_DISTANCE)
    this.patrolOffset = 0;

    // Итоговые координаты на экране
    this.x = this.anchorX;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.speed = cfg.SPEED;
    this.patrolDistance = cfg.PATROL_DISTANCE;

    // Направление движения: -1 (идёт влево навстречу), 1 (идёт вправо)
    this.facing = -1;

    // Физика
    this.velocityY = 0;
    this.isGrounded = true;

    // Подготовка под будущий PNG-спрайт
    this.sprite = null;
    this.isSpriteLoaded = false;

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

  update(worldScrollSpeed, deltaTime) {
    // 1. Если мир двигается (курьер бежит вперёд), сдвигаем территорию гопника вместе с дорогой
    if (worldScrollSpeed > 0) {
      this.anchorX -= worldScrollSpeed * deltaTime;
    }

    // 2. Патрулирование (ходит туда-сюда по своему маршруту)
    this.patrolOffset += this.speed * this.facing * deltaTime;

    // Дошёл до правого края своего маршрута — разворачивается влево
    if (this.patrolOffset >= this.patrolDistance) {
      this.patrolOffset = this.patrolDistance;
      this.facing = -1;
    }
    // Дошёл до левого края своего маршрута — разворачивается вправо
    if (this.patrolOffset <= -this.patrolDistance) {
      this.patrolOffset = -this.patrolDistance;
      this.facing = 1;
    }

    // 3. Вычисляем итоговую позицию на экране
    this.x = this.anchorX + this.patrolOffset;

    // 4. Применяем гравитацию (чтобы всегда стоял ровно на дороге)
    Physics.applyGravity(this, deltaTime);
  }

  draw(ctx) {
    const cfg = CONFIG.ENEMIES.GOPNIK;
    const drawX = Math.round(this.x);
    const drawY = Math.round(this.y);

    if (this.isSpriteLoaded && this.sprite) {
      // --- ВАРИАНТ 1: Когда положишь файл assets/sprites/gopnik.png ---
      const spriteSize = cfg.SPRITE_SIZE;
      const spriteX = Math.round(this.x + (this.width - spriteSize) / 2);
      const spriteY = Math.round((this.y + this.height) - spriteSize + cfg.SPRITE_OFFSET_Y);

      ctx.save();
      if (this.facing === -1) {
        // Отражаем влево (предполагаем, что исходный спрайт смотрит вправо, как у курьера)
        ctx.translate(spriteX + spriteSize / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(this.sprite, -spriteSize / 2, spriteY, spriteSize, spriteSize);
      } else {
        ctx.drawImage(this.sprite, spriteX, spriteY, spriteSize, spriteSize);
      }
      ctx.restore();
    } else {
      // --- ВАРИАНТ 2: Временный примитив (пока нет PNG-картинки) ---
      // Тёмно-синий спортивный костюм
      ctx.fillStyle = '#1B263B';
      ctx.fillRect(drawX, drawY, this.width, this.height);

      // Белые лампасы сбоку штанин и рукава
      ctx.fillStyle = '#FFFFFF';
      const stripeX = this.facing === 1 ? drawX + 6 : drawX + this.width - 10;
      ctx.fillRect(stripeX, drawY + 18, 4, this.height - 20);

      // Кепка-восьмиклинка
      ctx.fillStyle = '#415A77';
      ctx.fillRect(drawX - 2, drawY, this.width + 4, 12);
      // Козырёк в сторону взгляда
      const visorX = this.facing === 1 ? drawX + this.width : drawX - 10;
      ctx.fillRect(visorX, drawY + 6, 10, 5);
    }

    // Рамка хитбокса (для наглядности и настройки)
    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#FF3B30'; // Красная рамка хитбокса врага
      ctx.lineWidth = 2;
      ctx.strokeRect(drawX, drawY, this.width, this.height);
    }
  }
}
