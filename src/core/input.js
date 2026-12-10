export class InputHandler {
  constructor() {
    this.keys = {
      left: false,
      right: false,
      jump: false,
      down: false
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

    // Прыжок (Пробел, W или Стрелка вверх)
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      this.keys.jump = isPressed;
    }

    // Приседание / уворот (S, Стрелка вниз или левый Ctrl)
    if (event.code === 'ArrowDown' || event.code === 'KeyS' || event.code === 'ControlLeft') {
      this.keys.down = isPressed;
    }
  }
}
