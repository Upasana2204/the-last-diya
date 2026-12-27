# The Last Diya

A 2D browser game about Diwali. Only one flame is left in the village, and you must carry it to every lamp.

## Objectives

Turn Diwali's idea of light over darkness into a mechanic: light is your vision, your health and your progress.

## Features and mechanics

- Darkness covers the village; your flame's light shrinks as oil burns.
- Stand beside a lamp to light it. Lit lamps stay bright and return 12 oil.
- Wind gusts are announced 1.5 s early. Hold Shield: you slow down and burn more oil.
- A blown-out flame can be relit from any lit lamp, so lamp order is a strategy.
- The rangoli in the centre refills oil.
- Three nights with more lamps and more wind; best score is saved in the browser.

## Controls

Arrows/WASD to move, Space to shield, Enter or tap to start. Touch buttons work on phones.

## Tech stack

HTML5 Canvas, vanilla JavaScript, CSS, Web Audio API. No build step.

## Architecture

| File            | Role                    |
| --------------- | ----------------------- |
| `src/game.js`   | State, rules, main loop |
| `src/render.js` | Drawing and lighting    |
| `src/input.js`  | Keyboard and touch      |
| `src/audio.js`  | Synthesised sounds      |
| `src/config.js` | Tunable constants       |
| `assets/`       | Images                  |

Flow: input → `update()` → state → `draw()`.

## Run locally

```bash
python -m http.server 8000
```

Open http://localhost:8000, or just double-click `index.html`.

## Deploy

GitHub: Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Screenshots

![Menu](docs/menu.png)
![Gameplay](docs/gameplay.png)

## Credits

- Image assets: ADD_SOURCE_OF_ASSETS (backgrounds were cleaned with Pillow).
- Code written with help from Claude (AI), as the rules permit.
- Sounds are generated in code.
