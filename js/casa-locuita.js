// Casa locuită, fără DOM: soarele de pe acoperiș, ce duce bateria, căldura, plantele, gardul și mașina electrică (rundele 13–20).
import { CASA, ETAJ } from './santier.js';
import { COROANA, umbraLa } from './bloc.js';

// ---- soarele pe acoperiș ---- `RAZA` = încotro e soarele, văzut de pe casă. Copacul mare îi ia lumina unui singur loc din față.
export const RAZA = { x: 0.8, y: 0.45, z: 0.9 };
export const COPAC = { x: 5.5, y: 8.2, z: 4.4, r: 1.15 };
// Cât de departe trece raza care vine spre punctul `p` de mijlocul coroanei.
export function departeDeCopac(p) {
  const l = Math.hypot(RAZA.x, RAZA.y, RAZA.z), d = [RAZA.x / l, RAZA.y / l, RAZA.z / l], c = [COPAC.x - p.x, COPAC.y - p.y, COPAC.z - p.z], t = c[0] * d[0] + c[1] * d[1] + c[2] * d[2];
  return t < 0 ? Infinity : Math.hypot(c[0] - d[0] * t, c[1] - d[1] * t, c[2] - d[2] * t);
}
export const umbritDeCopac = (p) => departeDeCopac(p) < COPAC.r;
// Locurile de pe panta din față, de la stânga; ultimul e în umbra copacului.
export const LOC_PANOU = [-2.7, -0.95, 0.8, 2.7];

// ---- ce duce bateria ---- Câte celule cere fiecare lucru cât merge; bateria are trei.
export const CELULE = 3, APARATE = { bec: 1, frigider: 1, televizor: 1, cuptor: 2 };
export const consum = (pornite) => pornite.reduce((s, f) => s + APARATE[f], 0);
export const TELURI = { trei: { cate: 3, cu: null }, cuptor: { cate: 2, cu: 'cuptor' } };
export const eGata = (pornite, { cate, cu }) => consum(pornite) <= CELULE && pornite.length >= cate && (!cu || pornite.includes(cu));
// Ce buton să apese „?”: spre cea mai apropiată combinație bună, întâi stinge, apoi aprinde.
export function pasConsum(pornite, tel) {
  const nume = Object.keys(APARATE), toate = Array.from({ length: 2 ** nume.length }, (_, m) => nume.filter((_, i) => m & (2 ** i))).filter((l) => eGata(l, tel)), diferit = (l) => nume.filter((f) => l.includes(f) !== pornite.includes(f));
  const d = diferit(toate.sort((a, b) => diferit(a).length - diferit(b).length)[0]);
  return d.find((f) => pornite.includes(f)) ?? d[0];
}

// ---- căldura ---- Pompa e afară; în fiecare cameră e un calorifer. Țeava trece pe la toate și se întoarce la pompă.
export const POMPA = { x: 7.3, y: 0.75 };
export const CALORIFERE = [{ id: 'camera', x: 1.9, y: CASA.podea + 0.42 }, { id: 'bucatarie', x: -1.9, y: CASA.podea + 0.42 }, { id: 'dormitor', x: 1.9, y: ETAJ + 0.42 }, { id: 'baie', x: -1.9, y: ETAJ + 0.42 }];
// Ce se întâmplă când țeava ajunge la `id`, dacă a trecut deja prin `prin`.
export const urmareTeava = (prin, id) => (id === 'pompa' ? (prin.length === CALORIFERE.length ? 'bun' : prin.length ? 'rece' : 'nimic') : prin.includes(id) ? 'nimic' : 'camera');
// Drumul dintre două puncte: pe orizontală la înălțimea celui dintâi, apoi pe verticală, pe lângă perete.
export const cotitura = (a, b) => (Math.abs(a.y - b.y) < 0.4 ? [a, b] : [a, { x: b.x + (b.x > 0 ? 0.75 : -0.75), y: a.y }, { x: b.x + (b.x > 0 ? 0.75 : -0.75), y: b.y }, b]);

// ---- plantele ---- Pomii mici din grădină fac umbră în două straturi; celelalte două stau la soare.
export const POMISORI = [{ x: -4.3, z: 6 }, { x: -6.5, z: 6 }];
export const STRATURI_FLORI = [...POMISORI.map((c) => umbraLa(c, COROANA.h)), { x: 0.1, z: 5.6 }, { x: 2, z: 5.6 }];
export const PLANTE = [{ fel: 'floarea', soare: true }, { fel: 'feriga', soare: false }, { fel: 'rosii', soare: true }, { fel: 'ciuperci', soare: false }];

// ---- gardul ---- S = stâlp, P = panou, G = poarta, în dreptul aleii. Un panou stă numai între doi stâlpi.
export const GARD_CASA = 'SPSGSPSPS', LAT_GARD = { S: 0, P: 1.9, G: 1.6 }, POARTA_X = -1.85;
export const locGard = (i) => { const pana = (n) => [...GARD_CASA.slice(0, n)].reduce((s, c) => s + LAT_GARD[c], 0), k = GARD_CASA.indexOf('G'); return POARTA_X + pana(i) + LAT_GARD[GARD_CASA[i]] / 2 - pana(k) - LAT_GARD.G / 2; };

// ---- mașina electrică ---- De unde vine curentul: pe soare, din panouri, cât timp bateria e goală; noaptea și pe ploaie, din baterie.
export const INCARCARI = [{ vreme: 'zi', plina: false }, { vreme: 'noapte', plina: true }, { vreme: 'ploaie', plina: true }];
export const areCurent = ({ vreme, plina }, de) => (de === 'panouri' ? vreme === 'zi' : plina);

// ---- o zi în casă ----
export const ZILE_CASA = [{ incarcare: 0, tel: 'trei' }, { incarcare: 2, tel: 'cuptor' }, { incarcare: 0, tel: 'cuptor' }, { incarcare: 2, tel: 'trei' }];
