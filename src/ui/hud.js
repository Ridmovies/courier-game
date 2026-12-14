import { CONFIG } from '../config.js';

export class HUD {
  static draw(ctx, health, maxHealth, score, levelName, timeLeft, isGameOver, isTimeOut = false, isCaughtByCop = false, isLevelComplete = false, hasNextLevel = false) {
    // 1. Рисуем 3 сердечка сверху слева
    const startX = 24;
    const startY = 24;
    const spacing = 46;

    for (let i = 0; maxHealth > i; i++) {
      const isFull = health > i;
      this.drawPixelHeart(ctx, startX + i * spacing, startY, isFull);
    }

    // 2. Рисуем название уровня и обратный отсчёт таймера сверху по центру
    ctx.save();
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#111111';
    ctx.fillText(levelName, CONFIG.CANVAS_WIDTH / 2 + 2, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(levelName, CONFIG.CANVAS_WIDTH / 2, 20);

    // Отображение таймера доставки
    const displaySeconds = Math.max(0, Math.ceil(timeLeft));
    const isUrgent = (10 >= displaySeconds) && (displaySeconds > 0);
    const blinkRed = isUrgent && (Math.floor(timeLeft * 6) % 2 === 0);

    const timeText = `TIME: ${String(displaySeconds).padStart(2, '0')}`;
    ctx.font = 'bold 28px "Courier New", monospace';

    ctx.fillStyle = '#111111';
    ctx.fillText(timeText, CONFIG.CANVAS_WIDTH / 2 + 2, 50);
    ctx.fillStyle = isUrgent ? (blinkRed ? '#E63946' : '#FFD300') : '#2ECC71';
    ctx.fillText(timeText, CONFIG.CANVAS_WIDTH / 2, 48);

    // 3. Рисуем счётчик SCORE сверху справа
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.textAlign = 'right';

    const scoreText = `SCORE: ${String(score).padStart(4, '0')}`;

    ctx.fillStyle = '#111111';
    ctx.fillText(scoreText, CONFIG.CANVAS_WIDTH - 22, 26);

    ctx.fillStyle = '#FFD300';
    ctx.fillText(scoreText, CONFIG.CANVAS_WIDTH - 24, 24);
    ctx.restore();

    // 4. Экраны завершения (опоздание, поражение или победа)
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
      if (hasNextLevel) {
        this.drawEndScreen(
          ctx,
          'ЗАКАЗ ДОСТАВЛЕН!',
          '#2ECC71',
          `ТЕКУЩИЙ СЧЁТ: ${score}`,
          'Нажми [Enter] или [Space] для перехода на следующий уровень'
        );
      } else {
        this.drawEndScreen(
          ctx,
          'ВСЕ ЗАКАЗЫ ВЫПОЛНЕНЫ!',
          '#FFD300',
          `ПОБЕДА! ИТОГОВЫЙ СЧЁТ: ${score}`,
          'Нажми [R], чтобы вернуться в меню'
        );
      }
    }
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
