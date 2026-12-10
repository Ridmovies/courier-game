import { CONFIG } from '../config.js';

export class HUD {
  // Главный метод отрисовки интерфейса
  static draw(ctx, health, maxHealth, score, isGameOver) {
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

    // Чёрная тень для читаемости на любом фоне
    ctx.fillStyle = '#111111';
    ctx.fillText(scoreText, CONFIG.CANVAS_WIDTH - 22, 26);

    // Основной жёлто-белый текст
    ctx.fillStyle = '#FFD300';
    ctx.fillText(scoreText, CONFIG.CANVAS_WIDTH - 24, 24);
    ctx.restore();

    // 3. Если жизни закончились — показываем плашку GAME OVER
    if (isGameOver) {
      this.drawGameOver(ctx, score);
    }
  }

  // Отрисовка одного 16-битного пиксельного сердечка по матрице 7x6
  static drawPixelHeart(ctx, x, y, isFull) {
    const pixelSize = 5; // Размер одного «пикселя» сердечка
    const pattern = [
      '0110110',
      '1111111',
      '1111111',
      '0111110',
      '0011100',
      '0001000'
    ];

    // Тёмная обводка-тень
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

    // Заливка сердечка (ярко-красная если целое, тёмно-серая если потеряно)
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

    // Белый блик на полном сердечке
    if (isFull) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + pixelSize, y + pixelSize, pixelSize, pixelSize);
    }
  }

  // Экран окончания игры
  static drawGameOver(ctx, score) {
    ctx.save();
    // Полупрозрачное затемнение экрана
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Заголовок GAME OVER
    ctx.font = 'bold 64px "Courier New", monospace';
    ctx.fillStyle = '#E63946';
    ctx.fillText('GAME OVER', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 - 40);

    // Итоговые очки
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`ИТОГОВЫЙ СЧЁТ: ${score}`, CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 25);

    // Подсказка для перезапуска
    ctx.font = '22px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText('Нажми [R] или [Enter], чтобы начать заново', CONFIG.CANVAS_WIDTH / 2, CONFIG.CANVAS_HEIGHT / 2 + 80);
    ctx.restore();
  }
}
