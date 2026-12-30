import { CONFIG } from '../config.js';
import { Gopnik } from '../entities/gopnik.js';
import { Cashier } from '../entities/cashier.js';
import { Car } from '../entities/car.js';
import { Pit } from '../entities/pit.js';
import { RoofBlock } from '../entities/roofBlock.js';
import { FinishPoint } from '../entities/finishPoint.js';
import { DestructibleDoor } from '../entities/destructibleDoor.js';
import { FatCop } from '../entities/fatCop.js';
import { Dog } from '../entities/dog.js';
import { Crate } from '../entities/crate.js';





export class LevelLoader {
  static parse(levelConfig) {
    const isRooftop = Boolean(levelConfig.isRooftopLevel);

    if (!isRooftop && levelConfig.groundHeight !== undefined) {
      CONFIG.GROUND_HEIGHT = levelConfig.groundHeight;
    }

    const asciiMap = levelConfig.map;
    const tileSize = CONFIG.WORLD.TILE_SIZE;
    const enemies = [];
    const platforms = [];
    const destructibles = []; // Сюда собираем разрушаемые двери и баррикады
    const pits = [];
    let playerStartX = CONFIG.PLAYER.START_X;
    let playerStartY = null;
    let finishPoint = null;
    let pursuer = null; // Неуязвимый преследователь (Толстый полицейский)
    

    // 1. Сначала строим все крыши (если включён режим крыш)
    if (isRooftop) {
      for (let row = 0; asciiMap.length > row; row++) {
        const line = asciiMap[row];
        let col = 0;

        while (line.length > col) {
          if (line[col] === '#') {
            // Находим, сколько символов '#' подряд идёт в этой крыше
            let runLength = 0;
            while (line.length > col + runLength && line[col + runLength] === '#') {
              runLength++;
            }

            const roofX = col * tileSize;
            const roofTopY = row * tileSize;
            const roofWidth = runLength * tileSize;

            platforms.push(new RoofBlock(roofX, roofTopY, roofWidth));
            col += runLength;
          } else {
            col++;
          }
        }
      }
    }

    // 2. Расставляем игрока, врагов, машины, люки и финиш
    for (let row = 0; asciiMap.length > row; row++) {
      const line = asciiMap[row];

      for (let col = 0; line.length > col; col++) {
        const symbol = line[col];
        const worldX = col * tileSize;
        // В режиме крыш нижняя точка объекта опирается на верх следующей строки (row + 1)
        const cellBottomY = (row + 1) * tileSize;

        if (symbol === 'P') {
          playerStartX = worldX;
          if (isRooftop) {
            playerStartY = cellBottomY - CONFIG.PLAYER.HEIGHT;
          }
        } else if (symbol === 'E') {
          const gopnik = new Gopnik(worldX);
          if (isRooftop) gopnik.y = cellBottomY - gopnik.height;
          enemies.push(gopnik);
        } else if (symbol === 'S') {
          const cashier = new Cashier(worldX);
          if (isRooftop) cashier.y = cellBottomY - cashier.height;
          enemies.push(cashier);
        } else if (symbol === 'B') {
          enemies.push(new Dog(worldX));
        } else if (symbol === 'C') {
          platforms.push(...Car.createCompoundCar(worldX));
        } else if (symbol === 'D') {
          const door = new DestructibleDoor(worldX);
          platforms.push(door);
          destructibles.push(door);
        } else if (symbol === 'X' || symbol === 'Y' || symbol === 'Z') {
          const count = symbol === 'X' ? 1 : (symbol === 'Y' ? 2 : 3);
          const stack = Crate.createStack(worldX, count);
          platforms.push(...stack);
          destructibles.push(...stack);
        } else if (symbol === 'O') {
          pits.push(new Pit(worldX, 'manhole'));
        } else if (symbol === 'H') {
          pits.push(new Pit(worldX, 'trench'));
        } else if (symbol === 'M') {
          pursuer = new FatCop(worldX);
        } else if (symbol === 'F') {
          finishPoint = new FinishPoint(worldX);
          if (isRooftop) {
            finishPoint.y = cellBottomY - finishPoint.height;
          }
        }
      }
    }

    return {
      name: levelConfig.name,
      backgroundImage: levelConfig.backgroundImage,
      timeLimit: levelConfig.timeLimit || CONFIG.WORLD.DEFAULT_TIME_LIMIT,
      isRooftopLevel: isRooftop,
      playerStartX,
      playerStartY,
      enemies,
      platforms,
      destructibles,
      pits,
      finishPoint,
      pursuer
    };
  }
}
