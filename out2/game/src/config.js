// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 600, uiTop: 640 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mara's walk speed across the cliff top, pixels per second. */
export const WALK_SPEED = 210;

/** How close Mara must get to a hotspot's stand point before the action runs. */
export const ARRIVE_X = 14;

/** Seconds a dialogue line stays up before it can be dismissed by a click. */
export const LINE_MIN_SECONDS = 0.4;

export const PALETTE = {
  skyTop: '#232550',
  skyMid: '#5b3a78',
  skyLow: '#c65f3c',
  horizon: '#f2a35c',
  sun: '#ffd27a',
  sunCore: '#fff3c4',
  seaDeep: '#274b6d',
  seaLight: '#3f6f96',
  seaSpark: '#ffd27a',
  cliffTop: '#5d4a68',
  cliffFace: '#463452',
  cliffDark: '#332540',
  grass: '#7ba05b',
  grassDark: '#5d7d46',
  path: '#c9a06b',
  pathStone: '#b99a6b',
  lighthouseWhite: '#f4ede0',
  lighthouseRed: '#c8452c',
  lighthouseDark: '#7a2d1d',
  lampGlass: '#ffe9a8',
  lampGlow: '#ffcf5e',
  cottageWall: '#e8d9b0',
  cottageRoof: '#8a4a2e',
  cottageTrim: '#6b3a22',
  windowWarm: '#ffcf6e',
  wood: '#7a5230',
  woodDark: '#5d3d22',
  brass: '#d9a441',
  brassDark: '#a67c2e',
  maraCoat: '#c23b2e',
  maraScarf: '#f2c230',
  maraHair: '#4a2f1d',
  maraSkin: '#f2c9a0',
  captainCoat: '#2e5d8a',
  captainBeard: '#e8e4da',
  captainHat: '#2b3a4a',
  uiPanel: '#241f33',
  uiPanelEdge: '#4a3f66',
  uiText: '#f4ede0',
  uiMuted: '#b9aec9',
  uiAccent: '#f2c230',
  dialogueBg: '#f7efdc',
  dialogueText: '#33241a',
  hotspotRing: '#ffd27a',
  beam: '#ffe9a8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fewest steps) result is kept between visits (this browser only). */
export const BEST_KEY = 'mara-lighthouse.best-steps';
