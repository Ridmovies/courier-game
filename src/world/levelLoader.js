import { CONFIG } from '../config.js';
import { Gopnik } from '../entities/gopnik.js';
import { Car } from '../entities/car.js';
import { FinishPoint } from '../entities/finishPoint.js';

export class LevelLoader {
  static parse(asciiMap) {
    const tileSize = CONFIG.WORLD.TILE_SIZE;
    const enemies = [];
    const platforms = [];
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
        } else if (symbol === 'C') {
          platforms.push(new Car(worldX));
        } else if (symbol === 'F') {
          finishPoint = new FinishPoint(worldX);
        }
      }
    }

    return {
      playerStartX,
      enemies,
      platforms,
      finishPoint
    };
  }
}
