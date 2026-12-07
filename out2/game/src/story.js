// Every word the game speaks: dialogue lines, hotspot verbs and puzzle responses.
// The story is original: Mara, a young lighthouse keeper, must relight the lamp before
// the storm night. Captain Brine remembers what Mara has done, so his lines change.

export const SPEAKER_MARA = 'Mara';
export const SPEAKER_CAPTAIN = 'Captain Brine';
export const SPEAKER_NARRATOR = '';

/** Captain Brine's lines, one per story stage: he remembers what Mara has done. */
export const CAPTAIN_LINES = [
  // Stage 0: the lamp is dark, Mara has not opened the chest yet.
  'The lamp\'s been dark since Tuesday, Mara. No oil, no spark — and the storm\'s coming tonight.',
  // Stage 1: Mara has the flint striker from the chest.
  'Ha! You found my old flint striker. Your granddad lit this lamp with it forty years back.',
  // Stage 2: the lamp is oiled, one spark away.
  'Oil\'s in. One good spark and she\'ll burn bright as a second sun. Go on, lass!',
  // Stage 3: the lamp is lit.
  'There she burns! Ships for twenty miles will see her tonight. Your granddad would be proud.',
];

/** What Mara says when she looks at, or tries the wrong thing on, each hotspot. */
export const LOOK_LINES = {
  captain: 'Old Captain Brine. He kept this light for thirty years before me — and still comes by to check on it.',
  lamp: 'The great brass lamp. Dark and cold. It needs oil first, then a spark.',
  lampOiled: 'The lamp is oiled and waiting. It only needs a spark now.',
  lampLit: 'She\'s burning bright — the light is back, and the ships can see her.',
  chest: 'Granddad\'s old tool chest. Locked tight — the brass key should fit.',
  chestOpen: 'The chest stands open. Inside: oil rags, spare wicks, and the flint striker.',
  telescope: 'The old brass telescope. On a clear night you can see the harbour lights from here.',
};

export const WRONG_USE_LINES = {
  keyOnLamp: 'The key won\'t help the lamp — the lamp needs oil, then a spark.',
  keyOnCaptain: 'The captain chuckles. "Keep your key, lass. I\'ve no locks left worth picking."',
  keyOnTelescope: 'Nothing on the telescope to unlock.',
  oilOnCaptain: '"Oil me?" the captain laughs. "I\'m pickled enough already."',
  oilOnChest: 'No point oiling the chest — it only needs its key.',
  oilOnTelescope: 'The telescope doesn\'t need oil. The lamp does.',
  flintOnCaptain: 'The captain steps back. "Careful with sparks near my beard, lass!"',
  flintOnChest: 'No need to strike sparks at the chest — the key opens it.',
  flintOnTelescope: 'Sparks won\'t help the telescope see further.',
  flintOnLampDry: 'A spark alone won\'t catch — the lamp is dry. It needs oil first.',
  noItem: 'I should pick something from my satchel first.',
};

/** Narration for each solved step of the puzzle chain. */
export const SOLVE_LINES = {
  chestOpened: 'The brass key turns with a click. Inside, wrapped in oilcloth: Granddad\'s flint striker!',
  lampOiled: 'Mara tips the oil can. The lamp drinks it in, wick darkening, ready for a spark.',
  lampLit: 'The striker kisses the wick — and the lamp wakes. Light pours out over the sea!',
};

export const ENDING_LINE = 'The light is back! Mara did it — the lamp burns, the ships are safe, and the storm can come.';

/** The objective line shown at the top of the screen. */
export const OBJECTIVE_START = 'Relight the lamp before the storm night.';
export const OBJECTIVE_OILED = 'The lamp is oiled — give it a spark.';
export const OBJECTIVE_DONE = 'The light is back!';

/** Verb labels the cursor shows over each hotspot. */
export const HOTSPOT_VERBS = {
  captain: 'Talk to Captain Brine',
  lamp: 'Look at the brass lamp',
  chest: 'Open the old chest',
  telescope: 'Look through the telescope',
};

/** Short names shown on the little tags under each hotspot. */
export const HOTSPOT_TAGS = {
  captain: 'Captain Brine',
  lamp: 'Brass Lamp',
  chest: 'Old Chest',
  telescope: 'Telescope',
};
