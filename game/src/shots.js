// The screenshot scenes behind ?shot=cover|talk|chest|lit. Each one sets the world to a
// real state a player can reach, paints it twice and sets window.__shotReady, so the frame
// is what the game really looks like at that moment, and the same seed always gives it.
import { say } from './world.js';
import { CAPTAIN_LINES, SOLVE_LINES, ENDING_LINE } from './story.js';

/**
 * Stage `name` on `world` and return nothing; the caller paints the frame.
 * cover: the opening scene, all four elements visible (scene, characters, hotspots,
 * dialogue line, two-item inventory). talk: Mara beside the captain, his hint line up.
 * chest: the chest just opened, the flint striker in the satchel. lit: the lamp burning.
 */
export function stageShot(name, world) {
  const state = world.state;
  state.time = 6;
  if (name === 'talk') {
    state.maraX = 310;
    state.maraTargetX = 310;
    state.maraFacing = -1;
    say(world, 'Captain Brine', CAPTAIN_LINES[0]);
  } else if (name === 'chest') {
    state.maraX = 400;
    state.maraTargetX = 400;
    state.maraFacing = -1;
    state.chestOpen = true;
    state.hasFlint = true;
    if (!state.inventory.includes('flint')) state.inventory.push('flint');
    state.steps = 2;
    say(world, '', SOLVE_LINES.chestOpened);
  } else if (name === 'lit') {
    state.maraX = 990;
    state.maraTargetX = 990;
    state.maraFacing = 1;
    state.chestOpen = true;
    state.hasFlint = true;
    if (!state.inventory.includes('flint')) state.inventory.push('flint');
    state.lampOiled = true;
    state.lampLit = true;
    state.ended = true;
    state.beamAngle = -0.9;
    state.steps = 5;
    state.elapsed = 96;
    say(world, '', ENDING_LINE);
  } else {
    // cover: the opening scene, Mara mid-path, the captain's opening line showing.
    state.maraX = 640;
    state.maraTargetX = 640;
    state.maraFacing = 1;
    say(world, 'Captain Brine', CAPTAIN_LINES[0]);
  }
}
