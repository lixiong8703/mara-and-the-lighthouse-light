// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. Mara walks where you click; a hotspot answers once she arrives.
//
// ?seed=N fixes the decorative random. ?shot=cover|talk|chest|lit (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady.
import { STEP, BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld, stepWorld, say } from './world.js';
import { createInput, hoverLabel } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';
import { CAPTAIN_LINES } from './story.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const input = { mouseX: -1, mouseY: -1, hoverHotspot: null, hoverSlot: null, label: null };
  stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, input);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world, sound);
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let announcedLit = false;
  let announcedChest = false;
  let announcedOiled = false;

  function announce(message) {
    status.textContent = message;
  }

  // The captain greets Mara as the game opens, so the first frame already shows a line.
  say(world, 'Captain Brine', CAPTAIN_LINES[0]);

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepWorld(world, STEP);
      accumulator -= STEP;
    }
    input.label = hoverLabel(input, world);
    // Sound follows the story, never the clock: each solved step chimes once.
    if (world.state.lampLit && !announcedLit) {
      announcedLit = true;
      sound.lampLit();
      announce('The lamp is lit. The light is back!');
      if (best === 0 || world.state.steps < best) {
        best = world.state.steps;
        saveBest(best);
      }
    } else if (world.state.chestOpen && !announcedChest) {
      announcedChest = true;
      sound.solve();
    } else if (world.state.lampOiled && !announcedOiled) {
      announcedOiled = true;
      sound.solve();
    }
    renderer.draw(world.state, input);
  }

  // Leaving the tab pauses nothing (a point and click game waits for you), but the
  // status line keeps screen readers on the current objective.
  announce('Mara and the Lighthouse Light. Relight the lamp before the storm night.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
