import { CONFIG } from '../config.js';

export class Background {
  constructor() {
    this.scrollX = 0;

    // Создаём объект изображения в браузере
    this.image = new Image();
    this.isLoaded = false;

    // Когда картинка полностью загрузится, ставим флаг isLoaded = true
    this.image.onload = () => {
      this.isLoaded = true;
    };

    // На случай опечатки в пути к файлу выведем понятную подсказку в консоль
    this.image.onerror = () => {
      console.error('Не удалось загрузить фон по пути:', CONFIG.WORLD.BACKGROUND_IMAGE);
    };

    // Запускаем загрузку картинки
    this.image.src = CONFIG.WORLD.BACKGROUND_IMAGE;
  }

  // Сдвигаем фон, когда курьер бежит вперёд
  update(worldScrollSpeed, deltaTime) {
    if (worldScrollSpeed <= 0) return;

    // Умножаем скорость бега на коэффициент, чтобы фон двигался плавно
    const speed = worldScrollSpeed * CONFIG.WORLD.BACKGROUND_SPEED_FACTOR;
    this.scrollX -= speed * deltaTime;

    // Бесконечное зацикливание по ширине холста (1280px)
    this.scrollX %= CONFIG.CANVAS_WIDTH;
  }

  // Отрисовка фона
  draw(ctx) {
    if (this.isLoaded) {
      // Округляем координату до целого пикселя, чтобы избежать мерцания
      const x1 = Math.round(this.scrollX);
      const x2 = x1 + CONFIG.CANVAS_WIDTH;

      // Рисуем картинку дважды (основную и копию справа) на весь экран 1280x720
      ctx.drawImage(this.image, x1, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      ctx.drawImage(this.image, x2, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    } else {
      // Заглушка на доли секунды, пока картинка грузится
      ctx.fillStyle = '#7EC8E3';
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    }
  }
}
