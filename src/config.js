export const CONFIG = {
  // Базовое разрешение 16:9
  CANVAS_WIDTH: 1280,
  CANVAS_HEIGHT: 720,

  // Уровень земли (оставь своё подобранное значение!)
  GROUND_HEIGHT: 100,

  // Законы физики
  PHYSICS: {
    GRAVITY: 1800
  },

  // Настройки камеры и мира
  WORLD: {
    TILE_SIZE: 64,           // Размер одной клетки сетки в пикселях (64x64)
    CAMERA_THRESHOLD_X: 450,
    BACKGROUND_IMAGE: 'assets/backgrounds/city_summer.png',
    BACKGROUND_SPEED_FACTOR: 1.0 // Было 0.6 — теперь дорога и враги движутся с одной скоростью
  },

  // Параметры игрока
  PLAYER: {
    WIDTH: 36,
    HEIGHT: 56,
    CROUCH_HEIGHT: 32,
    SPRITE_IMAGE: 'assets/sprites/courier.png',
    SPRITE_SIZE: 192,
    SPRITE_OFFSET_Y: 0,
    REMOVE_MAGENTA: true,
     SHOW_HITBOX: true,     // Включаем отображение жёлтой рамки хитбокса курьера
    SPEED: 320,
    JUMP_FORCE: 720,
    START_X: 150,
    MAX_HEALTH: 3,
    INVULNERABILITY_TIME: 1.5,

    // Параметры удара кулаком
    ATTACK_RANGE: 48,         // Длина удара перед курьером (в пикселях)
    ATTACK_HEIGHT: 32,        // Высота зоны кулака
    ATTACK_DURATION: 0.15,    // Сколько секунд кулак активен на экране
    ATTACK_COOLDOWN: 0.22,    // Пауза между ударами (позволяет бить часто)

    BODY_COLOR: '#222831',
    BAG_COLOR: '#FFD300'
  },

    // Параметры препятствий и платформ
  OBSTACLES: {
    CAR: {
      // Хитбокс автомобиля (широкий и невысокий, чтобы легко запрыгивать сверху)
      WIDTH: 180,
      HEIGHT: 68,

      // Путь к будущей PNG-картинке машины (пока файла нет — рисуется хитбокс-примитив)
      SPRITE_IMAGE: 'assets/sprites/taxi.png',
      SPRITE_WIDTH: 220,
      SPRITE_HEIGHT: 110,
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true       // Включаем яркую рамку хитбокса машины
    }
  },

  // Параметры врагов
  ENEMIES: {
    GOPNIK: {
      WIDTH: 44,
      HEIGHT: 90,
      SPRITE_IMAGE: 'assets/sprites/gopnik.png',
      SPRITE_SIZE: 192,
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true,
      // Движение и патрулирование
      SPEED: 135,              // Увеличили скорость с 70 до 135 — теперь двигаются бодрее
      PATROL_DISTANCE: 120,
      START_X: 900,
      MAX_HEALTH: 2,          // Гопник падает с 2 ударов
      SCORE_REWARD: 100       // Сколько очков дают за победу над гопником
    }
  },

    // Настройки точки финиша (доставки заказа)
  FINISH: {
    WIDTH: 64,
    HEIGHT: 120,
    SPRITE_IMAGE: 'assets/sprites/finish.png', // Будущий спрайт (например, дверь клиента или знак)
    SPRITE_WIDTH: 96,
    SPRITE_HEIGHT: 128,
    SPRITE_OFFSET_Y: 0,
    REMOVE_MAGENTA: true,
    SHOW_HITBOX: true,        // Яркая зелёная рамка хитбокса финиша
    BONUS_SCORE: 500          // Бонус очков за успешную доставку заказа!
  }
};
