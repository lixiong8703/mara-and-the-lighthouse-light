// Tiny synthesised sounds (WebAudio oscillators, no audio files, no network).
// The audio context is created on the first user gesture, so it never blocks loading.
let context = null;

function ensureContext() {
  if (context) return context;
  try {
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  } catch {
    return null;
  }
  return context;
}

function blip(frequency, seconds, type, gainValue, when = 0) {
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') void ctx.resume();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(gainValue, ctx.currentTime + when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + seconds);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(ctx.currentTime + when);
    oscillator.stop(ctx.currentTime + when + seconds + 0.05);
  } catch {
    // Sound is decoration: a failure here must never break the game.
  }
}

export function createSound() {
  return {
    /** A soft click for picking things up and pressing buttons. */
    click() {
      blip(660, 0.09, 'sine', 0.08);
    },
    /** A warm two-note chime when a puzzle step is solved. */
    solve() {
      blip(523.25, 0.22, 'triangle', 0.1);
      blip(783.99, 0.3, 'triangle', 0.1, 0.14);
    },
    /** The lamp waking: a rising arpeggio as the light comes back. */
    lampLit() {
      blip(392, 0.25, 'triangle', 0.1);
      blip(523.25, 0.25, 'triangle', 0.1, 0.12);
      blip(659.25, 0.3, 'triangle', 0.1, 0.24);
      blip(783.99, 0.45, 'sine', 0.12, 0.38);
    },
  };
}
