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
let score;
let isGameOver;

function initGame() {
  const levelData = LevelLoader.parse(LEVEL_1_ASCII);
  background = new Background();
  player = new Player();
  player.x = levelData.playerStartX;
  enemies = levelData.enemies;
  score = 0;
  isGameOver = false;
}

window.addEventListener('keydown', (event) => {
  if (isGameOver && (event.code === 'KeyR' || event.code === 'Enter')) {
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

  if (!isGameOver) {
    const worldScrollSpeed = player.update(input, safeDeltaTime);
    background.update(worldScrollSpeed, safeDeltaTime);

    // Получаем зону удара кулаком (если курьер сейчас бьёт)
    const attackBox = player.getAttackBox();

    for (const enemy of enemies) {
      if (enemy.isDead) continue;

      enemy.update(worldScrollSpeed, safeDeltaTime);

      // 1. Проверяем, попал ли курьер кулаком по врагу
      if (attackBox && !player.hasHitInCurrentSwing && Physics.checkCollision(attackBox, enemy)) {
        player.hasHitInCurrentSwing = true; // Засчитываем попадание за этот замах
        enemy.takeDamage(1, player.facing);
        sound.playPunchHit(); // Звук попадания кулаком!

        // Если гопник побеждён — начисляем очки в SCORE
        if (enemy.isDead) {
          score += CONFIG.ENEMIES.GOPNIK.SCORE_REWARD;
        }
        continue; // Враг отброшен, урон курьеру в этот кадр не наносится
      }

      // 2. Проверяем столкновение тела курьера с живым врагом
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

  for (const enemy of enemies) {
    enemy.draw(ctx);
  }

  player.draw(ctx);
  HUD.draw(ctx, player.health, player.maxHealth, score, isGameOver);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
