import { CONFIG } from '../config.js';

export class Background {
  constructor(imagePath = CONFIG.WORLD.BACKGROUND_IMAGE) {
    this.scrollX = 0;

    this.image = new Image();
    this.isLoaded = false;

    this.image.onload = () => {
      this.isLoaded = true;
    };

    this.image.onerror = () => {
      console.error('Не удалось загрузить фон по пути:', imagePath);
    };

    this.image.src = imagePath;
  }

  update(worldScrollSpeed, deltaTime) {
    if (worldScrollSpeed <= 0) return;

    const speed = worldScrollSpeed * CONFIG.WORLD.BACKGROUND_SPEED_FACTOR;
    this.scrollX -= speed * deltaTime;
    this.scrollX %= CONFIG.CANVAS_WIDTH;
  }

  draw(ctx) {
    if (this.isLoaded) {
      const x1 = Math.round(this.scrollX);
      const x2 = x1 + CONFIG.CANVAS_WIDTH;

      ctx.drawImage(this.image, x1, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      ctx.drawImage(this.image, x2, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    } else {
      ctx.fillStyle = '#2C3E50';
      ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    }
  }
}
