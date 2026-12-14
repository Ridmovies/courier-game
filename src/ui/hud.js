import { CONFIG } from '../config.js';

export class HUD {
  static draw(ctx, state) {
    const {
      health,
      maxHealth,
      score,
      levelName,
      timeLeft,
      elapsedTime,
      isGameOver,
      isTimeOut,
      isCaughtByCop,
      isLevelComplete,
      hasNextLevel,
      levelRecords,
      isNewBest
    } = state;

    // 1. Рисуем 3 сердечка сверху слева
    const startX = 24;
    const startY = 24;
    const spacing = 46;

    for (let i = 0; maxHealth > i; i++) {
      const isFull = health > i;
      this.drawPixelHeart(ctx, startX + i * spacing, startY, isFull);
    }

    // 2. Название уровня и точный спидран-таймер (с сотыми секунды!) сверху по центру
    ctx.save();
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#111111';
    ctx.fillText(levelName, CONFIG.CANVAS_WIDTH / 2 + 2, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(levelName, CONFIG.CANVAS_WIDTH / 2, 18);

    const safeTime = Math.max(0, timeLeft);
    const isUrgent = (10 >= safeTime) && (safeTime > 0);
    const blinkRed = isUrgent && (Math.floor(safeTime * 6) % 2 === 0);

    // Формат с сотыми секунды: 44.85
    const timeText = `TIME: ${safeTime.toFixed(2).padStart(5, '0')}`;
    ctx.font = 'bold 30px "Courier New", monospace';

    ctx.fillStyle = '#111111';
    ctx.fillText(timeText, CONFIG.CANVAS_WIDTH / 2 + 2, 48);
    ctx.fillStyle = isUrgent ? (blinkRed ? '#E63946' : '#FFD300') : '#2ECC71';
    ctx.fillText(timeText, CONFIG.CANVAS_WIDTH / 2, 46);

    // 3. Счётчик SCORE сверху справа
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.textAlign = 'right';

    const scoreText = `SCORE: ${String(score).padStart(5, '0')}`;

    ctx.fillStyle = '#111111';
    ctx.fillText(scoreText, CONFIG.CANVAS_WIDTH - 22, 26);

    ctx.fillStyle = '#FFD300';
    ctx.fillText(scoreText, CONFIG.CANVAS_WIDTH - 24, 24);
    ctx.restore();

    // 4. Экраны завершения
    if (isGameOver) {
      if (isTimeOut) {
        this.drawEndScreen(
          ctx,
          'ВРЕМЯ ВЫШЛО!',
          '#E63946',
          'Вы не успели доставить посылку вовремя',
          'Нажми [R] или [Enter], чтобы попробовать снова'
        );
      } else if (isCaughtByCop) {
        this.drawEndScreen(
          ctx,
          'ВАС ЗАДЕРЖАЛ ПАТРУЛЬ!',
          '#2979FF',
          'Полицейский догнал курьера!',
          'Нажми [R] или [Enter], чтобы убежать снова'
        );
      } else {
        this.drawEndScreen(
          ctx,
          'GAME OVER',
          '#E63946',
          `ИТОГОВЫЙ СЧЁТ: ${score}`,
          'Нажми [R] или [Enter], чтобы начать уровень заново'
        );
      }
    } else if (isLevelComplete) {
      this.drawSpeedrunWinScreen(ctx, elapsedTime, score, levelRecords, isNewBest, hasNextLevel);
    }
  }

  // Победный спидран-экран с таблицей рекордов Топ-3
  static drawSpeedrunWinScreen(ctx, elapsedTime, score, records, isNewBest, hasNextLevel) {
    const w = CONFIG.CANVAS_WIDTH;
    const h = CONFIG.CANVAS_HEIGHT;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.80)';
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Заголовок победы
    ctx.font = 'bold 50px "Courier New", monospace';
    ctx.fillStyle = '#2ECC71';
    ctx.fillText('ЗАКАЗ ДОСТАВЛЕН!', w / 2, 120);

    // Плашка нового рекорда
    if (isNewBest) {
      ctx.font = 'bold 26px "Courier New", monospace';
      ctx.fillStyle = '#FFD300';
      ctx.fillText('★ НОВЫЙ РЕКОРД УРОВНЯ! ★', w / 2, 175);
    }

    // Результат текущего забега
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(
      `ВАШЕ ВРЕМЯ: ${elapsedTime.toFixed(2)} сек   |   ОЧКИ: ${score}`,
      w / 2,
      230
    );

    // Рамка таблицы рекордов Топ-3
    const tableW = 540;
    const tableH = 220;
    const tableX = Math.round(w / 2 - tableW / 2);
    const tableY = 275;

    ctx.fillStyle = 'rgba(25, 30, 38, 0.95)';
    ctx.fillRect(tableX, tableY, tableW, tableH);
    ctx.strokeStyle = '#FFD300';
    ctx.lineWidth = 2;
    ctx.strokeRect(tableX, tableY, tableW, tableH);

    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText('ТАБЛИЦА РЕКОРДОВ УРОВНЯ (ТОП-3)', w / 2, tableY + 32);

    // Строки таблицы лидеров
    for (let i = 0; 3 > i; i++) {
      const rowY = tableY + 80 + i * 44;
      const rec = records[i];

      ctx.font = i === 0 ? 'bold 22px "Courier New", monospace' : '20px "Courier New", monospace';
      ctx.fillStyle = i === 0 ? '#2ECC71' : '#E0E0E0';

      if (rec) {
        const placeLabel = `#${i + 1}`;
        const timeStr = `${rec.time.toFixed(2)} сек`;
        const scoreStr = `${rec.score} очков`;
        ctx.fillText(`${placeLabel}   —   ${timeStr}   (${scoreStr})`, w / 2, rowY);
      } else {
        ctx.fillStyle = '#6C757D';
        ctx.fillText(`#${i + 1}   —   ---`, w / 2, rowY);
      }
    }

    // Подсказка внизу
    const hint = hasNextLevel
      ? 'Нажми [Enter] для след. уровня   |   [R] Побить рекорд   |   [Esc] Меню'
      : 'Все уровни пройдены! [R] Побить рекорд   |   [Enter] В главное меню';

    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText(hint, w / 2, h - 85);

    ctx.restore();
  }

  static drawPixelHeart(ctx, x, y, isFull) {
    const pixelSize = 5;
    const pattern = [
      '0110110',
      '1111111',
      '1111111',
      '0111110',
      '0011100',
      '0001000'
    ];

    ctx.fillStyle = '#1A1A1A';
    for (let row = 0; pattern.length > row; row++) {
      for (let col = 0; pattern[row].length > col; col++) {
        if (pattern[row][col] === '1') {
          ctx.fillRect(
            x + col * pixelSize - 2,
            y + row * pixelSize - 2,
            pixelSize + 4,
            pixelSize + 4
          );
        }
      }
    }

    ctx.fillStyle = isFull ? '#E63946' : '#4A4E54';
    for (let row = 0; pattern.length > row; row++) {
      for (let col = 0; pattern[row].length > col; col++) {
        if (pattern[row][col] === '1') {
          ctx.fillRect(
            x + col * pixelSize,
            y + row * pixelSize,
            pixelSize,
            pixelSize
          );
        }
      }
    }

    if (isFull) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + pixelSize, y + pixelSize, pixelSize, pixelSize);
    }
  }

  static drawEndScreen(ctx, title, titleColor, subtitle, hint) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 54px "Courier New", monospace';
    ctx.fillStyle = titleColor;
    ctx.fillText(title, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 45);

    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(subtitle, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 20);

    ctx.font = '22px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText(hint, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 80);
    ctx.restore();
  }
}
