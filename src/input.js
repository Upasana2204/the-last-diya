/** Keyboard and touch state, exposed as a set of held key codes. */
const held = new Set();
const alias = { KeyW: 'ArrowUp', KeyA: 'ArrowLeft', KeyS: 'ArrowDown', KeyD: 'ArrowRight' };

function bindInput(canvas, onStart) {
  addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    held.add(alias[e.code] ?? e.code);
    if (e.code === 'Enter') onStart();
  });
  addEventListener('keyup', (e) => held.delete(alias[e.code] ?? e.code));
  addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', onStart);
  for (const button of document.querySelectorAll('[data-key]')) {
    const release = () => held.delete(button.dataset.key);
    button.addEventListener('pointerdown', () => held.add(button.dataset.key));
    for (const type of ['pointerup', 'pointerleave', 'pointercancel']) button.addEventListener(type, release);
  }
}
