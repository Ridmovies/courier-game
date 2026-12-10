import { CONFIG } from '../config.js';

export class Physics {
  // Применяем гравитацию и проверяем пол
  static applyGravity(entity, deltaTime) {
    entity.velocityY += CONFIG.PHYSICS.GRAVITY * deltaTime;
    entity.y += entity.velocityY * deltaTime;

    const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;

    if (entity.y + entity.height >= groundY) {
      entity.y = groundY - entity.height;
      entity.velocityY = 0;
      entity.isGrounded = true;
    } else {
      entity.isGrounded = false;
    }
  }

  // Проверка пересечения двух хитбоксов (возвращает true, если они коснулись друг друга)
  static checkCollision(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }
}
