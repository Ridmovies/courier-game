import { CONFIG } from '../config.js';
import { Gopnik } from '../entities/gopnik.js';
import { Cashier } from '../entities/cashier.js';
import { Car } from '../entities/car.js';
import { Pit } from '../entities/pit.js';
import { FinishPoint } from '../entities/finishPoint.js';

export class LevelLoader {
  static parse(levelConfig) {
    if (levelConfig.groundHeight !== undefined) {
      CONFIG.GROUND_HEIGHT = levelConfig.groundHeight;
    }

    const asciiMap = levelConfig.map;
    const tileSize = CONFIG.WORLD.TILE_SIZE;
    const enemies = [];
    const platforms = [];
    const pits = [];
    let playerStartX = CONFIG.PLAYER.START_X;
    let finishPoint = null;

    for (let row = 0; row < asciiMap.length; row++) {
      const line = asciiMap[row];

      for (let col = 0; col < line.length; col++) {
        const symbol = line[col];
        const worldX = col * tileSize;

        if (symbol === 'P') {
          playerStartX = worldX;
        } else if (symbol === 'E') {
          enemies.push(new Gopnik(worldX));
        } else if (symbol === 'S') {
          enemies.push(new Cashier(worldX));
        } else if (symbol === 'C') {
          platforms.push(new Car(worldX));
        } else if (symbol === 'O') {
          pits.push(new Pit(worldX, 'manhole'));
        } else if (symbol === 'H') {
          pits.push(new Pit(worldX, 'trench'));
        } else if (symbol === 'F') {
          finishPoint = new FinishPoint(worldX);
        }
      }
    }

    return {
      name: levelConfig.name,
      backgroundImage: levelConfig.backgroundImage,
      timeLimit: levelConfig.timeLimit || CONFIG.WORLD.DEFAULT_TIME_LIMIT,
      playerStartX,
      enemies,
      platforms,
      pits,
      finishPoint
    };
  }
}
