import { CONFIG } from '../config.js';
import { RecordManager } from '../core/records.js';

export class StartScreen {
  constructor() {
    this.bgImage = new Image();
    this.isBgLoaded = false;

    this.bgImage.onload = () => {
      this.isBgLoaded = true;
    };

    this.bgImage.onerror = () => {
      this.isBgLoaded = false;
    };

    if (CONFIG.MENU.BACKGROUND_IMAGE) {
      this.bgImage.src = CONFIG.MENU.BACKGROUND_IMAGE;
    }
  }

  draw(ctx, levelInput, errorMessage, totalLevels = 6) {
    const w = CONFIG.CANVAS_WIDTH;
    const h = CONFIG.CANVAS_HEIGHT;

    if (this.isBgLoaded) {
      ctx.drawImage(this.bgImage, 0, 0, w, h);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(0, 0, w, h);
    } else {
      this.drawFallbackArt(ctx, w, h);
    }

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText('16-BIT SPEEDRUN EDITION', w / 2, 115);

    ctx.font = 'bold 50px "Courier New", monospace';
    ctx.fillStyle = '#111111';
    ctx.fillText(CONFIG.MENU.GAME_TITLE, w / 2 + 4, 174);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(CONFIG.MENU.GAME_TITLE, w / 2, 170);

    // Рамка выбора уровня
    const boxW = 500;
    const boxH = 220;
    const boxX = Math.round(w / 2 - boxW / 2);
    const boxY = 240;

    ctx.fillStyle = 'rgba(20, 24, 30, 0.9)';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.strokeStyle = '#FFD300';
    ctx.lineWidth = 3;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#E0E0E0';
    ctx.fillText(`ВВЕДИ НОМЕР УРОВНЯ (1–${totalLevels}):`, w / 2, boxY + 38);


    const fieldW = 140;
    const fieldH = 54;
    const fieldX = Math.round(w / 2 - fieldW / 2);
    const fieldY = boxY + 66;

    ctx.fillStyle = '#0D1117';
    ctx.fillRect(fieldX, fieldY, fieldW, fieldH);
    ctx.strokeStyle = errorMessage ? '#E63946' : '#2ECC71';
    ctx.lineWidth = 2;
    ctx.strokeRect(fieldX, fieldY, fieldW, fieldH);

    const displayValue = levelInput.length > 0 ? levelInput : '_';
    ctx.font = 'bold 34px "Courier New", monospace';
    ctx.fillStyle = '#FFD300';
    ctx.fillText(displayValue, w / 2, fieldY + fieldH / 2 + 2);

    // Показываем лучший спидран-рекорд выбранного уровня или ошибку
    const chosenNum = parseInt(levelInput, 10);
    const bestRecord = !isNaN(chosenNum) ? RecordManager.getBestRecord(chosenNum) : null;

    if (errorMessage) {
      ctx.font = 'bold 19px "Courier New", monospace';
      ctx.fillStyle = '#E63946';
      ctx.fillText(errorMessage, w / 2, boxY + 150);
    } else if (bestRecord) {
      ctx.font = 'bold 19px "Courier New", monospace';
      ctx.fillStyle = '#2ECC71';
      ctx.fillText(
        `ЛУЧШЕЕ ВРЕМЯ УР.${chosenNum}: ${bestRecord.time.toFixed(2)} сек (${bestRecord.score} очков)`,
        w / 2,
        boxY + 150
      );
    } else {
      ctx.font = '17px "Courier New", monospace';
      ctx.fillStyle = '#95A5A6';
      ctx.fillText('Рекорд уровня пока не установлен — стань первым!', w / 2, boxY + 150);
    }

    ctx.font = '15px "Courier New", monospace';
    ctx.fillStyle = '#7F8C8D';
    ctx.fillText('Цифры на клавиатуре и Backspace', w / 2, boxY + 188);

    ctx.font = 'bold 30px "Courier New", monospace';
    ctx.fillStyle = '#2ECC71';
    ctx.fillText('[ СТАРТ — НАЖМИ ENTER ]', w / 2, 515);

    ctx.font = '17px "Courier New", monospace';
    ctx.fillStyle = '#BDC3C7';
    ctx.fillText('[A/D] Бег/Разгон   [W] Прыжок   [S] Присед   [Пробел] Кулак   [E/Shift] Сумка', w / 2, h - 50);

    ctx.restore();
  }

  drawFallbackArt(ctx, w, h) {
    ctx.fillStyle = '#141B29';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#1F2A40';
    for (let x = 40; w > x; x += 210) {
      const buildingH = 260 + (x % 140);
      ctx.fillRect(x, h - 100 - buildingH, 170, buildingH);
    }

    ctx.fillStyle = '#2C3038';
    ctx.fillRect(0, h - 100, w, 100);

    ctx.fillStyle = '#FFD300';
    ctx.fillRect(0, h - 104, w, 4);
  }
}
