import { CONFIG } from './config.js';
import { InputHandler } from './core/input.js';
import { Player } from './entities/player.js';
import { Background } from './world/background.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = CONFIG.CANVAS_WIDTH;
canvas.height = CONFIG.CANVAS_HEIGHT;
ctx.imageSmoothingEnabled = false;

// Создаём модули игры
const input = new InputHandler();
const background = new Background();
const player = new Player();

let lastTime = 0;

function gameLoop(timestamp) {
  const deltaTime = (timestamp - lastTime) / 1000;
  lastTime = timestamp;
  const safeDeltaTime = Math.min(deltaTime, 0.1);

  // Шаг А: Очищаем экран
  ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

  // Шаг Б: Обновляем игрока и получаем скорость прокрутки мира
  const worldScrollSpeed = player.update(input, safeDeltaTime);

  // Шаг В: Сдвигаем фон и дорогу на эту скорость
  background.update(worldScrollSpeed, safeDeltaTime);

  // Шаг Г: Рисуем слои по порядку (сначала фон и землю, поверх них — курьера)
  background.draw(ctx);
  player.draw(ctx);

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);

