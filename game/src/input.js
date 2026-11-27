// Keyboard and pointer input for Gobble Run. Keys are tracked as named
// actions (jump / duck / pause / restart / confirm) so the game loop never
// has to think about raw key codes. Edge-triggered "pressed" flags are
// cleared by the loop once per frame.

const KEYMAP = {
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  ArrowDown: 'duck', KeyS: 'duck',
  KeyP: 'pause', KeyR: 'restart', Enter: 'confirm',
};

export function createInput(target) {
  const held = new Set();
  const pressed = new Set();
  let pointerDown = false;

  function onKeyDown(event) {
    const action = KEYMAP[event.code];
    if (!action) return;
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }

  function onKeyUp(event) {
    const action = KEYMAP[event.code];
    if (action) held.delete(action);
  }

  function onPointerDown(event) {
    pointerDown = true;
    pressed.add('jump');
    pressed.add('confirm');
    event.preventDefault();
  }

  function onPointerUp() { pointerDown = false; }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('pointerdown', onPointerDown);
  target.addEventListener('pointerup', onPointerUp);
  target.addEventListener('blur', () => { held.clear(); pointerDown = false; });

  return {
    isHeld: (action) => held.has(action),
    isPointerDown: () => pointerDown,
    wasPressed: (action) => pressed.has(action),
    endFrame() { pressed.clear(); },
  };
}
