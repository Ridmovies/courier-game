import { CONFIG } from '../config.js';

export class HUD {
  // Главный метод отрисовки интерфейса
  static draw(ctx, health, maxHealth, score, isGameOver, isLevelComplete = false) {
    // 1. Рисуем 3 сердечка сверху слева
    const startX = 24;
    const startY = 24;
    const spacing = 46;

    for (let i = 0; i < maxHealth; i++) {
      const isFull = i < health;
      this.drawPixelHeart(ctx, startX + i * spacing, startY, isFull);
    }

    // 2. Рисуем счётчик SCORE сверху справа
    ctx.save();
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';

    const scoreText = `SCORE: ${String(score).padStart(4, '0')}`;

    ctx.fillStyle = '#111111';
    ctx.fillText(scoreText, CONFIG.CANVAS_WIDTH - 22, 26);

    ctx.fillStyle = '#FFD300';
    ctx.fillText(scoreText, CONFIG.CANVAS_WIDTH - 24, 24);
    ctx.restore();

    // 3. Показываем экран поражения или победы
    if (isGameOver) {
      this.drawEndScreen(
        ctx,
        'GAME OVER',
        '#E63946',
        `ИТОГОВЫЙ СЧЁТ: ${score}`,
        'Нажми [R] или [Enter], чтобы попробовать снова'
      );
    } else if (isLevelComplete) {
      this.drawEndScreen(
        ctx,
        'ЗАКАЗ ДОСТАВЛЕН!',
        '#2ECC71',
        `УРОВЕНЬ ПРОЙДЕН! СЧЁТ: ${score}`,
        'Нажми [R] или [Enter], чтобы сыграть ещё раз'
      );
    }
  }

  // Отрисовка одного 16-битного пиксельного сердечка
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
    for (let row = 0; row < pattern.length; row++) {
      for (let col = 0; col < pattern[row].length; col++) {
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
    for (let row = 0; row < pattern.length; row++) {
      for (let col = 0; col < pattern[row].length; col++) {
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

  // Универсальный экран завершения (для победы и поражения)
  static drawEndScreen(ctx, title, titleColor, subtitle, hint) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 58px "Courier New", monospace';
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
