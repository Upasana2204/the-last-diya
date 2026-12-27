/** Tunable game constants. Units: pixels and seconds. */
const WORLD = { width: 1070, height: 590, minY: 350, maxY: 555 };
const PLAYER = { speed: 210, shieldSpeed: 80, oilDrain: 3.2, shieldDrain: 5 };
const LAMP = { radius: 46, lightTime: 0.8 };
const NIGHTS = [
  { lamps: 5, gustEvery: 8, time: 60 },
  { lamps: 7, gustEvery: 6, time: 65 },
  { lamps: 9, gustEvery: 4.5, time: 70 },
];
/** Fixed lamp spots along the village courtyard. */
const SPOTS = [[120,520],[255,400],[380,540],[470,380],[600,500],[700,390],[820,540],[930,420],[1000,520]];
const RANGOLI = { x: 535, y: 455, radius: 60 };
