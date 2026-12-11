export class InputHandler {
  constructor() {
    this.keys = {
      left: false,
      right: false,
      jump: false,
      down: false,
      attack: false,
      bagAttack: false
    };

    window.addEventListener('keydown', (event) => this.handleKey(event, true));
    window.addEventListener('keyup', (event) => this.handleKey(event, false));
  }

  handleKey(event, isPressed) {
    // Бег влево-вправо
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      this.keys.left = isPressed;
    }
    if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      this.keys.right = isPressed;
    }

    // Прыжок
    if (event.code === 'ArrowUp' || event.code === 'KeyW') {
      this.keys.jump = isPressed;
    }

    // Приседание / уворот
    if (event.code === 'ArrowDown' || event.code === 'KeyS' || event.code === 'ControlLeft') {
      this.keys.down = isPressed;
    }

    // Быстрый удар кулаком (Пробел)
    if (event.code === 'Space') {
      this.keys.attack = isPressed;
    }

    // Мощный удар термосумкой (E или левый Shift)
    if (event.code === 'KeyE' || event.code === 'ShiftLeft') {
      this.keys.bagAttack = isPressed;
    }
  }
}
