/** All canvas drawing. Reads game state and never changes it. */

const names = ['village-bg','player-sprite-sheet','diya','wind','rangoli','title','heart','oil','star','trophy'];
const images = {};
const loadImages = () => Promise.all(names.map((name) => {
  const img = (images[name] = new Image());
  img.src = `assets/${name}.png`;
  return img.decode();
}));

const dark = Object.assign(document.createElement('canvas'), { width: WORLD.width, height: WORLD.height });
const shade = dark.getContext('2d');

/** Cuts a soft circle of light out of the darkness layer. */
function glow(x, y, r) {
  const g = shade.createRadialGradient(x, y, r * 0.25, x, y, r);
  g.addColorStop(0, '#000');
  g.addColorStop(1, '#0000');
  shade.fillStyle = g;
  shade.fillRect(x - r, y - r, r * 2, r * 2);
}

function text(ctx, value, x, y, size = 22) {
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1a0d2e';
  ctx.strokeText(value, x, y);
  ctx.fillStyle = '#ffe2a8';
  ctx.fillText(value, x, y);
}

function draw(ctx, s, now) {
  const { player: p } = s;
  ctx.drawImage(images['village-bg'], 0, 0);
  ctx.drawImage(images.rangoli, RANGOLI.x - 75, RANGOLI.y - 35, 150, 70);
  for (const lamp of s.lamps) {
    ctx.globalAlpha = lamp.lit ? 1 : 0.4;
    ctx.drawImage(images.diya, lamp.x - 28, lamp.y - 40, 56, 60);
    ctx.globalAlpha = 1;
    if (lamp.progress > 0 && !lamp.lit) ctx.fillStyle = '#ffb13b', ctx.fillRect(lamp.x - 25, lamp.y + 24, 50 * lamp.progress / LAMP.lightTime, 6);
  }
  // Girl: standing frame or running frame, mirrored when walking left.
  const frame = p.moving && Math.floor(now * 7) % 2 ? 3 : p.moving ? 1 : 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.face, 1);
  ctx.drawImage(images['player-sprite-sheet'], frame * 160, 0, 160, 285, -34, -100, 68, 121);
  ctx.restore();
  if (p.flame) ctx.drawImage(images.diya, p.x + p.face * 14 - 17, p.y - 42, 34, 37);

  shade.globalCompositeOperation = 'source-over';
  shade.clearRect(0, 0, WORLD.width, WORLD.height);
  shade.fillStyle = 'rgba(6,4,28,0.93)';
  shade.fillRect(0, 0, WORLD.width, WORLD.height);
  shade.globalCompositeOperation = 'destination-out';
  if (p.flame) glow(p.x, p.y - 35, 80 + p.oil * 1.3 + Math.sin(now * 11) * 4);
  s.lamps.filter((l) => l.lit).forEach((l) => glow(l.x, l.y, 130));
  glow(RANGOLI.x, RANGOLI.y, 70);
  ctx.drawImage(dark, 0, 0);
  // Faint ember so unlit lamps can be found in the dark.
  ctx.fillStyle = '#ff9d2e';
  for (const l of s.lamps.filter((lamp) => !lamp.lit)) {
    ctx.beginPath();
    ctx.arc(l.x, l.y - 18, 5 + Math.sin(now * 4 + l.x), 0, Math.PI * 2);
    ctx.fill();
  }

  if (s.gust.active) ctx.drawImage(images.wind, s.gust.x - 80, 340, 160, 160);
  if (s.gust.warning) text(ctx, `Wind from the ${s.gust.dir > 0 ? 'left' : 'right'}! Hold Shield`, 535, 130, 28);

  if (s.mode === 'play') {
    for (let i = 0; i < s.hearts; i++) ctx.drawImage(images.heart, 14 + i * 40, 12, 36, 34);
    ctx.drawImage(images.oil, 14, 54, 32, 30);
    ctx.fillStyle = '#ffb13b';
    ctx.fillRect(52, 62, p.oil * 1.6, 14);
    text(ctx, `Night ${s.night + 1}   Lamps ${s.lamps.filter((l) => l.lit).length}/${s.lamps.length}   ${Math.ceil(s.time)}s`, 870, 34);
    return;
  }
  ctx.fillStyle = 'rgba(10,6,35,0.72)';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  ctx.drawImage(images.title, 312, 40, 446, 210);
  if (s.mode === 'won') ctx.drawImage(images.trophy, 500, 252, 70, 60);
  text(ctx, s.message, 535, 350, 30);
  text(ctx, 'Carry the flame. Stand by a lamp to light it. Shield it from the wind.', 535, 400);
  text(ctx, 'Flame out? Walk to a lit lamp to get it back. Rangoli refills oil.', 535, 432);
  text(ctx, `Press Enter or tap to begin.   Best score: ${s.best}`, 535, 500);
}
