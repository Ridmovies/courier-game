import { CONFIG } from '../config.js';

export class Physics {
  // Проверка пересечения двух хитбоксов
  static checkCollision(a, b) {
    const overlapX = (a.x + a.width > b.x) && (b.x + b.width > a.x);
    const overlapY = (a.y + a.height > b.y) && (b.y + b.height > a.y);
    return overlapX && overlapY;
  }

  // Горизонтальное упирание в твёрдые препятствия (машины)
  static resolveHorizontalPlatforms(entity, platforms) {
    for (const plat of platforms) {
      if (this.checkCollision(entity, plat)) {
        const entityCenterX = entity.x + entity.width / 2;
        const platCenterX = plat.x + plat.width / 2;

        if (platCenterX > entityCenterX) {
          entity.x = plat.x - entity.width;
        } else {
          entity.x = plat.x + plat.width;
        }
      }
    }
  }

  // Проверка: стоит ли центр ног персонажа прямо над открытым люком или ямой
  static isOverPit(entity, pits) {
    const footCenterX = entity.x + entity.width / 2;
    const edgeGrace = 14; // Небольшой запас по краям люка для честного прыжка

    for (const pit of pits) {
      const insideLeft = footCenterX > pit.x + edgeGrace;
      const insideRight = (pit.x + pit.width - edgeGrace) > footCenterX;
      if (insideLeft && insideRight) {
        return true;
      }
    }
    return false;
  }

  // Вертикальная гравитация + крыши машин + открытые люки и ямы
  static applyGravityWithWorld(entity, platforms, pits, deltaTime) {
    entity.velocityY += CONFIG.PHYSICS.GRAVITY * deltaTime;
    entity.y += entity.velocityY * deltaTime;
    entity.isGrounded = false;

    // 1. Проверяем приземление на крышу машины
    for (const plat of platforms) {
      if (this.checkCollision(entity, plat)) {
        if (entity.velocityY >= 0) {
          entity.y = plat.y - entity.height;
          entity.velocityY = 0;
          entity.isGrounded = true;
        } else {
          entity.y = plat.y + plat.height;
          entity.velocityY = 0;
        }
      }
    }

    // 2. Проверяем асфальт (только если под ногами НЕТ открытого люка или ямы!)
    const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;
    const overPit = this.isOverPit(entity, pits);

    if (!overPit && entity.y + entity.height >= groundY) {
      entity.y = groundY - entity.height;
      entity.velocityY = 0;
      entity.isGrounded = true;
    }
  }

  // Метод для врагов (которые ходят по земле)
  static applyGravity(entity, deltaTime) {
    this.applyGravityWithWorld(entity, [], [], deltaTime);
  }
}
