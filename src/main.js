import { CONFIG } from './config.js';
import { InputHandler } from './core/input.js';
import { Physics } from './core/physics.js';
import { Preloader } from './core/preloader.js';
import { sound } from './core/sound.js';
import { RecordManager } from './core/records.js';
import { Player } from './entities/player.js';
import { Background } from './world/background.js';
import { LevelLoader } from './world/levelLoader.js';
import { HUD } from './ui/hud.js';
import { StartScreen } from './ui/startScreen.js';
import { CreditsScreen } from './ui/creditsScreen.js';
import { LEVEL_1 } from '../levels/level1.js';
import { LEVEL_2 } from '../levels/level2.js';
import { LEVEL_3 } from '../levels/level3.js';
import { LEVEL_4 } from '../levels/level4.js';
import { LEVEL_5 } from '../levels/level5.js';
import { LEVEL_6 } from '../levels/level6.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;
ctx.imageSmoothingEnabled = false;

const input = new InputHandler();
const startScreen = new StartScreen();
const creditsScreen = new CreditsScreen();

const LEVELS = [LEVEL_1, LEVEL_2, LEVEL_3, LEVEL_4, LEVEL_5, LEVEL_6];
let currentLevelIndex = 0;

let gameState = 'MENU';
let levelInput = '1';
let menuErrorMessage = '';

let loadingProgress = 0;
let loadingLevelName = '';

let background;
let player;
let enemies;
let platforms;
let destructibles;
let pits;
let projectiles;
let finishPoint;
let pursuer;

let currentLevelName = '';
let levelTimeLimit = 45;
let timeLeft = 45;
let lastTickSecond = 0;
let score = 0;
let finalLevelTime = 0;

let isGameOver = false;
let isTimeOut = false;
let isCaughtByCop = false;
let isLevelComplete = false;
let currentLevelRecords = [];
let isNewBestRecord = false;

function loadLevel(levelIndex) {
  currentLevelIndex = levelIndex;
  const levelConfig = LEVELS[currentLevelIndex];

  // Включаем экран предзагрузки перед стартом уровня
  loadingLevelName = levelConfig.name;
  loadingProgress = 0;
  gameState = 'LOADING';

  Preloader.preloadLevel(
    levelConfig,
    (progress) => {
      loadingProgress = progress;
    },
    () => {
      // Все спрайты и фон загружены — запускаем уровень!
      const levelData = LevelLoader.parse(levelConfig);

      currentLevelName = levelData.name;
      levelTimeLimit = levelData.timeLimit;
      timeLeft = levelTimeLimit;
      lastTickSecond = Math.ceil(timeLeft);

      background = new Background(levelData.backgroundImage);
      player = new Player();
      player.x = levelData.playerStartX;
      player.hasSolidGround = !levelData.isRooftopLevel;

      if (levelData.playerStartY !== null) {
        player.y = levelData.playerStartY;
      }

      enemies = levelData.enemies;
      platforms = levelData.platforms;
      destructibles = levelData.destructibles;
      pits = levelData.pits;
      projectiles = [];
      finishPoint = levelData.finishPoint;
      pursuer = levelData.pursuer;

      score = 0;
      isGameOver = false;
      isTimeOut = false;
      isCaughtByCop = false;
      isLevelComplete = false;
      currentLevelRecords = [];
      isNewBestRecord = false;
      gameState = 'PLAYING';
    }
  );
}


window.addEventListener('keydown', (event) => {
  if (gameState === 'LOADING') return;
  if (gameState === 'MENU') {
    if (event.key >= '0' && '9' >= event.key) {
      if (2 > levelInput.length) {
        levelInput += event.key;
        menuErrorMessage = '';
      }
      return;
    }

    if (event.code === 'Backspace') {
      levelInput = levelInput.slice(0, -1);
      menuErrorMessage = '';
      return;
    }

    if (event.code === 'Enter') {
      const chosenNumber = parseInt(levelInput, 10);
      const targetIndex = chosenNumber - 1;

      if (!isNaN(chosenNumber) && chosenNumber >= 1 && LEVELS.length > targetIndex) {
        menuErrorMessage = '';
        loadLevel(targetIndex);
      } else {
        menuErrorMessage = `ТАКОГО УРОВНЯ НЕТ! (Доступно: 1–${LEVELS.length})`;
        sound.playHit();
      }
    }
    return;
  }

  if (gameState === 'CREDITS') {
    if (event.code === 'Enter' || event.code === 'Escape' || event.code === 'Space') {
      sound.stopMusic();
      gameState = 'MENU';
      menuErrorMessage = '';
    }
    return;
  }

  if (event.code === 'Escape') {
    sound.stopMusic();
    gameState = 'MENU';
    menuErrorMessage = '';
    return;
  }

  if (isGameOver && (event.code === 'KeyR' || event.code === 'Enter')) {
    loadLevel(currentLevelIndex);
    return;
  }

  if (isLevelComplete) {
    if (event.code === 'KeyR') {
      loadLevel(currentLevelIndex);
      return;
    }

    const hasNextLevel = LEVELS.length > currentLevelIndex + 1;
    if (hasNextLevel && (event.code === 'Enter' || event.code === 'Space')) {
      loadLevel(currentLevelIndex + 1);
    } else if (!hasNextLevel && event.code === 'Enter') {
      gameState = 'MENU';
    }
  }
});

let lastTime = 0;

function gameLoop(timestamp) {
  const deltaTime = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  const safeDeltaTime = Math.min(deltaTime, 0.1);

  ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  if (gameState === 'MENU') {
    startScreen.draw(ctx, levelInput, menuErrorMessage);
    requestAnimationFrame(gameLoop);
    return;
  }

  if (gameState === 'LOADING') {
    Preloader.drawLoadingScreen(ctx, loadingLevelName, loadingProgress);
    requestAnimationFrame(gameLoop);
    return;
  }

  if (gameState === 'CREDITS') {
    creditsScreen.update(safeDeltaTime);
    creditsScreen.draw(ctx, finalLevelTime, score);
    requestAnimationFrame(gameLoop);
    return;
  }

  if (!isGameOver && !isLevelComplete) {
    timeLeft -= safeDeltaTime;
    const currentWholeSecond = Math.ceil(timeLeft);

    if (5 >= currentWholeSecond && currentWholeSecond > 0 && lastTickSecond > currentWholeSecond) {
      sound.playTick();
    }
    lastTickSecond = currentWholeSecond;

    if (0 >= timeLeft) {
      timeLeft = 0;
      isTimeOut = true;
      isGameOver = true;
      sound.playGameOver();
    }

    if (!isGameOver) {
      const worldScrollSpeed = player.update(input, platforms, pits, safeDeltaTime);

      background.update(worldScrollSpeed, safeDeltaTime);

      for (const pit of pits) {
        pit.update(worldScrollSpeed, safeDeltaTime);
      }

      for (const plat of platforms) {
        plat.update(worldScrollSpeed, safeDeltaTime);
      }

      const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;
      const fellInStreetPit = player.hasSolidGround && (player.y + player.height > groundY + 70);
      const fellOffRoof = !player.hasSolidGround && (player.y > CONFIG.CANVAS_HEIGHT);

      if (fellInStreetPit || fellOffRoof) {
        player.health = 0;
        isGameOver = true;
        sound.playGameOver()
      }

      if (finishPoint && !isGameOver) {
        finishPoint.update(worldScrollSpeed, safeDeltaTime);

        if (Physics.checkCollision(player, finishPoint)) {
          const elapsedTime = Math.max(0.01, levelTimeLimit - timeLeft);

          const speedPoints = Math.round(timeLeft * CONFIG.FINISH.TIME_SCORE_MULTIPLIER);
          const healthPoints = player.health * CONFIG.FINISH.HEALTH_BONUS;
          score = CONFIG.FINISH.BONUS_SCORE + speedPoints + healthPoints;

          const result = RecordManager.saveRun(currentLevelIndex + 1, elapsedTime, score);
          currentLevelRecords = result.records;
          isNewBestRecord = result.isNewBest;

          const isLastLevel = (currentLevelIndex === LEVELS.length - 1);
          if (isLastLevel) {
            finalLevelTime = elapsedTime;
            creditsScreen.reset();
            gameState = 'CREDITS';
            sound.startCreditsMusic();
          } else {
            isLevelComplete = true;
            sound.playLevelComplete();
          }
        }
      }

      const attackBox = player.getAttackBox();

      if (pursuer && !isGameOver) {
        pursuer.update(worldScrollSpeed, safeDeltaTime);

        if (attackBox && !player.hasHitInCurrentSwing && Physics.checkCollision(attackBox, pursuer)) {
          player.hasHitInCurrentSwing = true;
          sound.playShieldBlock();
        }

        if (Physics.checkCollision(player, pursuer)) {
          player.health = 0;
          isCaughtByCop = true;
          isGameOver = true;
          sound.playGameOver();
        }
      }

      for (const door of destructibles) {
        if (door.isDestroyed || isGameOver) continue;

        if (attackBox && !player.hasHitInCurrentSwing && Physics.checkCollision(attackBox, door)) {
          player.hasHitInCurrentSwing = true;
          door.takeDamage(attackBox.damage);

          if (door.isDestroyed) {
            sound.playDoorBreak();
          } else {
            sound.playWoodHit();
          }
        }
      }

      for (const enemy of enemies) {
        if (enemy.isDead || isGameOver) continue;

        enemy.update(worldScrollSpeed, safeDeltaTime, player.x, projectiles);

        if (attackBox && !player.hasHitInCurrentSwing && Physics.checkCollision(attackBox, enemy)) {
          player.hasHitInCurrentSwing = true;
          enemy.takeDamage(attackBox.damage, player.facing);

          if (attackBox.type === 'bag') {
            if (enemy.anchorX !== undefined) {
              enemy.anchorX += player.facing * 45;
            } else {
              enemy.x += player.facing * 45;
            }
            sound.playBagHit();
          } else {
            sound.playPunchHit();
          }
          continue;
        }

        if (Physics.checkCollision(player, enemy)) {
          const wasDamaged = player.takeDamage(1);

          if (wasDamaged) {
            if (0 >= player.health) {
              isGameOver = true;
              sound.playGameOver();
            } else {
              sound.playHit();
            }
          }
        }
      }

      for (const proj of projectiles) {
        if (!proj.isActive || isGameOver) continue;

        proj.update(worldScrollSpeed, safeDeltaTime);

        if (Physics.checkCollision(player, proj)) {
          proj.isActive = false;
          const wasDamaged = player.takeDamage(1);

          if (wasDamaged) {
            if (0 >= player.health) {
              isGameOver = true;
              sound.playGameOver();
            } else {
              sound.playHit();
            }
          }
        }
      }
    }
  }


  // Отрисовка мира и всех объектов
  background.draw(ctx);

  for (const pit of pits) {
    pit.draw(ctx);
  }

  for (const plat of platforms) {
    plat.draw(ctx);
  }

  if (finishPoint) {
    finishPoint.draw(ctx);
  }

  for (const enemy of enemies) {
    enemy.draw(ctx);
  }

  for (const proj of projectiles) {
    proj.draw(ctx);
  }

  if (pursuer) {
    pursuer.draw(ctx);
  }

  player.draw(ctx);

  const elapsedTime = Math.max(0, levelTimeLimit - timeLeft);
  const hasNextLevel = LEVELS.length > currentLevelIndex + 1;

  HUD.draw(ctx, {
    health: player.health,
    maxHealth: player.maxHealth,
    score,
    levelName: currentLevelName,
    timeLeft,
    elapsedTime,
    isGameOver,
    isTimeOut,
    isCaughtByCop,
    isLevelComplete,
    hasNextLevel,
    levelRecords: currentLevelRecords,
    isNewBest: isNewBestRecord
  });

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
