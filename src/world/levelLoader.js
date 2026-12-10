import { CONFIG } from '../config.js';
import { Gopnik } from '../entities/gopnik.js';

export class LevelLoader {
  // Читает ASCII-карту и возвращает объект со стартовой точкой игрока и массивом всех врагов
  static parse(asciiMap) {
    const tileSize = CONFIG.WORLD.TILE_SIZE;
    const enemies = [];
    let playerStartX = CONFIG.PLAYER.START_X;

    // Проходим по каждой строке карты (сверху вниз)
    for (let row = 0; row < asciiMap.length; row++) {
      const line = asciiMap[row];

      // Проходим по каждому символу в строке (слева направо)
      for (let col = 0; col < line.length; col++) {
        const symbol = line[col];

        // Вычисляем координату X в пикселях от начала уровня
        const worldX = col * tileSize;

        if (symbol === 'P') {
          // Запоминаем стартовую позицию курьера
          playerStartX = worldX;
        } else if (symbol === 'E') {
          // Создаём нового Гопника на этой координате и добавляем в общий список врагов
          const enemy = new Gopnik(worldX);
          enemies.push(enemy);
        }
      }
    }

    return {
      playerStartX,
      enemies
    };
  }
}
