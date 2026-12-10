import { CONFIG } from './config.js';
import { InputHandler } from './core/input.js';
import { Physics } from './core/physics.js';
import { sound } from './core/sound.js';
import { Player } from './entities/player.js';
import { Background } from './world/background.js';
import { LevelLoader } from './world/levelLoader.js';
import { HUD } from './ui/hud.js';
import { LEVEL_1_ASCII } from '../levels/level1.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;
ctx.imageSmoothingEnabled = false;

const input = new InputHandler();

let background;
let player;
let enemies;
let platforms;
let finishPoint;
let score;
let isGameOver;
let isLevelComplete;

function initGame() {
  const levelData = LevelLoader.parse(LEVEL_1_ASCII);
  background = new Background();
  player = new Player();
  player.x = levelData.playerStartX;
  enemies = levelData.enemies;
  platforms = levelData.platforms;
  finishPoint = levelData.finishPoint;
  score = 0;
  isGameOver = false;
  isLevelComplete = false;
}

// Перезапуск по R или Enter как при поражении, так и после победы
window.addEventListener('keydown', (event) => {
  if ((isGameOver || isLevelComplete) && (event.code === 'KeyR' || event.code === 'Enter')) {
    initGame();
  }
});

initGame();

let lastTime = 0;

function gameLoop(timestamp) {
  const deltaTime = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  const safeDeltaTime = Math.min(deltaTime, 0.1);

  ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  if (!isGameOver && !isLevelComplete) {
    const worldScrollSpeed = player.update(input, platforms, safeDeltaTime);

    background.update(worldScrollSpeed, safeDeltaTime);

    for (const plat of platforms) {
      plat.update(worldScrollSpeed, safeDeltaTime);
    }

    if (finishPoint) {
      finishPoint.update(worldScrollSpeed, safeDeltaTime);

      // Проверяем, добежал ли курьер до точки доставки
      if (Physics.checkCollision(player, finishPoint)) {
        isLevelComplete = true;
        score += CONFIG.FINISH.BONUS_SCORE;
        sound.playLevelComplete();
      }
    }

    const attackBox = player.getAttackBox();

    for (const enemy of enemies) {
      if (enemy.isDead) continue;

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

  // Отрисовка
  background.draw(ctx);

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
  HUD.draw(ctx, player.health, player.maxHealth, score, isGameOver, isLevelComplete);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
