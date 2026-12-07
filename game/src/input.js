// Mouse and keyboard input: hover labels over hotspots, click to walk and use, keys to
// pick inventory items and cycle hotspots. The renderer asks this for the hover state.
import { FIELD } from './config.js';
import { HOTSPOTS, hotspotAt, clickHotspot, clickGround, selectItem, dismissDialogue, ITEM_NAMES } from './world.js';
import { HOTSPOT_VERBS } from './story.js';
import { ITEM_KEY, ITEM_OIL, ITEM_FLINT } from './world.js';

export const ACTION_CONFIRM = 1;
export const ACTION_CLOSE = 2;
export const ACTION_CYCLE = 4;

const INVENTORY_SLOTS = [
  { item: ITEM_KEY, x: 100, y: 664, width: 120, height: 48 },
  { item: ITEM_OIL, x: 228, y: 664, width: 120, height: 48 },
  { item: ITEM_FLINT, x: 356, y: 664, width: 120, height: 48 },
];

/** The inventory slot under a field point, or null. */
export function inventorySlotAt(x, y) {
  for (const slot of INVENTORY_SLOTS) {
    if (x >= slot.x && x <= slot.x + slot.width && y >= slot.y && y <= slot.y + slot.height) return slot;
  }
  return null;
}

export function createInput(canvas, world, sound) {
  const input = {
    mouseX: -1,
    mouseY: -1,
    hoverHotspot: null,
    hoverSlot: null,
    cycleIndex: -1,
    actions: 0,
  };

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  function updateHover(event) {
    const point = toField(event);
    input.mouseX = point.x;
    input.mouseY = point.y;
    input.hoverSlot = inventorySlotAt(point.x, point.y);
    input.hoverHotspot = input.hoverSlot ? null : hotspotAt(point.x, point.y);
    canvas.style.cursor = input.hoverSlot || input.hoverHotspot ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', updateHover);

  canvas.addEventListener('click', (event) => {
    const point = toField(event);
    if (world.state.dialogue && world.state.dialogueTimer > 0.4) {
      dismissDialogue(world);
      return;
    }
    const slot = inventorySlotAt(point.x, point.y);
    if (slot && world.state.inventory.includes(slot.item)) {
      selectItem(world, slot.item);
      sound.click();
      return;
    }
    const spot = hotspotAt(point.x, point.y);
    if (spot) {
      clickHotspot(world, spot.id);
      sound.click();
      return;
    }
    if (point.y < FIELD.uiTop && point.y > 430) clickGround(world, point.x);
  });

  window.addEventListener('keydown', (event) => {
    const state = world.state;
    if (event.key === 'Escape') {
      if (state.dialogue) dismissDialogue(world);
      else state.selectedItem = null;
      return;
    }
    if (event.key === '1') selectItem(world, ITEM_KEY);
    else if (event.key === '2') selectItem(world, ITEM_OIL);
    else if (event.key === '3') selectItem(world, ITEM_FLINT);
    else if (event.key === 'Tab') {
      event.preventDefault();
      input.cycleIndex = (input.cycleIndex + 1) % HOTSPOTS.length;
      const spot = HOTSPOTS[input.cycleIndex];
      input.hoverHotspot = spot;
      input.mouseX = spot.x + spot.width / 2;
      input.mouseY = spot.y + spot.height / 2;
    } else if ((event.key === ' ' || event.key === 'Enter') && input.hoverHotspot) {
      event.preventDefault();
      clickHotspot(world, input.hoverHotspot.id);
      sound.click();
    } else if (event.key.toLowerCase() === 'r' && state.ended) {
      window.location.reload();
    }
  });

  return input;
}

/** The verb line the cursor shows right now, or null. */
export function hoverLabel(input, world) {
  if (input.hoverSlot) {
    const item = input.hoverSlot.item;
    if (!world.state.inventory.includes(item)) return null;
    return world.state.selectedItem === item
      ? `${ITEM_NAMES[item]} — picked up, click a hotspot to use it`
      : `Pick up the ${ITEM_NAMES[item]}`;
  }
  if (input.hoverHotspot) {
    const verb = HOTSPOT_VERBS[input.hoverHotspot.id];
    const selected = world.state.selectedItem;
    if (selected) return `Use ${ITEM_NAMES[selected]} on ${verb.replace(/^(Talk to|Look at|Open|Look through) /, '')}`;
    return verb;
  }
  return null;
}
