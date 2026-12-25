// „Mașina mea”, fără DOM și fără three.js: schimbătorul, mersul, frâna, benzina și vaca de pe drum. Motorul e cel din `turatie.js`.
import { creeazaMotorul, LIMITA } from './turatie.js';

// `ritm`: cât de repede urcă turația; `ton`: cât de ascuțit sună; `far`, `stop`, `semnal`, `buson`, `teava`: locul lor pe model, în metri, pe partea dinspre noi.
// `parbriz`: marginea de jos și cea de sus [x, y], apoi jumătate din lățime. Ritmul și tonul sunt alese de noi, nu măsurate.
export const MASINI = [
  { fel: 'berlina', ritm: 1.25, ton: 1.12, fum: 1, motor: [1.3, 0.75], far: [2.03, 0.6, 0.62], stop: [-2.1, 0.7, 0.62], semnal: [1.98, 0.6, 0.78], buson: [-1.45, 0.78, 0.86], teava: [-2.15, 0.25, 0.45], parbriz: [[0.86, 0.84], [0.3, 1.15], 0.55] },
  { fel: 'bronco', ritm: 1, ton: 0.92, fum: 1.2, motor: [1.35, 0.95], far: [2.02, 0.86, 0.62], stop: [-2.02, 0.82, 0.82], semnal: [2.0, 0.62, 0.8], buson: [-1.5, 0.95, 0.98], teava: [-2.05, 0.35, 0.5], parbriz: [[0.74, 1.18], [0.5, 1.62], 0.62] },
  { fel: 'pompieri', ritm: 0.6, ton: 0.62, fum: 1.8, motor: [2.4, 1.0], far: [3.12, 0.8, 0.9], stop: [-3.5, 0.95, 1.0], semnal: [3.1, 0.98, 1.08], buson: [-2.2, 0.9, 1.2], teava: [-3.3, 0.4, 0.7], parbriz: [[3.08, 1.38], [2.99, 1.92], 0.95] },
];
export const TREPTE = ['P', 'R', 'N', 'D'];
export const PE_SECUNDA = 24 / LIMITA; // din turația roții în metri pe secundă: circa 85 km/h la capăt
const RAPORT = { D: 1, R: 3.2 }; // înapoi, roata merge de trei ori mai încet
const PLIN = 90, RALANTI = 420; // secunde cu un plin: cu pedala la podea, respectiv pe loc
const LOC_GOL = 2; // la câți metri de vacă se oprește

export function creeazaMasina({ ritm = 1 } = {}) {
  const M = creeazaMotorul();
  const m = {
    M, treapta: 'P', vrea: 'P', v: 0, drum: 0, benzina: 0.6, cald: 0, frana: 0,
    vaca: null, // câți metri mai sunt până la ea
    // Din mers, cutia nu trece înapoi sau în parcare: întâi se oprește mașina, apoi intră treapta.
    schimba(t) { m.vrea = t; if (t === 'N') m.treapta = t; },
    // Un motor cu cutie automată pornește doar în parcare sau la liber.
    start() { if (M.stare !== 'oprit') return; if (m.treapta !== 'N') m.schimba('P'); M.start(); },
    umple(cat) { m.benzina = Math.min(1, m.benzina + cat); if (m.benzina > 0 && M.lipsa) M.lipsa = null; },
    pas(s, gaz = 0, frana = 0) {
      const n = Math.max(1, Math.ceil(s * 120));
      for (let i = 0; i < n; i++) mic(s / n, gaz, frana);
      return m;
    },
  };
  function mic(h, gaz, frana) {
    if (m.vrea !== m.treapta) {
      const potrivit = m.v < 40 || (m.vrea === 'D' && m.sens > 0) || (m.vrea === 'R' && m.sens < 0);
      if (potrivit) m.treapta = m.vrea; else frana = Math.max(frana, 0.8);
    }
    // Mașina are grijă de vacă și singură: frânează cât trebuie ca să se oprească înaintea ei.
    if (m.vaca !== null && m.sens > 0 && m.v > 0) {
      const iute = m.v * PE_SECUNDA, loc = m.vaca - LOC_GOL;
      if (loc <= 0 || iute * iute > 2 * 6 * loc) frana = 1;
    }
    m.frana = frana;
    if (frana > 0.1) gaz = 0;
    const r = RAPORT[m.treapta];
    if (r && m.v < 1) m.sens = m.treapta === 'R' ? -1 : 1;
    const oprit = m.vaca !== null && m.treapta === 'D' && m.vaca <= LOC_GOL + 0.3;
    const trage = r && M.stare === 'pornit' && !oprit ? 1.5 * Math.max(0, M.n - m.v * r) * (M.n / LIMITA) ** 1.5 : 0;
    M.pas(h * ritm, gaz, (trage * 0.45) / ritm);
    const freaca = 3200 * frana * h + (m.treapta === 'P' ? 6000 * h : 0), inainte = m.v;
    m.v = Math.max(0, m.v + ((trage * ritm) / (r ?? 1) - 60 - 0.05 * m.v) * h - freaca);
    m.cald = Math.min(1, Math.max(0, m.cald + (frana ? (Math.min(freaca, inainte) * (inainte / LIMITA)) / 1900 : 0) - 0.12 * m.cald * h));
    const dx = m.sens * m.v * PE_SECUNDA * h;
    m.drum += dx;
    if (m.vaca !== null) m.vaca -= dx;
    if (M.stare === 'pornit') m.benzina = Math.max(0, m.benzina - h * (1 / RALANTI + M.gaze / PLIN));
    if (!m.benzina) M.lipsa = 'benzina';
  }
  m.sens = 1;
  return m;
}

// Ștergătorul: unghiul lamei la clipa `t`, dus și întors, de la culcat la aproape drept.
export const stergator = (t) => 0.06 + 1.75 * (0.5 - 0.5 * Math.cos(t * 3.6));
// Șterge lama, trecând de la `a0` la `a1`, stropul aflat la (z, sus) de axul ei?
export function sterge(z, sus, a0, a1, lung) {
  const d = Math.hypot(z, sus), a = Math.atan2(sus, z);
  return d < lung && a >= Math.min(a0, a1) - 0.05 && a <= Math.max(a0, a1) + 0.05;
}
