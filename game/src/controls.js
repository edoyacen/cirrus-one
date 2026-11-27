// One job: turn keyboard and mouse input into the pilot's control state.
export function createControls(canvas) {
  const keys = new Set();
  let mouseBank = 0;

  addEventListener('keydown', (event) => {
    keys.add(event.code);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  addEventListener('keyup', (event) => keys.delete(event.code));
  canvas.addEventListener('mousemove', (event) => {
    const ratio = event.clientX / innerWidth - 0.5;
    mouseBank = Math.max(-1, Math.min(1, ratio * 2));
  });
  addEventListener('blur', () => keys.clear());

  return {
    read() {
      return {
        throttleUp: keys.has('ArrowUp') || keys.has('KeyW'),
        throttleDown: keys.has('ArrowDown') || keys.has('KeyS'),
        turnLeft: keys.has('ArrowLeft') || keys.has('KeyA'),
        turnRight: keys.has('ArrowRight') || keys.has('KeyD'),
        boost: keys.has('Space'),
        restart: keys.has('KeyR'),
        start: keys.has('Enter'),
        mouseBank,
      };
    },
  };
}
