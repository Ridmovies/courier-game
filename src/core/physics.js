import { CONFIG } from '../config.js';

export class Physics {
  // Применяем гравитацию и проверяем пол для любого объекта (игрока, врага, предмета)
  static applyGravity(entity, deltaTime) {
    // 1. Увеличиваем скорость падения за счёт гравитации
    entity.velocityY += CONFIG.PHYSICS.GRAVITY * deltaTime;

    // 2. Сдвигаем объект по вертикали
    entity.y += entity.velocityY * deltaTime;

    // 3. Вычисляем координату поверхности земли
    const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;

    // 4. Если нижний край объекта коснулся земли или ушёл ниже — ставим на асфальт
    if (entity.y + entity.height >= groundY) {
      entity.y = groundY - entity.height;
      entity.velocityY = 0;
      entity.isGrounded = true; // Объект стоит на земле (можно снова прыгать)
    } else {
      entity.isGrounded = false; // Объект в воздухе
    }
  }
}
