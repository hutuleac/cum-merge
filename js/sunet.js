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
  incarcaMostre();
}

// Volumul întregului joc, voce și sunete, de la 0 (mut) la 1. Se ține minte pe dispozitiv.
const CHEIE = 'cum-merge-sunet';
let nivel = 1, general;
export function volum(unde = globalThis.localStorage) {
  try { const v = parseFloat(unde.getItem(CHEIE)); return v >= 0 && v <= 1 ? v : 1; } catch { return nivel; }
}
export function puneVolumul(v, unde = globalThis.localStorage) {
  nivel = v < 0.04 ? 0 : Math.min(1, v);
  try { unde.setItem(CHEIE, nivel); } catch { /* rămâne doar până la închidere */ }
  if (ctx) difuzor().gain.setTargetAtTime(taria(nivel), ctx.currentTime, 0.02);
  return nivel;
}
const taria = (v) => v * v; // urechea aude jumătatea abia pe la un sfert din putere
function difuzor() {
  if (!general) { general = ctx.createGain(); general.gain.value = taria(volum()); general.connect(ctx.destination); }
  return general;
}

// Toate sunetele trec pe aici, ca să se audă mai încet cât vorbește vocea.
let iesire;
function magistrala() {
  if (!iesire) { iesire = ctx.createGain(); iesire.connect(difuzor()); }
  return iesire;
}

// Câte variante are fiecare sunet înregistrat: sunete/<fel>-<n>.m4a. Sursele sunt în sunete/SURSE.md.
export const MOSTRE = {
  ia: 7, prinde: 8, pistol: 4, boing: 9, buf: 4, claxon: 13, claxonMare: 5, vapor: 8, sonerie: 3, vruum: 7, camion: 5, porneste: 6, nupleaca: 1, aer: 1,
  scrasnet: 6, pleosc: 7, fas: 3, tuse: 5, stranut: 3, tren: 7, treceTren: 2, treceMasina: 6, racheta: 1, broasca: 4, ciripit: 4,
  hihi: 5, sus: 4, jos: 7, scartie: 3, bravo: 8, lemn: 7, poc: 4, pompa: 4, mac: 4,
  vaca: 3, porc: 4, gaina: 3, iepure: 2,
};
const mostre = new Map(), ultimaMostra = {}, cand = {};
let seIncarca = false;
// Ce s-a auzit, pentru probe: `globalThis.JURNAL_SUNET = []` înainte de pornire.
const jurnal = globalThis.JURNAL_SUNET;

// Pe rând, câte patru, după ce jocul a pornit. Până se încarcă, se aude varianta din calcule.
function incarcaMostre() {
  if (seIncarca) return;
  seIncarca = true;
  const deLuat = Object.entries(MOSTRE).flatMap(([fel, n]) => Array.from({ length: n }, (_, i) => [i, fel])).sort((a, b) => a[0] - b[0]);
  const urmatoarea = async () => {
    for (let q = deLuat.shift(); q; q = deLuat.shift()) {
      const [i, fel] = q, b = await incarca(`sunete/${fel}-${i + 1}.m4a`).catch(() => null);
      if (b) mostre.set(fel, [...(mostre.get(fel) ?? []), b]);
    }
  };
  for (let k = 0; k < 4; k++) urmatoarea();
  for (const fel of ['motor', 'apa']) incarca(`sunete/bucla-${fel}.wav`).then((b) => { if (b) BUCLE[fel].mostra = b; }).catch(() => {});
}

// Ce se aude acum din înregistrări: la schimbarea rundei se stinge, ca fluierul trenului să nu treacă peste mașina următoare.
const seAud = new Set();
function stinge({ s, vol }, cand, cat) {
  vol.gain.setTargetAtTime(0, cand, cat / 3);
  s.stop(cand + cat * 2);
}

// O variantă la întâmplare, alta decât cea dinainte. `rar`: câte secunde trec cel puțin între două la fel.
// `durata`: cât ține mișcarea; sunetul se stinge odată cu ea.
function mostra(fel, altfel, { rar = 0.07, viteza = 1, durata } = {}) {
  if (ctx?.state !== 'running') return;
  const t = ctx.currentTime, lista = mostre.get(fel);
  if (t - (cand[fel] ?? -9) < rar) return;
  cand[fel] = t;
  if (!lista) { altfel?.(); return; }
  let i = Math.floor(Math.random() * lista.length);
  if (i === ultimaMostra[fel]) i = (i + 1) % lista.length;
  ultimaMostra[fel] = i;
  const s = ctx.createBufferSource();
  s.buffer = lista[i];
  s.playbackRate.value = viteza * (0.96 + Math.random() * 0.08);
  const vol = ctx.createGain(), una = { s, vol };
  s.connect(vol).connect(magistrala());
  s.onended = () => { seAud.delete(una); vol.disconnect(); };
  s.start();
  jurnal?.push({ fel, i: i + 1 });
  seAud.add(una);
  if (durata < s.buffer.duration) stinge(una, t + durata, 0.3);
}
const unul = (...f) => f[Math.floor(Math.random() * f.length)]();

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
  osc.connect(vol).connect(magistrala());
  osc.start(t);
  osc.stop(t + durata + 0.02);
}

export const ia = () => mostra('ia', () => nota('triangle', 440, 560, 0.3, 0.2));
export const prinde = () => mostra('prinde', () => { nota('triangle', 300, 180, 0.4, 0.15); nota('triangle', 520, 700, 0.3, 0.2, 0.1); });
export const buf = () => mostra('buf', () => nota('sine', 130, 45, 0.6, 0.18));
export const vruum = (durata) => mostra('vruum', () => { nota('sawtooth', 60, 190, 0.06, 1.1); nota('sawtooth', 91, 288, 0.035, 1.1); suflu('lowpass', 200, 900, 0.12, 1.1); }, { rar: 0.35, durata });
export const pleosc = () => mostra('pleosc', () => { nota('sine', 700, 160, 0.4, 0.22); nota('sine', 300, 900, 0.25, 0.18, 0.16); });
export const fas = () => mostra('fas', () => { suflu('bandpass', 5200, 1500, 0.3, 0.8); nota('triangle', 500, 120, 0.12, 0.7); }, { rar: 0.35 });
export const tuse = () => mostra('tuse', () => { for (const i of [0, 0.22, 0.44]) nota('sawtooth', 95, 60, 0.1, 0.14, i); }, { rar: 0.35 });
export const tren = () => mostra('tren', () => { nota('triangle', 660, 650, 0.2, 0.3); nota('triangle', 880, 870, 0.2, 0.5, 0.32); }, { rar: 0.35 });
export const pistol = () => mostra('pistol', () => { for (let i = 0; i < 7; i++) nota('square', 150, 120, 0.05, 0.03, i * 0.045); suflu('bandpass', 1800, 2600, 0.12, 0.34); }, { rar: 0.12 });
export const lemn = () => mostra('lemn', () => { nota('triangle', 420, 210, 0.4, 0.07); nota('triangle', 310, 160, 0.3, 0.08, 0.06); });
// O notă scurtă, curată: ritmul convoiului.
export const ton = (hz) => nota('triangle', hz, hz * 0.995, 0.3, 0.3);
export const poc = () => mostra('poc', () => { nota('sine', 170, 42, 0.6, 0.2); suflu('lowpass', 1600, 200, 0.3, 0.16); });
export const pompa = () => mostra('pompa', () => { suflu('bandpass', 700, 2600, 0.35, 0.28); nota('sine', 150, 80, 0.3, 0.1, 0.22); });
export const mac = () => mostra('mac', () => { for (const i of [0, 0.2]) { nota('sawtooth', 430, 260, 0.09, 0.13, i); nota('square', 640, 420, 0.03, 0.12, i); } });
export const ciripit = () => mostra('ciripit', () => { for (const i of [0, 0.12, 0.3]) nota('sine', 2300, 3300, 0.08, 0.09, i); });
export const hihi = () => mostra('hihi', () => { for (let i = 0; i < 4; i++) nota('triangle', 560 + 60 * (i % 2), 420, 0.16, 0.09, i * 0.12); }, { rar: 0.35 });
// Doar claxoane de mașină. Cine nu e mașină are claxonul lui: `js/glas.js`.
export const claxon = () => mostra('claxon', () => { nota('square', 392, 388, 0.05, 0.16); nota('square', 494, 490, 0.05, 0.16); }, { rar: 0.2 });
// Camion, autobuz, pompieri: trompa cu aer.
export const claxonMare = () => mostra('claxonMare', () => { nota('sawtooth', 233, 231, 0.07, 0.6); nota('sawtooth', 294, 291, 0.07, 0.6); }, { rar: 0.4 });
export const vapor = () => mostra('vapor', () => { nota('sawtooth', 98, 96, 0.12, 1.4); nota('sawtooth', 147, 145, 0.08, 1.4); }, { rar: 0.4 });
// Liftul a ajuns; cineva vrea să coboare din autobuz.
export const sonerie = () => mostra('sonerie', clopot, { rar: 0.2 });
export const camion = (durata) => mostra('camion', vruum, { rar: 0.5, durata });
export const aer = () => mostra('aer', frane, { rar: 0.3 });
const nupleaca = () => mostra('nupleaca', tuse, { rar: 1 });
export const boing = () => mostra('boing', () => { nota('sine', 160, 420, 0.4, 0.12); nota('sine', 420, 180, 0.3, 0.2, 0.12); });
export const stranut = () => mostra('stranut', tuse, { rar: 1 });
export const porneste = () => mostra('porneste', vruum, { rar: 0.5 });
export const scrasnet = () => mostra('scrasnet', frane, { rar: 0.5 });
export const vaca = () => mostra('vaca', () => nota('sawtooth', 150, 105, 0.12, 0.9), { rar: 0.6 });
export const porc = () => mostra('porc', () => nota('sawtooth', 170, 95, 0.1, 0.25), { rar: 0.4 });
export const gaina = () => mostra('gaina', () => { for (let i = 0; i < 3; i++) nota('triangle', 620, 420, 0.09, 0.08, i * 0.16); }, { rar: 0.5 });
// Iepurele nu prea are glas: se aude cum ronțăie.
export const iepure = () => mostra('iepure', () => poc(), { rar: 0.6 });
export const oaie = () => { for (let i = 0; i < 7; i++) nota('sawtooth', 350 - 9 * i, 318 - 9 * i, 0.07, 0.09, i * 0.075); };
export const broasca = () => mostra('broasca', mac);
export const sus = () => mostra('sus', () => nota('sine', 500, 1500, 0.2, 0.4));
export const jos = () => mostra('jos', () => nota('sine', 1400, 300, 0.2, 0.6));
export const scartie = () => mostra('scartie', cioc);
export const treceTren = () => mostra('treceTren', pufait, { rar: 1 });
export const treceMasina = () => mostra('treceMasina', () => suflu('bandpass', 1400, 500, 0.3, 0.9), { rar: 0.25 });
export const racheta = () => { mostra('racheta', undefined, { rar: 1 }); suflu('lowpass', 400, 2400, 0.3, 2.6); };
export const bravo = () => mostra('bravo', () => { for (const [i, f] of [523, 659, 784, 1047].entries()) nota('triangle', f, f, 0.25, 0.25, i * 0.12); }, { rar: 1 });
// Motorul care nu pornește: demarorul se chinuie, tușește, strănută sau râgâie.
export const nuPorneste = () => unul(nupleaca, tuse, tuse, stranut);

export const frane = () => suflu('highpass', 2500, 5000, 0.12, 0.45);
export const cioc = () => nota('triangle', 240, 150, 0.12, 0.05);
export const pufait = () => suflu('lowpass', 1300, 350, 0.22, 0.14);
export const clopot = () => { nota('sine', 1180, 1170, 0.14, 0.4); nota('sine', 1770, 1760, 0.07, 0.3); };
export const clic = () => nota('square', 1500, 900, 0.05, 0.03);
export const zap = () => { nota('square', 1900, 300, 0.05, 0.12); suflu('highpass', 6000, 3000, 0.15, 0.12); };
// Claxonul într-un tunel: se întoarce de trei ori, tot mai slab.
export const ecou = () => { for (const i of [0, 1, 2, 3]) { nota('square', 392, 388, 0.05 / 2 ** i, 0.16, i * 0.24); nota('square', 494, 490, 0.05 / 2 ** i, 0.16, i * 0.24); } };
export const claxonSlab = () => nota('square', 300, 150, 0.03, 0.5);
export const lumina = () => nota('sine', 700, 1400, 0.15, 0.25);

let zgomot;
// Zgomot trecut printr-un filtru care alunecă între două frecvențe: aer, abur, apă.
function suflu(filtru, de, la, volum, durata) {
  if (ctx?.state !== 'running') return;
  const t = ctx.currentTime, sursa = susur(), f = ctx.createBiquadFilter(), vol = ctx.createGain();
  f.type = filtru;
  f.frequency.setValueAtTime(de, t);
  f.frequency.exponentialRampToValueAtTime(la, t + durata);
  vol.gain.setValueAtTime(0.0001, t);
  vol.gain.exponentialRampToValueAtTime(volum, t + 0.02);
  vol.gain.exponentialRampToValueAtTime(0.0001, t + durata);
  sursa.connect(f).connect(vol).connect(magistrala());
  sursa.start(t);
  sursa.stop(t + durata + 0.02);
}

function susur() {
  if (!zgomot) {
    zgomot = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = zgomot.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource();
  s.buffer = zgomot;
  s.loop = true;
  return s;
}

// Sunete care țin cât se mișcă ceva. Se sting singure dacă nu mai primesc viteză (0…1).
const BUCLE = {
  motor: { surse: [['sawtooth', 48, 130], ['sawtooth', 73, 197]], filtru: 'lowpass', taie: 750, volum: 0.09 },
  // Liftul: motor electric în perete, moale, la fel la urcat și la coborât.
  lift: { surse: [['sine', 96, 150], ['triangle', 192, 300]], filtru: 'lowpass', taie: 700, volum: 0.09 },
  electric: { surse: [['sine', 180, 720], ['triangle', 362, 1452]], filtru: 'lowpass', taie: 2600, volum: 0.05 },
  // Demarorul: un motoraș electric care se îngreunează la fiecare compresie. Turbina: un fluierat subțire, plus aerul tras prin filtru.
  demaror: { surse: [['sawtooth', 70, 150], ['square', 210, 450]], filtru: 'lowpass', taie: 900, volum: 0.11 },
  turbina: { surse: [['sine', 1500, 6800], ['sine', 1512, 6850]], filtru: 'lowpass', taie: 9000, volum: 0.014 },
  aspira: { filtru: 'bandpass', taie: 900, volum: 0.16 },
  placute: { filtru: 'bandpass', taie: 2700, volum: 0.13 },
  sirena: { surse: [['triangle', 200, 960]], filtru: 'lowpass', taie: 3000, volum: 0.05 },
  rulare: { filtru: 'lowpass', taie: 420, volum: 0.3 },
  apa: { filtru: 'bandpass', taie: 1100, volum: 0.3 },
};
const pornite = new Map();

function inregistrata(buffer) {
  const s = ctx.createBufferSource();
  s.buffer = buffer;
  s.loop = true;
  return s;
}

// `ton`: același motor, mai gros (camion) sau mai subțire.
export function bucla(fel, viteza, ton = 1) {
  if (ctx?.state !== 'running') return;
  const b = BUCLE[fel], t = ctx.currentTime;
  if (!pornite.has(fel)) {
    jurnal?.push({ fel, bucla: true });
    const vol = ctx.createGain(), f = ctx.createBiquadFilter();
    vol.gain.value = 0;
    f.type = b.filtru;
    f.frequency.value = b.mostra ? 6000 : b.taie;
    if (b.mostra) f.type = 'lowpass';
    f.connect(vol).connect(magistrala());
    const surse = b.mostra ? [inregistrata(b.mostra)] : b.surse ? b.surse.map(([tip]) => { const o = ctx.createOscillator(); o.type = tip; return o; }) : [susur()];
    surse.forEach((s) => { s.connect(f); s.start(); });
    pornite.set(fel, { surse, vol, areMostra: !!b.mostra });
  }
  const { surse, vol, areMostra } = pornite.get(fel);
  if (areMostra) { if (b.surse) surse[0].playbackRate.setTargetAtTime((0.75 + 1.25 * viteza) * ton, t, 0.05); }
  else b.surse?.forEach(([, jos, sus], i) => surse[i].frequency.setTargetAtTime((jos + (sus - jos) * viteza) * ton, t, 0.05));
  vol.gain.cancelScheduledValues(t);
  vol.gain.setTargetAtTime(b.volum * Math.min(1, 0.35 + viteza), t, 0.04);
  vol.gain.setTargetAtTime(0, t + 0.12, 0.08);
}

export function opresteTot() {
  for (const una of seAud) stinge(una, ctx.currentTime, 0.15);
  seAud.clear();
  for (const { surse, vol } of pornite.values()) { surse.forEach((s) => s.stop()); vol.disconnect(); }
  pornite.clear();
}

export async function incarca(url, signal) {
  const r = await fetch(url, { signal });
  return r.ok ? ctx.decodeAudioData(await r.arrayBuffer()) : null;
}

export function canta(buffer) {
  if (ctx?.state !== 'running') return null;
  const sursa = ctx.createBufferSource();
  sursa.buffer = buffer;
  sursa.connect(difuzor());
  sursa.start();
  // Cât vorbește vocea, restul se aude mai încet.
  const { gain } = magistrala();
  gain.cancelScheduledValues(ctx.currentTime);
  gain.setTargetAtTime(0.35, ctx.currentTime, 0.05);
  gain.setTargetAtTime(1, ctx.currentTime + buffer.duration, 0.1);
  return sursa;
}
