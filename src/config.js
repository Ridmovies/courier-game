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
    BACKGROUND_IMAGE: 'assets/backgrounds/city_summer.webp',
    BACKGROUND_SPEED_FACTOR: 1.0, // Было 0.6 — теперь дорога и враги движутся с одной скоростью
    DEFAULT_TIME_LIMIT: 45   // Время на доставку по умолчанию (в секундах)
  },

  // Параметры игрока
  PLAYER: {
    // Хитбокс (зона столкновений)
    WIDTH: 64,
    HEIGHT: 128,
    CROUCH_HEIGHT: 64,

    // Настройки покадровой анимации (SpriteAnimator)
    FRAME_WIDTH: 64,          // Ширина 1 кадра в PNG (64x64)
    FRAME_HEIGHT: 64,         // Высота 1 кадра в PNG (64x64)
    SCALE: 2,                 // Множитель размера на экране (64 * 3 = 192px)
    FRAME_INTERVAL: 120,      // Скорость анимации (задержка между кадрами в мс)
    SPRITE_OFFSET_Y: 5,       // Сдвиг вниз (+пиксели), если ноги чуть висят над дорогой
    REMOVE_MAGENTA: true,     // Автоматическая очистка розового контура с каждой полоски
    SHOW_HITBOX: false,        // Жёлтая рамка хитбокса

    // Список анимаций (interval — задержка между кадрами в мс; если не указан, берётся FRAME_INTERVAL)
    ANIMATIONS: {
      idle:        { src: 'assets/sprites/courier/idle.webp',        frames: 27,  interval: 260 }, // Спокойное дыхание стоя
      run:         { src: 'assets/sprites/courier/run.webp',         frames: 6 },                 // Скорость бега (управляется разгоном)
      jump:        { src: 'assets/sprites/courier/jump.webp',        frames: 10, interval: 60 },
      punch:       { src: 'assets/sprites/courier/punch.webp',       frames: 6,  interval: 30 },
      bag_attack:  { src: 'assets/sprites/courier/bag_attack.webp',  frames: 12, interval: 80 },
      crouch:      { src: 'assets/sprites/courier/crouch.webp',      frames: 7,  interval: 60, loop: false },
      crouch_walk: { src: 'assets/sprites/courier/crouch_walk.webp', frames: 4,  interval: 140 },
      crouch_kick: { src: 'assets/sprites/courier/crouch_kick.webp', frames: 10,  interval: 30 }
    },
    // Движение и бой
    SPEED: 320,               // Обычная стартовая скорость бега
    MAX_RUN_SPEED: 540,       // Максимальная скорость спринта (~в 1.7 раза быстрее)
    RUN_ACCEL_TIME: 1.8,      // За сколько секунд непрерывного бега курьер разгоняется до максимума

    JUMP_FORCE: 720,
    START_X: 150,
    MAX_HEALTH: 3,
    INVULNERABILITY_TIME: 1.5,
    // Параметры быстрого удара кулаком (Пробел)
    ATTACK_RANGE: 48,
    ATTACK_HEIGHT: 32,
    ATTACK_DURATION: 0.15,
    ATTACK_COOLDOWN: 0.22,
    ATTACK_DAMAGE: 1,

    // Параметры мощного удара жёлтой термосумкой (E или Shift)
    BAG_ATTACK_RANGE: 76,         // Сумка бьёт дальше, чем кулак
    BAG_ATTACK_HEIGHT: 52,        // Широкий размах по вертикали
    BAG_ATTACK_DURATION: 1,    // Размах чуть дольше и ощутимее
    BAG_ATTACK_COOLDOWN: 1,    // Перезарядка тяжёлого удара
    BAG_ATTACK_DAMAGE: 3,         // Сносит сразу 2 жизни!

    BODY_COLOR: '#222831',
    BAG_COLOR: '#FFD300'
  },


    // Параметры препятствий и платформ
  OBSTACLES: {
    CAR: {
      // Хитбокс автомобиля (широкий и невысокий, чтобы легко запрыгивать сверху)
      WIDTH: 220,
      HEIGHT: 90,

      // Путь к будущей PNG-картинке машины (пока файла нет — рисуется хитбокс-примитив)
      SPRITE_IMAGE: 'assets/sprites/taxi.webp',
      SPRITE_WIDTH: 240,
      SPRITE_HEIGHT: 120,
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: false       // Включаем яркую рамку хитбокса машины
    },
        // Открытый канализационный люк (символ 'O' на карте)
    MANHOLE: {
      WIDTH: 100,               // Ширина провала (легко перепрыгнуть с разбега)
      HEIGHT: 24,              // Визуальная глубина нарисованного люка на дороге
      SPRITE_IMAGE: 'assets/sprites/manhole.webp',
      SPRITE_WIDTH: 180,
      SPRITE_HEIGHT: 180,
      SPRITE_OFFSET_Y: -80,
      SPRITE_OFFSET_X: 28,       // <-- Сдвиг по горизонтали: минус (-15) сдвинет картинку влево, плюс (+15) — вправо
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: false
    },

    // Раскопанный асфальт / стройка (символ 'H' на карте)
    TRENCH: {
      WIDTH: 200,              // Широкая яма на дороге (нужен хороший прыжок)
      HEIGHT: 34,
      SPRITE_IMAGE: 'assets/sprites/trench.webp',
      SPRITE_WIDTH: 340,
      SPRITE_HEIGHT: 300,
      SPRITE_OFFSET_Y: -140,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: false
    },

        // Разрушаемая дверь / деревянная баррикада (символ 'D' на карте)
    DOOR: {
      WIDTH: 52,
      HEIGHT: 260,             // Высокая дверь, чтобы нельзя было просто перепрыгнуть — нужно выбить!
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: false,
      MAX_HEALTH: 4,           // Выбивается за 4 удара кулаком или 2 удара термосумкой!
      SCORE_REWARD: 50         // Небольшой бонус очков за выбитую дверь
    },

    // Деревянные ящики (символы 'X' = 1 ящик, 'Y' = 2 ящика, 'Z' = 3 ящика)
    CRATE: {
      SIZE: 64,                // Размер одного квадратного ящика (64x64)
      SHOW_HITBOX: false,
      MAX_HEALTH: 2,           // Ломается с 2 ударов кулаком или 1 удара термосумкой!
      SCORE_REWARD: 30
    },

    // Тайлы зданий для уровня «Крыши» (стена заполняется квадратами 64x64, карниз рисуется кодом)
    ROOF: {
      TILE_SIZE: 64,
      WALL_SPRITE: 'assets/sprites/roof_wall.webp',
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: false
    }
  },

  // Параметры врагов
  ENEMIES: {
    GOPNIK: {
      // Хитбокс врага (64x128, как у курьера)
      WIDTH: 64,
      HEIGHT: 96,

      // Настройки покадровой анимации (SpriteAnimator)
      FRAME_WIDTH: 64,          // Ширина 1 кадра в файле
      FRAME_HEIGHT: 64,         // Высота 1 кадра в файле
      SCALE: 2,                 // Масштаб на экране (64 * 2 = 128x128 px)
      FRAME_INTERVAL: 130,      // Скорость перебирания ног (в миллисекундах)
      SPRITE_OFFSET_Y: 5,       // Сдвиг по вертикали, чтобы поставить ботинки на асфальт
      REMOVE_MAGENTA: true,     // Автоочистка розового контура
      SHOW_HITBOX: false,        // Красная рамка хитбокса врага

      // Список анимаций гопника (укажи реальное число кадров в walk.webp!)
      ANIMATIONS: {
        walk: { src: 'assets/sprites/gopnik/walk.webp', frames: 6 }
      },

      // Движение и бой
      SPEED: 135,
      PATROL_DISTANCE: 120,
      START_X: 900,
      MAX_HEALTH: 3,
      SCORE_REWARD: 100
    },
       
    // Новый враг: Продавщица в супермаркете (символ 'S' на карте)
    CASHIER: {
      WIDTH: 64,
      HEIGHT: 128,
      FRAME_WIDTH: 64,          // Ширина одного кадра в файле (64px)
      FRAME_HEIGHT: 64,         // Высота одного кадра в файле (64px)
      SCALE: 2.5,                 // Масштаб x2 -> на экране будет 128x128 px
      FRAME_INTERVAL: 160,
      SPRITE_OFFSET_Y: 5,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: false,

      SPRITE_SHEET: 'assets/sprites/cashier.webp',
      TOTAL_FRAMES: 13,          // Укажи точное число кадров, если их не 8
      THROW_FRAME: 9,           // Номер кадра (от 0), на котором вылетает банка

      MAX_HEALTH: 3,
      SCORE_REWARD: 150,
      THROW_RANGE: 900,
      CAN_SPEED_X_MIN: 260,
      CAN_SPEED_X_MAX: 540,
      CAN_THROW_FORCE_MIN: 520,
      CAN_THROW_FORCE_MAX: 740,
      CAN_WIDTH: 24,
      CAN_HEIGHT: 28
    },



    // Неуязвимый преследователь: Толстый полицейский (символ 'M' на карте)
    FAT_COP: {
      WIDTH: 84,
      HEIGHT: 132,
      FRAME_WIDTH: 64,          // Ширина одного кадра в файле (64px)
      FRAME_HEIGHT: 64,         // Высота одного кадра в файле (64px)
      SCALE: 2.6,                 // Масштаб x2 -> на экране будет крупный 128x128 px
      FRAME_INTERVAL: 110,
      SPRITE_OFFSET_Y: 5,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: false,
      ANIMATIONS: {
        run: { src: 'assets/sprites/fat_cop.webp', frames: 8 } // 8 кадров в полоске!
      },
      SPEED: 265
    },

        // Бродячий агрессивный пёс (символ 'B' на карте — только перепрыгивать!)
    DOG: {
      WIDTH: 76,                // Длинный, но очень низкий хитбокс
      HEIGHT: 44,
      SPRITE_WIDTH: 96,
      SPRITE_HEIGHT: 64,
      SPRITE_OFFSET_Y: 4,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: false,
      SPEED: 220,               // Шустро бежит навстречу курьеру
      ACTIVATION_RANGE: 950,     // Начинает бежать, когда курьер приближается на 950px
      MAX_HEALTH: 5             // Выдерживает 5 коротких ударов
    }
    
  },

  // Настройки точки финиша (рисуется движком со светящейся вывеской EXIT)
  FINISH: {
    WIDTH: 84,
    HEIGHT: 150,
    SHOW_HITBOX: false,
    BONUS_SCORE: 200,
    TIME_SCORE_MULTIPLIER: 100,
    HEALTH_BONUS: 100
  },


    // Настройки стартового экрана (главного меню)
  MENU: {
    GAME_TITLE: 'КУРЬЕР: ДОСТАВКА ЛЮБОЙ ЦЕНОЙ',
    SUBTITLE: '16-BIT ARCADE ACTION',
    BACKGROUND_IMAGE: 'assets/backgrounds/menu_bg.webp' // Будущая картинка для заставки (1280x720)
  }

};
