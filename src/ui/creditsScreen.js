import { CONFIG } from '../config.js';

export class CreditsScreen {
  constructor() {
    this.scrollY = CONFIG.CANVAS_HEIGHT;
    this.scrollSpeed = 48; // Скорость прокрутки титров (пикселей в секунду)

    // Список строк титров (можешь вписать сюда свои имена и имена друзей/аниматора!)
    this.lines = [
      { text: 'ВСЕ ЗАКАЗЫ УСПЕШНО ДОСТАВЛЕНЫ!', color: '#FFD300', size: 34 },
      { text: 'Город может спать спокойно — ни одна пицца не остыла.', color: '#FFFFFF', size: 20 },
      { text: '', color: '#FFFFFF', size: 20 },
      { text: '--- НАД ИГРОЙ РАБОТАЛИ ---', color: '#2ECC71', size: 26 },
      { text: '', color: '#FFFFFF', size: 16 },
      { text: 'ИДЕЯ И РЕАЛИЗАЦИЯ ПРОЕКТА', color: '#FFD300', size: 22 },
      { text: 'Евгений (GitHub: @Ridmovies)', color: '#FFFFFF', size: 22 },
      { text: '', color: '#FFFFFF', size: 18 },
      { text: '2D ANIMATION & 2D ART', color: '#FFD300', size: 22 },
      { text: 'Сергей (GitHub: @SergPhart)', color: '#FFFFFF', size: 22 },
      { text: '', color: '#FFFFFF', size: 18 },
      { text: 'КОДИНГ, 16-БИТНЫЙ ЗВУК И МУЗЫКА', color: '#FFD300', size: 22 },
      { text: 'Google Gemini (Web Audio API & JS)', color: '#FFFFFF', size: 22 },
      { text: '', color: '#FFFFFF', size: 24 },
      { text: '--- В РОЛЯХ ---', color: '#2ECC71', size: 26 },
      { text: 'Бесстрашный Курьер с жёлтой термосумкой', color: '#E0E0E0', size: 20 },
      { text: 'Районные Гопники', color: '#E0E0E0', size: 20 },
      { text: 'Продавщица с консервными банками', color: '#E0E0E0', size: 20 },
      { text: 'Бродячие Псы', color: '#E0E0E0', size: 20 },
      { text: 'Толстый Патрульный', color: '#E0E0E0', size: 20 },
      { text: '', color: '#FFFFFF', size: 30 },
      { text: 'СПАСИБО ЗА ИГРУ!', color: '#FFD300', size: 36 }
    ];

  }

  reset() {
    this.scrollY = CONFIG.CANVAS_HEIGHT - 60;
  }

  update(deltaTime) {
    this.scrollY -= this.scrollSpeed * deltaTime;

    // Если все титры уехали за верхний край экрана — запускаем их снизу заново
    const totalHeight = this.lines.length * 46;
    if (-totalHeight > this.scrollY) {
      this.scrollY = CONFIG.CANVAS_HEIGHT;
    }
  }

  draw(ctx, finalTime, finalScore) {
    const w = CONFIG.CANVAS_WIDTH;
    const h = CONFIG.CANVAS_HEIGHT;

    // 1. Тёмно-синий 16-битный фон титров
    ctx.fillStyle = '#0D1117';
    ctx.fillRect(0, 0, w, h);

    // 2. Мерцающие пиксельные звёзды на фоне
    ctx.fillStyle = '#FFD300';
    for (let i = 0; 28 > i; i++) {
      const starX = (i * 197) % w;
      const starY = (i * 113) % h;
      ctx.fillRect(starX, starY, 3, 3);
    }

    // 3. Рисуем плывущие снизу вверх строки титров
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; this.lines.length > i; i++) {
      const line = this.lines[i];
      if (!line.text) continue;

      const lineY = Math.round(this.scrollY + i * 46);
      if (lineY > -40 && h + 40 > lineY) {
        ctx.font = `bold ${line.size}px "Courier New", monospace`;
        ctx.fillStyle = line.color;
        ctx.fillText(line.text, w / 2, lineY);
      }
    }

    // 4. Верхняя закреплённая плашка с финальным результатом 6-го уровня
    ctx.fillStyle = 'rgba(13, 17, 23, 0.92)';
    ctx.fillRect(0, 0, w, 78);
    ctx.fillStyle = '#FFD300';
    ctx.fillRect(0, 76, w, 2);

    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#2ECC71';
    ctx.fillText(
      `ФИНАЛ ПРОЙДЕН! ВРЕМЯ: ${finalTime.toFixed(2)} СЕК   |   ОЧКИ: ${finalScore}`,
      w / 2,
      38
    );

    // 5. Нижняя закреплённая подсказка выхода в меню
    ctx.fillStyle = 'rgba(13, 17, 23, 0.92)';
    ctx.fillRect(0, h - 56, w, 56);
    ctx.fillStyle = '#FFD300';
    ctx.fillRect(0, h - 56, w, 2);

    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText('Нажми [Enter] или [Esc], чтобы вернуться в главное меню', w / 2, h - 28);

    ctx.restore();
  }
}
