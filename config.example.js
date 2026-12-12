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
    BACKGROUND_SPEED_FACTOR: 1.0, // Было 0.6 — теперь дорога и враги движутся с одной скоростью
    DEFAULT_TIME_LIMIT: 45   // Время на доставку по умолчанию (в секундах)
  },

  // Параметры игрока
  PLAYER: {
    // Хитбокс (зона столкновений)
    WIDTH: 64,
    HEIGHT: 128,
    CROUCH_HEIGHT: 32,
    CRAWL_SPEED: 96, // пикселей в секунду

    // Настройки покадровой анимации (SpriteAnimator)
    FRAME_WIDTH: 64,          // Ширина 1 кадра в PNG (64x64)
    FRAME_HEIGHT: 64,         // Высота 1 кадра в PNG (64x64)
    SCALE: 2,                 // Множитель размера на экране (64 * 2 = 128px)
    FRAME_INTERVAL: 120,      // Скорость анимации (задержка между кадрами в мс)
    SPRITE_OFFSET_Y: 5,       // Сдвиг вниз (+пиксели), если ноги чуть висят над дорогой
    REMOVE_MAGENTA: true,     // Автоматическая очистка розового контура с каждой полоски
    SHOW_HITBOX: true,        // Жёлтая рамка хитбокса

    // Настройки воспроизведения для обновлённого аниматора.
    // frameWidth и frameHeight переопределяют размер ячейки только для выбранной полосы.
    // duration — время всего цикла в мс. Приоритет выше interval.
    // При duration = 0 берём interval (мс на кадр), при обоих нулях — FRAME_INTERVAL.
    // loop — повторять цикл. При false удерживать последний кадр до смены состояния.
    // playToEnd — завершить визуальную анимацию после окончания действия,
    // если её не прервало более приоритетное состояние. На время урона не влияет.
    ANIMATIONS: {
      crouch: {
        src: 'assets/sprites/courier/crouch.png',
        frames: 7,
        duration: 300,         // Опускание, мс
        reverseDuration: 400,  // Подъём после отпускания, мс
        loop: false,
        reverseOnRelease: true
      },

      crouch_walk: {
        src: 'assets/sprites/courier/crouch_walk_82x64.png',
        frames: 10, frameWidth: 82, frameHeight: 64,
        duration: 900, loop: true, playToEnd: false
      },
      crouch_kick: {
        src: 'assets/sprites/courier/crouch_kick.png',
        frames: 10, duration: 480, loop: false, playToEnd: true
      },
      bag_attack: {
        src: 'assets/sprites/courier/bag_attack.png',
        frames: 12, duration: 720, loop: false, playToEnd: true
      },
      idle: {
        src: 'assets/sprites/courier/idle.png',
        frames: 27,
        interval: 120,
        duration: 4500,
        loop: true,
        playToEnd: false
      },

      run: {
        src: 'assets/sprites/courier/run.png',
        frames: 13,
        interval: 120,
        duration: 800,
        loop: true,
        playToEnd: false
      },

      jump: {
        src: 'assets/sprites/courier/jump.png',
        frames: 14,
        interval: 120,
        duration: 800,
        loop: false,
        playToEnd: false
      },

      punch: {
        src: 'assets/sprites/courier/punch.png',
        frames: 12,
        interval: 120,
        duration: 600,
        loop: false,
        playToEnd: true
      }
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
    BAG_ATTACK_DURATION: 0.35,    // Размах чуть дольше и ощутимее
    BAG_ATTACK_COOLDOWN: 1.4,    // Перезарядка тяжёлого удара
    BAG_ATTACK_DAMAGE: 2,         // Сносит сразу 2 жизни!

    BODY_COLOR: '#222831',
    BAG_COLOR: '#FFD300'
  },


    // Параметры препятствий и платформ
  OBSTACLES: {
    CAR: {
      // Хитбокс автомобиля (широкий и невысокий, чтобы легко запрыгивать сверху)
      WIDTH: 200,
      HEIGHT: 100,

      // Путь к будущей PNG-картинке машины (пока файла нет — рисуется хитбокс-примитив)
      SPRITE_IMAGE: 'assets/sprites/taxi.png',
      SPRITE_WIDTH: 200,
      SPRITE_HEIGHT: 100,
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true       // Включаем яркую рамку хитбокса машины
    },
        // Открытый канализационный люк (символ 'O' на карте)
    MANHOLE: {
      WIDTH: 76,               // Ширина провала (легко перепрыгнуть с разбега)
      HEIGHT: 24,              // Визуальная глубина нарисованного люка на дороге
      SPRITE_IMAGE: 'assets/sprites/manhole.png',
      SPRITE_WIDTH: 96,
      SPRITE_HEIGHT: 36,
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true
    },

    // Раскопанный асфальт / стройка (символ 'H' на карте)
    TRENCH: {
      WIDTH: 140,              // Широкая яма на дороге (нужен хороший прыжок)
      HEIGHT: 34,
      SPRITE_IMAGE: 'assets/sprites/trench.png',
      SPRITE_WIDTH: 160,
      SPRITE_HEIGHT: 64,
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true
    },

        // Разрушаемая дверь / деревянная баррикада (символ 'D' на карте)
    DOOR: {
      WIDTH: 44,
      HEIGHT: 260,             // Высокая дверь, чтобы нельзя было просто перепрыгнуть — нужно выбить!
      SPRITE_IMAGE: 'assets/sprites/door.png',
      SPRITE_WIDTH: 64,
      SPRITE_HEIGHT: 260,
      SPRITE_OFFSET_Y: 0,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true,
      MAX_HEALTH: 4,           // Выбивается за 4 удара кулаком или 2 удара термосумкой!
      SCORE_REWARD: 50         // Небольшой бонус очков за выбитую дверь
    }
  },

  // Параметры врагов
  ENEMIES: {
    GOPNIK: {
      // Хитбокс точно такого же размера, как у главного героя (64x128)
      WIDTH: 64,
      HEIGHT: 128,
      SPRITE_IMAGE: 'assets/sprites/gopnik.png',
      SPRITE_SIZE: 128,
      SPRITE_OFFSET_Y: 5,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true,
      // Движение и патрулирование
      SPEED: 135,              // Увеличили скорость с 70 до 135 — теперь двигаются бодрее
      PATROL_DISTANCE: 120,
      START_X: 900,
      MAX_HEALTH: 3,          // Гопник падает с 2 ударов
      SCORE_REWARD: 100       // Сколько очков дают за победу над гопником
    },
        // Новый враг: Продавщица в супермаркете (символ 'S' на карте)
    CASHIER: {
      WIDTH: 64,
      HEIGHT: 128,
      SPRITE_IMAGE: 'assets/sprites/cashier.png',
      SPRITE_SIZE: 128,
      SPRITE_OFFSET_Y: 5,
      REMOVE_MAGENTA: true,
      SHOW_HITBOX: true,
      MAX_HEALTH: 3,
      SCORE_REWARD: 150,

      // Настройки броска банок навесом
      THROW_INTERVAL: 2.1,      // Бросает новую банку каждые 2.1 секунды
      THROW_RANGE: 750,         // Начинает кидать, когда курьер ближе 750px
      CAN_SPEED_X: 340,         // Скорость полёта банки влево
      CAN_THROW_FORCE: 620,     // Сила подброса банки вверх (образует навес/дугу)
      CAN_WIDTH: 24,
      CAN_HEIGHT: 28,
      CAN_SPRITE: 'assets/sprites/can.png'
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
  },

    // Настройки стартового экрана (главного меню)
  MENU: {
    GAME_TITLE: 'КУРЬЕР: ДОСТАВКА ЛЮБОЙ ЦЕНОЙ',
    SUBTITLE: '16-BIT ARCADE ACTION',
    BACKGROUND_IMAGE: 'assets/backgrounds/menu_bg.png' // Будущая картинка для заставки (1280x720)
  }

};
