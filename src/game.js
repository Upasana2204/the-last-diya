/** Game state, rules and main loop. */

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const readBest = () => { try { return Number(localStorage.getItem('lastDiyaBest')) || 0; } catch { return 0; } };
const state = { mode: 'menu', message: 'One flame is left on Diwali night.', best: readBest(), night: 0, score: 0,
  hearts: 3, time: 0, lamps: [], gust: {}, player: { x: 535, y: 455, face: 1, oil: 100, flame: true } };
const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;

function startNight(night) {
  const { lamps, time, gustEvery } = NIGHTS[night];
  const spots = [...SPOTS].sort(() => Math.random() - 0.5).slice(0, lamps);
  Object.assign(state, { mode: 'play', night, time, lamps: spots.map(([x, y]) => ({ x, y, lit: false, progress: 0 })) });
  Object.assign(state.player, { x: RANGOLI.x, y: RANGOLI.y, oil: 100, flame: true });
  state.gust = { wait: gustEvery, active: false, warning: false, dir: 1, x: 0 };
}

function start() {
  unlockAudio();
  if (state.mode === 'play') return;
  if (state.mode !== 'next') Object.assign(state, { score: 0, hearts: 3 });
  startNight(state.mode === 'next' ? state.night + 1 : 0);
}

function finish(mode, message) {
  Object.assign(state, { mode, message, best: Math.max(state.best, state.score) });
  state.gust.active = state.gust.warning = false;
  try { localStorage.setItem('lastDiyaBest', state.best); } catch { /* storage unavailable */ }
}

function loseHeart() {
  state.hearts -= 1;
  tone(110, 0.5, 'sawtooth');
  if (state.hearts <= 0) return finish('lost', `The night stayed dark. Score ${state.score}`);
  Object.assign(state.player, { x: RANGOLI.x, y: RANGOLI.y, oil: 100, flame: true });
}

function updateGust(dt, shielding) {
  const g = state.gust;
  if (g.active) {
    g.x += g.dir * 520 * dt;
    if (state.player.flame && !shielding && Math.abs(g.x - state.player.x) < 40) {
      state.player.flame = false;
      tone(180, 0.4, 'triangle');
    }
    if (g.x < -100 || g.x > WORLD.width + 100) Object.assign(g, { active: false, wait: NIGHTS[state.night].gustEvery });
    return;
  }
  g.wait -= dt;
  if (g.wait < 1.5 && !g.warning) {
    g.warning = true;
    g.dir = Math.random() < 0.5 ? 1 : -1;
    tone(300, 0.6, 'triangle');
  }
  if (g.wait <= 0) Object.assign(g, { active: true, warning: false, x: g.dir > 0 ? -90 : WORLD.width + 90 });
}

function update(dt) {
  if (state.mode !== 'play') return;
  const p = state.player;
  const shielding = held.has('Space') && p.flame;
  const dx = held.has('ArrowRight') - held.has('ArrowLeft');
  const dy = held.has('ArrowDown') - held.has('ArrowUp');
  const step = (shielding ? PLAYER.shieldSpeed : PLAYER.speed) * dt / (Math.hypot(dx, dy) || 1);
  p.x = Math.min(WORLD.width - 30, Math.max(30, p.x + dx * step));
  p.y = Math.min(WORLD.maxY, Math.max(WORLD.minY, p.y + dy * step));
  p.moving = dx !== 0 || dy !== 0;
  if (dx) p.face = dx;

  if (p.flame) p.oil -= (shielding ? PLAYER.shieldDrain : PLAYER.oilDrain) * dt;
  if (near(p, RANGOLI, RANGOLI.radius)) p.oil = Math.min(100, p.oil + 25 * dt);

  for (const lamp of state.lamps) {
    const close = near(p, lamp, LAMP.radius);
    if (lamp.lit) {
      if (close && !p.flame) { p.flame = true; tone(520); }
      continue;
    }
    lamp.progress = close && p.flame && !shielding ? lamp.progress + dt : 0;
    if (lamp.progress >= LAMP.lightTime) {
      lamp.lit = true;
      p.oil = Math.min(100, p.oil + 12);
      state.score += 100;
      tone(660, 0.3);
    }
  }
  updateGust(dt, shielding);
  state.time -= dt;

  if (state.lamps.every((l) => l.lit)) {
    state.score += Math.ceil(state.time) * 5 + state.hearts * 50;
    tone(880, 0.6);
    if (state.night === NIGHTS.length - 1) finish('won', `The whole village is glowing! Score ${state.score}`);
    else finish('next', `Night ${state.night + 1} is bright. Score ${state.score}`);
    return;
  }
  // A dead flame is only fatal when there is no lit lamp to relight from.
  const stranded = !p.flame && !state.lamps.some((l) => l.lit);
  if (stranded || p.oil <= 0) loseHeart();
  else if (state.time <= 0) finish('lost', `Dawn came too soon. Score ${state.score}`);
}

let last = 0;
function loop(ms) {
  const now = ms / 1000;
  update(Math.min(now - last, 0.05));
  last = now;
  draw(ctx, state, now);
  requestAnimationFrame(loop);
}

bindInput(canvas, start);
loadImages()
  .then(() => requestAnimationFrame(loop))
  .catch(() => ctx.fillText('Images failed to load. Check the assets folder.', 20, 30));
