import { CONFIG } from '../config.js';

export class Physics {
  // Проверка пересечения двух хитбоксов
  static checkCollision(a, b) {
    const overlapX = (a.x + a.width > b.x) && (b.x + b.width > a.x);
    const overlapY = (a.y + a.height > b.y) && (b.y + b.height > a.y);
    return overlapX && overlapY;
  }

  // Горизонтальное упирание в твёрдые препятствия (чтобы не проходить сквозь машину сбоку)
  static resolveHorizontalPlatforms(entity, platforms) {
    for (const plat of platforms) {
      if (this.checkCollision(entity, plat)) {
        const entityCenterX = entity.x + entity.width / 2;
        const platCenterX = plat.x + plat.width / 2;

        if (platCenterX > entityCenterX) {
          // Курьер слева от машины — упираем в левый бампер
          entity.x = plat.x - entity.width;
        } else {
          // Курьер справа от машины — упираем в правый бампер
          entity.x = plat.x + plat.width;
        }
      }
    }
  }

  // Вертикальная гравитация + приземление на крышу машины или на асфальт
  static applyGravityWithPlatforms(entity, platforms, deltaTime) {
    entity.velocityY += CONFIG.PHYSICS.GRAVITY * deltaTime;
    entity.y += entity.velocityY * deltaTime;
    entity.isGrounded = false;

    // 1. Проверяем приземление на крышу машины или удар головой снизу
    for (const plat of platforms) {
      if (this.checkCollision(entity, plat)) {
        if (entity.velocityY >= 0) {
          // Падаем сверху на крышу машины — ставим курьера ровно на неё!
          entity.y = plat.y - entity.height;
          entity.velocityY = 0;
          entity.isGrounded = true;
        } else {
          // Прыгнули снизу — упираемся головой в днище
          entity.y = plat.y + plat.height;
          entity.velocityY = 0;
        }
      }
    }

    // 2. Проверяем приземление на основной асфальт
    const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;

    if (entity.y + entity.height >= groundY) {
      entity.y = groundY - entity.height;
      entity.velocityY = 0;
      entity.isGrounded = true;
    }
  }

  // Метод для врагов (которые ходят просто по земле)
  static applyGravity(entity, deltaTime) {
    this.applyGravityWithPlatforms(entity, [], deltaTime);
  }
}
