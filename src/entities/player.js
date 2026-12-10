import { CONFIG } from '../config.js';
import { Physics } from '../core/physics.js';
import { SpriteLoader } from '../core/spriteLoader.js';

export class Player {
  constructor() {
    this.width = CONFIG.PLAYER.WIDTH;
    this.height = CONFIG.PLAYER.HEIGHT;
    this.speed = CONFIG.PLAYER.SPEED;

    this.x = CONFIG.PLAYER.START_X;
    this.y = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT - this.height;

    this.velocityY = 0;
    this.isGrounded = true;
    this.isCrouching = false;
    this.facing = 1;

    // Загружаем спрайт через наш очиститель розового контура
    this.sprite = null;
    this.isSpriteLoaded = false;

    SpriteLoader.loadCleanSprite(
      CONFIG.PLAYER.SPRITE_IMAGE,
      CONFIG.PLAYER.REMOVE_MAGENTA,
      (cleanedSprite) => {
        this.sprite = cleanedSprite;
        this.isSpriteLoaded = true;
      }
    );
  }

  update(input, deltaTime) {
    let worldScrollSpeed = 0;

    // 1. Движение влево
    if (input.keys.left) {
      this.x -= this.speed * deltaTime;
      this.facing = -1;
    }

    // 2. Движение вправо
    if (input.keys.right) {
      this.facing = 1;

      if (this.x < CONFIG.WORLD.CAMERA_THRESHOLD_X) {
        this.x += this.speed * deltaTime;
      } else {
        this.x = CONFIG.WORLD.CAMERA_THRESHOLD_X;
        worldScrollSpeed = this.speed;
      }
    }

    // 3. Приседание
    if (input.keys.down && this.isGrounded) {
      if (!this.isCrouching) {
        this.isCrouching = true;
        this.y += (CONFIG.PLAYER.HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
        this.height = CONFIG.PLAYER.CROUCH_HEIGHT;
      }
    } else if (this.isCrouching) {
      this.isCrouching = false;
      this.y -= (CONFIG.PLAYER.HEIGHT - CONFIG.PLAYER.CROUCH_HEIGHT);
      this.height = CONFIG.PLAYER.HEIGHT;
    }

    // 4. Прыжок
    if (input.keys.jump && this.isGrounded && !this.isCrouching) {
      this.velocityY = -CONFIG.PLAYER.JUMP_FORCE;
      this.isGrounded = false;
    }

    // 5. Гравитация
    Physics.applyGravity(this, deltaTime);

    // 6. Ограничение левого края
    if (this.x < 0) this.x = 0;

    return worldScrollSpeed;
  }

  draw(ctx) {
    if (this.isSpriteLoaded) {
      const spriteW = CONFIG.PLAYER.SPRITE_SIZE;
      // Если курьер присел, временно сжимаем спрайт по вертикали до подключения анимации
      const spriteH = this.isCrouching
        ? Math.round(CONFIG.PLAYER.SPRITE_SIZE * 0.65)
        : CONFIG.PLAYER.SPRITE_SIZE;

      // Выравниваем картинку по центру хитбокса и по нижнему краю (ногам)
      const drawX = Math.round(this.x + (this.width - spriteW) / 2);
      const drawY = Math.round((this.y + this.height) - spriteH + CONFIG.PLAYER.SPRITE_OFFSET_Y);

      // Сохраняем состояние холста перед отражением
      ctx.save();

      if (this.facing === -1) {
        // Если смотрим влево — зеркально отражаем картинку по горизонтали
        ctx.translate(drawX + spriteW / 2, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(this.sprite, -spriteW / 2, drawY, spriteW, spriteH);
      } else {
        // Обычная отрисовка вправо
        ctx.drawImage(this.sprite, drawX, drawY, spriteW, spriteH);
      }

      ctx.restore();
    } else {
      // Запасной вариант (примитив), пока картинка грузится
      ctx.fillStyle = CONFIG.PLAYER.BODY_COLOR;
      ctx.fillRect(Math.round(this.x), Math.round(this.y), this.width, this.height);
    }

    // Режим отладки: рисуем зелёную рамку хитбокса, если SHOW_HITBOX: true
    if (CONFIG.PLAYER.SHOW_HITBOX) {
      ctx.strokeStyle = '#00FF00';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(this.x), Math.round(this.y), this.width, this.height);
    }
  }
}
