// Keyboard and mouse input. One job: turn raw events into a clean input state.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys,
    mouseX: 640,
    mouseY: 300,
    mouseDown: false,
    clicked: false,
    left: false,
    right: false,
    up: false,
    down: false,
    fire: false,
    firePressed: false,
    trade: false,
    trimUp: false,
    trimDown: false,
  };

  function onKey(e, isDown) {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (isDown) keys.add(k); else keys.delete(k);
  }
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) { input.mouseDown = true; input.clicked = true; }
  });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });

  // Poll once per frame: derive the held/pressed flags from the key set.
  input.poll = function poll() {
    input.left = keys.has('a') || keys.has('arrowleft');
    input.right = keys.has('d') || keys.has('arrowright');
    input.up = keys.has('w') || keys.has('arrowup');
    input.down = keys.has('s') || keys.has('arrowdown');
    input.firePressed = keys.has(' ') || input.clicked;
    input.fire = keys.has(' ') || input.mouseDown;
    input.trade = keys.has('e');
    input.trimUp = keys.has('q');
    input.trimDown = keys.has('r');
    input.clicked = false;
  };
  return input;
}
