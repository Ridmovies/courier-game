export class SpriteLoader {
  // Загружает картинку и (если нужно) вырезает розовый/маджентовый ореол по краям
  static loadCleanSprite(src, removeMagenta = true, onLoadCallback) {
    const rawImage = new Image();

    rawImage.onload = () => {
      // Если очистка отключена — сразу отдаём исходную картинку
      if (!removeMagenta) {
        onLoadCallback(rawImage);
        return;
      }

      // Создаём временный невидимый холст точно под размер исходного спрайта (например, 64x64)
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = rawImage.width;
      tempCanvas.height = rawImage.height;
      const tempCtx = tempCanvas.getContext('2d');

      // Рисуем исходную картинку на временный холст
      tempCtx.drawImage(rawImage, 0, 0);

      // Получаем массив всех пикселей картинки (каждый пиксель = 4 числа: R, G, B, Alpha)
      const imgData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
      const data = imgData.data;

      // Проходим по каждому пикселю (шаг 4, так как 4 канала на пиксель)
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];     // Красный (0..255)
        const g = data[i + 1]; // Зелёный (0..255)
        const b = data[i + 2]; // Синий (0..255)
        const a = data[i + 3]; // Прозрачность (0..255)

        // Пропускаем уже полностью прозрачные пиксели
        if (a === 0) continue;

        // Проверяем, является ли пиксель розовым / пурпурным (маджентой):
        // У розового оттенка много красного и синего, но заметно меньше зелёного
        const isMagenta = (r > 130 && b > 130 && g < r - 45 && g < b - 45);

        // Также проверяем полупрозрачную розовую кайму на границе антиалиасинга
        const isPinkFringe = (a < 255 && r > g + 35 && b > g + 35);

        if (isMagenta || isPinkFringe) {
          data[i + 3] = 0; // Делаем пиксель полностью прозрачным
        }
      }

      // Записываем очищенные пиксели обратно на временный холст
      tempCtx.putImageData(imgData, 0, 0);

      // Возвращаем готовый очищенный холст (его можно рисовать через ctx.drawImage так же, как картинку)
      onLoadCallback(tempCanvas);
    };

    rawImage.onerror = () => {
      console.error('Ошибка загрузки спрайта:', src);
    };

    rawImage.src = src;
  }
}
