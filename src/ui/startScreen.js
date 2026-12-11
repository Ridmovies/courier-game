import { CONFIG } from '../config.js';

export class StartScreen {
  constructor() {
    this.bgImage = new Image();
    this.isBgLoaded = false;

    this.bgImage.onload = () => {
      this.isBgLoaded = true;
    };

    // Если картинки пока нет — тихо используем встроенную 16-битную заставку
    this.bgImage.onerror = () => {
      this.isBgLoaded = false;
    };

    if (CONFIG.MENU.BACKGROUND_IMAGE) {
      this.bgImage.src = CONFIG.MENU.BACKGROUND_IMAGE;
    }
  }

  // Отрисовка стартового экрана
  // levelInput — строка с введённым номером уровня (например, "1", "2", "3")
  // errorMessage — текст ошибки, если такого уровня не существует
  draw(ctx, levelInput, errorMessage) {
    const w = CONFIG.CANVAS_WIDTH;
    const h = CONFIG.CANVAS_HEIGHT;

    // 1. Фон заставки (твоя PNG-картинка или стильный пиксельный городской силуэт)
    if (this.isBgLoaded) {
      ctx.drawImage(this.bgImage, 0, 0, w, h);
      // Лёгкое затемнение поверх картинки для читаемости надписей
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(0, 0, w, h);
    } else {
      this.drawFallbackArt(ctx, w, h);
    }

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 2. Подзаголовок жанра
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText(CONFIG.MENU.SUBTITLE, w / 2, 130);

    // 3. Главное название игры (с объёмной чёрной тенью)
    ctx.font = 'bold 52px "Courier New", monospace';
    ctx.fillStyle = '#111111';
    ctx.fillText(CONFIG.MENU.GAME_TITLE, w / 2 + 4, 194);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(CONFIG.MENU.GAME_TITLE, w / 2, 190);

    // 4. Рамка выбора уровня по центру экрана
    const boxW = 460;
    const boxH = 190;
    const boxX = Math.round(w / 2 - boxW / 2);
    const boxY = 265;

    ctx.fillStyle = 'rgba(20, 24, 30, 0.88)';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = '#FFD300';
    ctx.lineWidth = 3;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Подпись над полем ввода
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#E0E0E0';
    ctx.fillText('ВВЕДИ НОМЕР УРОВНЯ (1, 2, 3...):', w / 2, boxY + 42);

    // Поле с введённым числом
    const fieldW = 140;
    const fieldH = 54;
    const fieldX = Math.round(w / 2 - fieldW / 2);
    const fieldY = boxY + 72;

    ctx.fillStyle = '#0D1117';
    ctx.fillRect(fieldX, fieldY, fieldW, fieldH);
    ctx.strokeStyle = errorMessage ? '#E63946' : '#2ECC71';
    ctx.lineWidth = 2;
    ctx.strokeRect(fieldX, fieldY, fieldW, fieldH);

    // Отображаем введённые цифры (или мигающий курсор "_", если поле пустое)
    const displayValue = levelInput.length > 0 ? levelInput : '_';
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText(displayValue, w / 2, fieldY + fieldH / 2 + 2);

    // Сообщение об ошибке, если такого уровня не существует
    if (errorMessage) {
      ctx.font = 'bold 20px "Courier New", monospace';
      ctx.fillStyle = '#E63946';
      ctx.fillText(errorMessage, w / 2, boxY + 158);
    } else {
      ctx.font = '16px "Courier New", monospace';
      ctx.fillStyle = '#95A5A6';
      ctx.fillText('Используй цифры на клавиатуре и Backspace', w / 2, boxY + 158);
    }

    // 5. Кнопка / приглашение к старту
    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.fillStyle = '#2ECC71';
    ctx.fillText('[ СТАРТ — НАЖМИ ENTER ]', w / 2, 520);

    // 6. Краткая памятка управления внизу экрана
    ctx.font = '18px "Courier New", monospace';
    ctx.fillStyle = '#BDC3C7';
    ctx.fillText('Управление: [A/D] Бег   [W/Вверх] Прыжок   [S/Вниз] Присед   [Пробел] Удар', w / 2, h - 55);

    ctx.restore();
  }

  // Встроенный пиксельный фон-заглушка (пока не добавлена картинка menu_bg.png)
  drawFallbackArt(ctx, w, h) {
    // Тёмно-синее вечернее небо
    ctx.fillStyle = '#141B29';
    ctx.fillRect(0, 0, w, h);

    // Силуэты многоэтажек на фоне
    ctx.fillStyle = '#1F2A40';
    for (let x = 40; x < w; x += 210) {
      const buildingH = 260 + (x % 140);
      ctx.fillRect(x, h - 100 - buildingH, 170, buildingH);
    }

    // Асфальт снизу
    ctx.fillStyle = '#2C3038';
    ctx.fillRect(0, h - 100, w, 100);

    // Жёлтая полоса-акцент термосумки
    ctx.fillStyle = '#FFD300';
    ctx.fillRect(0, h - 104, w, 4);
  }
}
