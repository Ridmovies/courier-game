export const CONFIG = {
  // Базовое разрешение 16:9
  CANVAS_WIDTH: 1280,
  CANVAS_HEIGHT: 720,

  // Уровень земли (оставь то число, которое ты уже подобрал под свой фон!)
  GROUND_HEIGHT: 20,

  // Законы физики
  PHYSICS: {
    GRAVITY: 1800
  },

  // Настройки камеры и мира
  WORLD: {
    CAMERA_THRESHOLD_X: 450,
    BACKGROUND_IMAGE: 'assets/backgrounds/city_summer.png',
    BACKGROUND_SPEED_FACTOR: 0.6
  },

  // Параметры игрока
  PLAYER: {
    // Хитбокс (зона столкновений)
    WIDTH: 36,
    HEIGHT: 56,
    CROUCH_HEIGHT: 32,

    // Настройки спрайта (картинки)
    SPRITE_IMAGE: 'assets/sprites/courier.png',
    SPRITE_SIZE: 192,
    SPRITE_OFFSET_Y: 0,
    REMOVE_MAGENTA: true,  // <-- Автоматически убирает розовый контур по краям спрайта
    SHOW_HITBOX: false,

    // Движение
    SPEED: 320,
    JUMP_FORCE: 720,
    START_X: 150,
    BODY_COLOR: '#222831',
    BAG_COLOR: '#FFD300'
  }

};
