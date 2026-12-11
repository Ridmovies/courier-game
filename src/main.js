import { CONFIG } from './config.js';
import { InputHandler } from './core/input.js';
import { Physics } from './core/physics.js';
import { sound } from './core/sound.js';
import { Player } from './entities/player.js';
import { Background } from './world/background.js';
import { LevelLoader } from './world/levelLoader.js';
import { HUD } from './ui/hud.js';
import { LEVEL_1 } from '../levels/level1.js';
import { LEVEL_2 } from '../levels/level2.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;
ctx.imageSmoothingEnabled = false;

const input = new InputHandler();

const LEVELS = [LEVEL_1, LEVEL_2];
let currentLevelIndex = 0;

let background;
let player;
let enemies;
let platforms;
let pits;
let finishPoint;
let currentLevelName = '';
let score = 0;
let isGameOver = false;
let isLevelComplete = false;

function loadLevel(levelIndex, resetScore = false) {
  currentLevelIndex = levelIndex;
  const levelConfig = LEVELS[currentLevelIndex];
  const levelData = LevelLoader.parse(levelConfig);

  currentLevelName = levelData.name;
  background = new Background(levelData.backgroundImage);
  player = new Player();
  player.x = levelData.playerStartX;
  enemies = levelData.enemies;
  platforms = levelData.platforms;
  pits = levelData.pits;
  finishPoint = levelData.finishPoint;

  if (resetScore) {
    score = 0;
  }

  isGameOver = false;
  isLevelComplete = false;
}

window.addEventListener('keydown', (event) => {
  if (isGameOver && (event.code === 'KeyR' || event.code === 'Enter')) {
    loadLevel(currentLevelIndex, true);
    return;
  }

  if (isLevelComplete) {
    const hasNextLevel = currentLevelIndex + 1 < LEVELS.length;

    if (hasNextLevel && (event.code === 'Enter' || event.code === 'Space')) {
      loadLevel(currentLevelIndex + 1, false);
    } else if (!hasNextLevel && (event.code === 'KeyR' || event.code === 'Enter')) {
      loadLevel(0, true);
    }
  }
});

loadLevel(0, true);

let lastTime = 0;

function gameLoop(timestamp) {
  const deltaTime = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  const safeDeltaTime = Math.min(deltaTime, 0.1);

  ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  if (!isGameOver && !isLevelComplete) {
    const worldScrollSpeed = player.update(input, platforms, pits, safeDeltaTime);

    background.update(worldScrollSpeed, safeDeltaTime);

    for (const pit of pits) {
      pit.update(worldScrollSpeed, safeDeltaTime);
    }

    for (const plat of platforms) {
      plat.update(worldScrollSpeed, safeDeltaTime);
    }

    // Проверяем: не провалился ли курьер в открытый люк или яму
    const groundY = CONFIG.CANVAS_HEIGHT - CONFIG.GROUND_HEIGHT;
    if (player.y + player.height > groundY + 70) {
      player.health = 0;
      isGameOver = true;
      sound.playFall();
    }

    if (finishPoint && !isGameOver) {
      finishPoint.update(worldScrollSpeed, safeDeltaTime);

      if (Physics.checkCollision(player, finishPoint)) {
        isLevelComplete = true;
        score += CONFIG.FINISH.BONUS_SCORE;
        sound.playLevelComplete();
      }
    }

    const attackBox = player.getAttackBox();

    for (const enemy of enemies) {
      if (enemy.isDead || isGameOver) continue;

      enemy.update(worldScrollSpeed, safeDeltaTime);

      if (attackBox && !player.hasHitInCurrentSwing && Physics.checkCollision(attackBox, enemy)) {
        player.hasHitInCurrentSwing = true;
        enemy.takeDamage(1, player.facing);
        sound.playPunchHit();

        if (enemy.isDead) {
          score += CONFIG.ENEMIES.GOPNIK.SCORE_REWARD;
        }
        continue;
      }

      if (Physics.checkCollision(player, enemy)) {
        const wasDamaged = player.takeDamage(1);

        if (wasDamaged) {
          if (player.health <= 0) {
            isGameOver = true;
            sound.playGameOver();
          } else {
            sound.playHit();
          }
        }
      }
    }
  }

  // Отрисовка по слоям: фон -> люки и ямы -> машины -> финиш -> враги -> курьер -> интерфейс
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

  player.draw(ctx);

  const hasNextLevel = currentLevelIndex + 1 < LEVELS.length;
  HUD.draw(ctx, player.health, player.maxHealth, score, currentLevelName, isGameOver, isLevelComplete, hasNextLevel);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
