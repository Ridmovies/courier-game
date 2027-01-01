import { CONFIG } from '../config.js';

export class Preloader {
  // Собирает список всех картинок, нужных для конкретного уровня
  static collectLevelAssets(levelConfig) {
    const urls = new Set();

    // 1. Фон самого уровня
    if (levelConfig.backgroundImage) {
      urls.add(levelConfig.backgroundImage);
    }

    // 2. Все анимации курьера
    if (CONFIG.PLAYER && CONFIG.PLAYER.ANIMATIONS) {
      for (const anim of Object.values(CONFIG.PLAYER.ANIMATIONS)) {
        if (anim.src) urls.add(anim.src);
      }
    }

    // 3. Спрайты врагов и препятствий, которые встречаются на карте этого уровня
    const mapText = levelConfig.map.join('');

    if (mapText.includes('E') && CONFIG.ENEMIES.GOPNIK.ANIMATIONS) {
      for (const anim of Object.values(CONFIG.ENEMIES.GOPNIK.ANIMATIONS)) {
        if (anim.src) urls.add(anim.src);
      }
    }
    if (mapText.includes('S') && CONFIG.ENEMIES.CASHIER.SPRITE_IMAGE) {
      urls.add(CONFIG.ENEMIES.CASHIER.SPRITE_IMAGE);
      if (CONFIG.ENEMIES.CASHIER.ANIMATIONS?.idle?.src)
        urls.add(CONFIG.ENEMIES.CASHIER.ANIMATIONS.idle.src);
    }
    if (mapText.includes('M') && CONFIG.ENEMIES.FAT_COP.SPRITE_IMAGE) {
      urls.add(CONFIG.ENEMIES.FAT_COP.SPRITE_IMAGE);
    }
    if (mapText.includes('C') && CONFIG.OBSTACLES.CAR.SPRITE_IMAGE) {
      urls.add(CONFIG.OBSTACLES.CAR.SPRITE_IMAGE);
    }
    if (mapText.includes('O') && CONFIG.OBSTACLES.MANHOLE.SPRITE_IMAGE) {
      urls.add(CONFIG.OBSTACLES.MANHOLE.SPRITE_IMAGE);
    }
    if (mapText.includes('H') && CONFIG.OBSTACLES.TRENCH.SPRITE_IMAGE) {
      urls.add(CONFIG.OBSTACLES.TRENCH.SPRITE_IMAGE);
    }
    if (levelConfig.isRooftopLevel && CONFIG.OBSTACLES.ROOF.WALL_SPRITE) {
      urls.add(CONFIG.OBSTACLES.ROOF.WALL_SPRITE);
    }

    return Array.from(urls);
  }

  // Асинхронно предзагружает все файлы уровня и обновляет прогресс (0.0 -> 1.0)
  static preloadLevel(levelConfig, onProgress, onComplete) {
    const urls = this.collectLevelAssets(levelConfig);
    const total = urls.length;

    if (total === 0) {
      onProgress(1);
      onComplete();
      return;
    }

    let loadedCount = 0;
    let isFinished = false;

    const finishOnce = () => {
      if (isFinished) return;
      isFinished = true;
      onComplete();
    };

    const handleSingleDone = () => {
      loadedCount++;
      onProgress(loadedCount / total);
      if (loadedCount >= total) {
        finishOnce();
      }
    };

    for (const url of urls) {
      const img = new Image();
      img.onload = handleSingleDone;
      img.onerror = handleSingleDone; // Даже если файла нет — не зависаем, идём дальше
      img.src = url;
    }

    // Страховочный таймаут (4 сек): если сеть совсем зависла, всё равно запускаем уровень
    setTimeout(finishOnce, 4000);
  }

  // Отрисовка экрана загрузки с 16-битной полосой прогресса
  static drawLoadingScreen(ctx, levelName, progress) {
    const w = CONFIG.CANVAS_WIDTH;
    const h = CONFIG.CANVAS_HEIGHT;

    ctx.fillStyle = '#0D1117';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Название загружаемого уровня
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(levelName, w / 2, h / 2 - 65);

    // Надпись загрузки и проценты
    const percent = Math.min(100, Math.round(progress * 100));
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText(`ЗАГРУЗКА РЕСУРСОВ... ${percent}%`, w / 2, h / 2 - 15);

    // Рамка прогресс-бара
    const barW = 460;
    const barH = 30;
    const barX = Math.round(w / 2 - barW / 2);
    const barY = Math.round(h / 2 + 20);

    ctx.strokeStyle = '#FFD300';
    ctx.lineWidth = 3;
    ctx.strokeRect(barX, barY, barW, barH);

    // Заполнение прогресс-бара
    const innerW = Math.round((barW - 8) * progress);
    ctx.fillStyle = '#2ECC71';
    ctx.fillRect(barX + 4, barY + 4, innerW, barH - 8);

    ctx.restore();
  }
}
