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

export function ton(de, la) {
  if (ctx?.state !== 'running') return;
  const acum = ctx.currentTime;
  const osc = ctx.createOscillator(), vol = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(de, acum);
  osc.frequency.exponentialRampToValueAtTime(la, acum + 0.12);
  vol.gain.setValueAtTime(0.0001, acum);
  vol.gain.exponentialRampToValueAtTime(0.4, acum + 0.015);
  vol.gain.exponentialRampToValueAtTime(0.0001, acum + 0.3);
  osc.connect(vol).connect(ctx.destination);
  osc.start(acum);
  osc.stop(acum + 0.32);
}
