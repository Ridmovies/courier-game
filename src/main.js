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

// Переменные состояния игры
let background;
let player;
let enemies;
let score;
let isGameOver;

// Функция запуска / перезапуска уровня
function initGame() {
  const levelData = LevelLoader.parse(LEVEL_1_ASCII);
  background = new Background();
  player = new Player();
  player.x = levelData.playerStartX;
  enemies = levelData.enemies;
  score = 0;
  isGameOver = false;
}

// Перезапуск по нажатию клавиши R или Enter после Game Over
window.addEventListener('keydown', (event) => {
  if (isGameOver && (event.code === 'KeyR' || event.code === 'Enter')) {
    initGame();
  }
});

// Запускаем первый раз
initGame();

let lastTime = 0;

function gameLoop(timestamp) {
  const deltaTime = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  const safeDeltaTime = Math.min(deltaTime, 0.1);

  // Шаг А: Очищаем экран
  ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // Шаг Б: Обновляем логику, только если игра не окончена
  if (!isGameOver) {
    const worldScrollSpeed = player.update(input, safeDeltaTime);

    background.update(worldScrollSpeed, safeDeltaTime);

    for (const enemy of enemies) {
      enemy.update(worldScrollSpeed, safeDeltaTime);

      // Проверяем соприкосновение хитбоксов курьера и гопника
      if (Physics.checkCollision(player, enemy)) {
        // takeDamage вернёт true, только если урон реально прошёл (не в момент мигания)
        const wasDamaged = player.takeDamage(1);

        if (wasDamaged) {
          if (player.health <= 0) {
            isGameOver = true;
            sound.playGameOver(); // Звук потери всех жизней
          } else {
            sound.playHit();      // Звук удара при столкновении
          }
        }
      }
    }
  }

  // Шаг В: Рисуем мир и персонажей
  background.draw(ctx);

  for (const enemy of enemies) {
    enemy.draw(ctx);
  }

  player.draw(ctx);

  // Шаг Г: Рисуем интерфейс (3 сердечка и SCORE) поверх всего экрана
  HUD.draw(ctx, player.health, player.maxHealth, score, isGameOver);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
