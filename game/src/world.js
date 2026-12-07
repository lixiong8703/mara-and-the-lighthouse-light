// The game state and its rules: where Mara stands, what she carries, what each hotspot
// does, and the puzzle chain — talk, open the chest, oil the lamp, strike the spark.
// Nothing here draws anything; render.js paints this state.
import { FIELD, WALK_SPEED, ARRIVE_X, STEP } from './config.js';
import {
  CAPTAIN_LINES,
  LOOK_LINES,
  WRONG_USE_LINES,
  SOLVE_LINES,
  ENDING_LINE,
  OBJECTIVE_START,
  OBJECTIVE_OILED,
  OBJECTIVE_DONE,
} from './story.js';

export const ITEM_KEY = 'key';
export const ITEM_OIL = 'oil';
export const ITEM_FLINT = 'flint';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass Key',
  [ITEM_OIL]: 'Oil Can',
  [ITEM_FLINT]: 'Flint Striker',
};

/** Hotspots in the scene, with their click boxes and where Mara stands to use them. */
export const HOTSPOTS = [
  { id: 'captain', x: 210, y: 470, width: 90, height: 130, standX: 300 },
  { id: 'telescope', x: 430, y: 495, width: 80, height: 105, standX: 520 },
  { id: 'chest', x: 305, y: 545, width: 85, height: 60, standX: 400 },
  { id: 'lamp', x: 985, y: 65, width: 130, height: 120, standX: 990 },
];

/** Which story stage the captain is on: 0 not helped, 1 has flint, 2 lamp oiled, 3 lamp lit. */
export function captainStage(state) {
  if (state.lampLit) return 3;
  if (state.lampOiled) return 2;
  if (state.hasFlint) return 1;
  return 0;
}

export function createWorld(random) {
  const state = {
    maraX: 640,
    maraTargetX: 640,
    maraWalking: false,
    maraFacing: 1,
    walkPhase: 0,
    pendingAction: null,
    inventory: [ITEM_KEY, ITEM_OIL],
    selectedItem: null,
    hasFlint: false,
    chestOpen: false,
    lampOiled: false,
    lampLit: false,
    talked: false,
    dialogue: null,
    dialogueTimer: 0,
    steps: 0,
    startedAt: 0,
    elapsed: 0,
    ended: false,
    beamAngle: -0.5,
    fireflies: [],
    gulls: [],
    sparkles: [],
    time: 0,
  };
  // Decorative life, placed once from the seeded generator so a shot is reproducible.
  for (let i = 0; i < 26; i += 1) {
    state.fireflies.push({
      x: 60 + random() * 1160,
      y: 440 + random() * 150,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.9,
      size: 1.5 + random() * 2,
    });
  }
  for (let i = 0; i < 4; i += 1) {
    state.gulls.push({
      x: random() * 1280,
      y: 120 + random() * 130,
      speed: 18 + random() * 22,
      phase: random() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 40; i += 1) {
    state.sparkles.push({
      x: 40 + random() * 1200,
      y: 435 + random() * 110,
      phase: random() * Math.PI * 2,
      speed: 0.5 + random() * 1.2,
    });
  }
  return { state, random };
}

export function resetWorld(world) {
  const fresh = createWorld(world.random);
  world.state = fresh.state;
}

/** Show a dialogue line (speaker '' is narration). */
export function say(world, speaker, text) {
  world.state.dialogue = { speaker, text };
  world.state.dialogueTimer = 0;
}

export function dismissDialogue(world) {
  world.state.dialogue = null;
}

/** Mara walks toward `x`; when she arrives, `action` runs. */
export function walkTo(world, x, action) {
  const state = world.state;
  state.maraTargetX = Math.max(40, Math.min(FIELD.width - 40, x));
  state.pendingAction = action ?? null;
  if (Math.abs(state.maraTargetX - state.maraX) > ARRIVE_X) {
    state.maraWalking = true;
    state.maraFacing = state.maraTargetX > state.maraX ? 1 : -1;
  } else if (state.pendingAction) {
    const actionToRun = state.pendingAction;
    state.pendingAction = null;
    actionToRun();
  }
}

/** The default action for a hotspot when no inventory item is selected. */
function defaultHotspotAction(world, id) {
  const state = world.state;
  state.steps += 1;
  if (id === 'captain') {
    state.talked = true;
    say(world, 'Captain Brine', CAPTAIN_LINES[captainStage(state)]);
  } else if (id === 'telescope') {
    say(world, '', 'Through the telescope: harbour lights, far off — and black storm clouds rolling in from the east.');
  } else if (id === 'chest') {
    if (state.chestOpen) say(world, '', LOOK_LINES.chestOpen);
    else say(world, 'Mara', LOOK_LINES.chest);
  } else if (id === 'lamp') {
    if (state.lampLit) say(world, 'Mara', LOOK_LINES.lampLit);
    else say(world, 'Mara', state.lampOiled ? LOOK_LINES.lampOiled : LOOK_LINES.lamp);
  }
}

/** Use the selected inventory item on a hotspot: the puzzle chain and its wrong answers. */
function useItemOn(world, item, id) {
  const state = world.state;
  state.steps += 1;
  state.selectedItem = null;
  if (id === 'chest' && item === ITEM_KEY) {
    if (state.chestOpen) {
      say(world, 'Mara', 'Already open — the flint striker is in my satchel.');
      return;
    }
    state.chestOpen = true;
    state.hasFlint = true;
    state.inventory.push(ITEM_FLINT);
    say(world, '', SOLVE_LINES.chestOpened);
    return;
  }
  if (id === 'lamp' && item === ITEM_OIL) {
    if (state.lampLit) {
      say(world, 'Mara', 'She\'s already burning bright — no more oil needed.');
      return;
    }
    if (state.lampOiled) {
      say(world, 'Mara', 'The lamp is already oiled. It only needs a spark now.');
      return;
    }
    state.lampOiled = true;
    say(world, '', SOLVE_LINES.lampOiled);
    return;
  }
  if (id === 'lamp' && item === ITEM_FLINT) {
    if (!state.lampOiled) {
      say(world, 'Mara', WRONG_USE_LINES.flintOnLampDry);
      return;
    }
    if (state.lampLit) {
      say(world, 'Mara', 'She\'s already burning bright!');
      return;
    }
    state.lampLit = true;
    state.ended = true;
    say(world, '', SOLVE_LINES.lampLit);
    return;
  }
  const key = `${item}On${id === 'captain' ? 'Captain' : id === 'lamp' ? 'Lamp' : id === 'chest' ? 'Chest' : 'Telescope'}`;
  say(world, 'Mara', WRONG_USE_LINES[key] ?? 'That doesn\'t help here.');
}

/** Click a hotspot: Mara walks there, then the action runs. */
export function clickHotspot(world, id) {
  const state = world.state;
  if (state.ended && id !== 'lamp') return;
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) return;
  if (state.startedAt === 0) state.startedAt = state.time;
  const item = state.selectedItem;
  walkTo(world, spot.standX, () => {
    if (item) useItemOn(world, item, id);
    else defaultHotspotAction(world, id);
  });
}

/** Click empty ground: just walk there. */
export function clickGround(world, x) {
  const state = world.state;
  if (state.ended) return;
  if (state.startedAt === 0) state.startedAt = state.time;
  state.selectedItem = null;
  walkTo(world, x, null);
}

/** Pick an inventory item (or put it back). Keyboard 1/2/3 call this too. */
export function selectItem(world, item) {
  const state = world.state;
  if (!state.inventory.includes(item)) return;
  state.selectedItem = state.selectedItem === item ? null : item;
}

export function objectiveLine(state) {
  if (state.lampLit) return OBJECTIVE_DONE;
  if (state.lampOiled) return OBJECTIVE_OILED;
  return OBJECTIVE_START;
}

/** One fixed simulation step: walking, the lamp beam, and the ambient life. */
export function stepWorld(world, dt) {
  const state = world.state;
  state.time += dt;
  if (state.startedAt > 0 && !state.ended) state.elapsed = state.time - state.startedAt;
  if (state.dialogue) state.dialogueTimer += dt;
  if (state.maraWalking) {
    const dx = state.maraTargetX - state.maraX;
    const move = WALK_SPEED * dt;
    if (Math.abs(dx) <= Math.max(move, ARRIVE_X)) {
      state.maraX = state.maraTargetX;
      state.maraWalking = false;
      if (state.pendingAction) {
        const actionToRun = state.pendingAction;
        state.pendingAction = null;
        actionToRun();
      }
    } else {
      state.maraX += Math.sign(dx) * move;
      state.maraFacing = Math.sign(dx);
      state.walkPhase += dt * 11;
    }
  }
  if (state.lampLit) state.beamAngle += dt * 0.55;
  for (const fly of state.fireflies) {
    fly.phase += dt * fly.speed;
    fly.y += Math.sin(fly.phase) * 6 * dt;
  }
  for (const gull of state.gulls) {
    gull.x += gull.speed * dt;
    if (gull.x > 1320) gull.x = -40;
    gull.phase += dt * 2.2;
  }
  for (const spark of state.sparkles) spark.phase += dt * spark.speed;
}

/** The hotspot under a field point, or null. */
export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.width && y >= spot.y && y <= spot.y + spot.height) return spot;
  }
  return null;
}
