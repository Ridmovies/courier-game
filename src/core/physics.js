import { CONFIG } from '../config.js';

export class Physics {
  // 1. Проверка пересечения двух хитбоксов
  static checkCollision(a, b) {
    const overlapX = (a.x + a.width > b.x) && (b.x + b.width > a.x);
    const overlapY = (a.y + a.height > b.y) && (b.y + b.height > a.y);
    return overlapX && overlapY;
  }

  // 2. Горизонтальное упирание в твёрдые препятствия
  // Машины останавливают сбоку, а крыши домов (isOneWay) пропускают сквозь фасад
  static resolveHorizontalPlatforms(entity, platforms) {
    for (const plat of platforms) {
      if (plat.isOneWay || plat.isDestroyed) continue; // Пропускаем крыши и выбитые двери!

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

  // 3. Проверка: стоит ли центр ног персонажа прямо над открытым люком или ямой
  static isOverPit(entity, pits) {
    const footCenterX = entity.x + entity.width / 2;
    const edgeGrace = 14; // Запас по краям люка для честного прыжка

    for (const pit of pits) {
      const insideLeft = footCenterX > pit.x + edgeGrace;
      const insideRight = (pit.x + pit.width - edgeGrace) > footCenterX;
      if (insideLeft && insideRight) {
        return true;
      }
    }
    return false;
  }

  // 4. Вертикальная гравитация + крыши домов/машин + открытые люки и пропасти
  static applyGravityWithWorld(entity, platforms, pits, deltaTime, hasSolidGround = true) {
    // Запоминаем, где находились ноги персонажа до падения в этом кадре
    const prevFootY = entity.y + entity.height;

    entity.velocityY += CONFIG.PHYSICS.GRAVITY * deltaTime;
    entity.y += entity.velocityY * deltaTime;
    entity.isGrounded = false;

    // Проверяем приземление на платформы (крыши домов или машины)
        for (const plat of platforms) {
      if (plat.isDestroyed) continue; // Выбитая дверь больше не держит
      if (this.checkCollision(entity, plat)) {
        if (plat.isOneWay) {
          // Односторонняя крыша: ловит курьера, только если он падает сверху на неё
          const wasAboveRoof = (plat.y + 20 >= prevFootY);
          if (entity.velocityY >= 0 && wasAboveRoof) {
            entity.y = plat.y - entity.height;
            entity.velocityY = 0;
            entity.isGrounded = true;
          }
        } else {
          // Обычная твёрдая платформа (машина)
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
    }

    // Проверяем основной асфальт (только если это уличный уровень, а не паркур по крышам)
    if (hasSolidGround) {
      const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;
      const overPit = this.isOverPit(entity, pits);

      if (!overPit && entity.y + entity.height >= groundY) {
        entity.y = groundY - entity.height;
        entity.velocityY = 0;
        entity.isGrounded = true;
      }
    }
  }

  // 5. Упрощённый метод гравитации для врагов (которые ходят просто по земле)
  static applyGravity(entity, deltaTime) {
    this.applyGravityWithWorld(entity, [], [], deltaTime, true);
  }
}
