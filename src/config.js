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
    SHOW_HITBOX: false,
    SPEED: 320,
    JUMP_FORCE: 720,
    START_X: 150,
    MAX_HEALTH: 3,              // Максимальное количество жизней (3 сердечка)
    INVULNERABILITY_TIME: 1.5,  // Секунд неуязвимости после удара
    BODY_COLOR: '#222831',
    BAG_COLOR: '#FFD300'
  },

  // Параметры врагов
  ENEMIES: {
    GOPNIK: {
      // Хитбокс врага (подгоним точнее, когда появится спрайт)
      WIDTH: 44,
      HEIGHT: 90,

      // Путь к будущей картинке (пока файла нет — рисуется примитив)
      SPRITE_IMAGE: 'assets/sprites/gopnik.png',
      SPRITE_SIZE: 192,
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true,       // Пока включили рамку, чтобы чётко видеть границы хитбокса

      // Движение и патрулирование
      SPEED: 110,              // Скорость прогулки гопника (пикселей/сек)
      PATROL_DISTANCE: 220,    // На сколько пикселей влево-вправо от своей точки он ходит
      START_X: 900             // Где он стоит изначально на экране
    }
  }
};
