let ctx;

// Se cheamă la ridicarea degetului: Safari nu pornește sunetul la simpla apăsare.
// Repornește și sunetul oprit de blocarea ecranului.
export async function deblocheaza() {
  if (!ctx) {
    // Altfel, modul silențios al iPad-ului oprește Web Audio.
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (ctx.state !== 'running') await ctx.resume();
}

function nota(tip, de, la, volum, durata, intarziere = 0) {
  if (ctx?.state !== 'running') return;
  const t = ctx.currentTime + intarziere;
  const osc = ctx.createOscillator(), vol = ctx.createGain();
  osc.type = tip;
  osc.frequency.setValueAtTime(de, t);
  osc.frequency.exponentialRampToValueAtTime(la, t + durata);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.exponentialRampToValueAtTime(volum, t + 0.015);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  osc.connect(vol).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + durata + 0.02);
}

export const ia = () => nota('triangle', 440, 560, 0.3, 0.2);
export const prinde = () => { nota('triangle', 300, 180, 0.4, 0.15); nota('triangle', 520, 700, 0.3, 0.2, 0.1); };
export const buf = () => nota('sine', 130, 45, 0.6, 0.18);
export const claxon = () => { nota('square', 392, 388, 0.05, 0.16); nota('square', 494, 490, 0.05, 0.16); };
export const vruum = () => nota('sawtooth', 70, 210, 0.08, 1.1);
export const pleosc = () => { nota('sine', 700, 160, 0.4, 0.22); nota('sine', 300, 900, 0.25, 0.18, 0.16); };
export const fas = () => nota('triangle', 900, 120, 0.25, 0.7);
export const tuse = () => { for (const i of [0, 0.22, 0.44]) nota('sawtooth', 95, 60, 0.1, 0.14, i); };
export const tren = () => { nota('triangle', 660, 650, 0.2, 0.3); nota('triangle', 880, 870, 0.2, 0.5, 0.32); };

export async function incarca(url) {
  const r = await fetch(url);
  return r.ok ? ctx.decodeAudioData(await r.arrayBuffer()) : null;
}

export function canta(buffer) {
  if (ctx?.state !== 'running') return null;
  const sursa = ctx.createBufferSource();
  sursa.buffer = buffer;
  sursa.connect(ctx.destination);
  sursa.start();
  return sursa;
}
