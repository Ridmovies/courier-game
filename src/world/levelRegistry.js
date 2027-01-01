export class LevelRegistry {
  // Автоматически ищет и загружает levels/level1.js, level2.js, level3.js... по порядку
  static async loadAllLevels() {
    const levels = [];
    let index = 1;

    while (true) {
      try {
        // Динамически импортируем очередной файл уровня
        const module = await import(`../../levels/level${index}.js`);

        // Берём export default или первый найденный экспорт (LEVEL_1, LEVEL_2 и т.д.)
        const levelData = module.default || Object.values(module)[0];

        if (levelData && levelData.map) {
          levels.push(levelData);
          index++;
        } else {
          break;
        }
      } catch (error) {
        // Как только дошли до несуществующего файла (например, level7.js) — останавливаем поиск
        break;
      }
    }

    return levels;
  }
}
