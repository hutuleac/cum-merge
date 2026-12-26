// „Runda pentru tata”: copilul pune casa, piedicile și lucrurile, iar harta se joacă apoi ca una din `HARTI`. Fără DOM.
// O piesă se așază doar dacă drumul se mai poate construi; altfel sare la cel mai apropiat loc bun sau înapoi. Deci nu iese niciodată o rundă fără rezolvare.
import { cale, stare } from './trasee.js';

export const COL = 8, LIN = 5;
export const FELURI = ['strada', 'sina', 'apa']; // mașină, tren, vapor
export const LUCRURI = ['cadou', 'minge', 'ursulet', 'mar', 'floare', 'capsuna'];
export const CEL_MULT = { copac: 10, balta: 8, rau: 2, pisica: 1, lucru: 4 };
export const UNELTE = Object.keys(CEL_MULT);
const RAZA = 1.6; // câte căsuțe se poate muta singură o piesă lăsată unde nu încape

export const goala = () => ({ fel: 'strada', col: COL, lin: LIN, start: { c: 0, l: 2, dir: 0 }, final: { c: 6, l: 2 }, balta: [], copaci: [], benzi: [], culege: [], obstacole: 2 });
const copie = (h) => structuredClone(h);
const LISTE = { copac: 'copaci', balta: 'balta', lucru: 'culege', rau: 'benzi' };

export const cate = (h, ce) => (ce === 'pisica' ? +!!h.pisica : h[LISTE[ce]].length);
export const maiSunt = (h, ce) => cate(h, ce) < CEL_MULT[ce];

// Ce e în căsuță: { ce, i } sau null. Râul ține toată coloana.
export function laLoc(h, c, l) {
  if (h.start.c === c && h.start.l === l) return { ce: 'garaj' };
  if (h.final.c === c && h.final.l === l) return { ce: 'casa' };
  if (h.pisica?.c === c && h.pisica.l === l) return { ce: 'pisica' };
  for (const ce of ['copac', 'balta', 'lucru']) { const i = h[LISTE[ce]].findIndex(([a, b]) => a === c && b === l); if (i >= 0) return { ce, i }; }
  const i = h.benzi.findIndex((b) => b.c === c);
  return i < 0 ? null : { ce: 'rau', i };
}

// Se poate juca până la capăt: drumul ajunge la casă, pe la pisică, și fiecare lucru se poate lua.
export function buna(h) {
  const drum = cale(h, []);
  return !!drum?.length && stare(h, drum).fel === 'gata' && h.culege.every(([c, l]) => cale({ ...h, pisica: { c, l } }, []));
}

// Harta cu piesa pusă chiar în căsuța aceea, sau null.
export function pune(h, ce, c, l, fel) {
  if (c < 0 || l < 0 || c >= COL || l >= LIN || (ce in CEL_MULT && !maiSunt(h, ce))) return null;
  const n = copie(h);
  if (ce === 'rau') {
    // Nu lipit de garaj, de margine sau de alt râu, și nu peste o piesă.
    if (c < 2 || c > COL - 2 || n.benzi.some((b) => Math.abs(b.c - c) < 2)) return null;
    for (let i = 0; i < LIN; i++) if (laLoc(n, c, i)) return null;
    n.benzi.push({ fel: 'rau', c });
  } else if (ce === 'garaj') {
    if (c || (laLoc(n, 0, l) && l !== n.start.l)) return null;
    n.start.l = l;
  } else {
    if (laLoc(n, c, l)) return null;
    if (ce === 'casa') n.final = { c, l };
    else if (ce === 'pisica') n.pisica = { c, l };
    else if (ce === 'lucru') n.culege.push([c, l, fel ?? LUCRURI.find((f) => !n.culege.some((q) => q[2] === f))]);
    else n[LISTE[ce]].push([c, l]);
  }
  return buna(n) ? n : null;
}

export function scoate(h, { ce, i }) {
  const n = copie(h);
  if (ce === 'pisica') delete n.pisica;
  else if (ce in LISTE) n[LISTE[ce]].splice(i, 1);
  return n; // casa și garajul rămân mereu
}

const toate = Array.from({ length: COL * LIN }, (_, i) => [i % COL, Math.floor(i / COL)]);
// Lăsată cu degetul în (x, y), măsurat în căsuțe: în locul acela sau în cel mai apropiat bun. Null, dacă nu e niciunul aproape.
export function puneAproape(h, ce, x, y, fel) {
  const dist = ([c, l]) => (ce === 'rau' ? Math.abs(c + 0.5 - x) : ce === 'garaj' ? Math.abs(l + 0.5 - y) : Math.hypot(c + 0.5 - x, l + 0.5 - y));
  for (const [c, l] of toate.filter((q) => dist(q) <= RAZA).sort((a, b) => dist(a) - dist(b))) { const n = pune(h, ce, c, l, fel); if (n) return n; }
  return null;
}
// Atinsă, piesa își găsește singură un loc.
export function puneUndeva(h, ce, rnd = Math.random) {
  const libere = [...toate];
  while (libere.length) { const [[c, l]] = libere.splice(Math.floor(rnd() * libere.length), 1), n = pune(h, ce, c, l); if (n) return n; }
  return null;
}
// O piesă de pe hartă, luată și lăsată în altă parte; `null` dacă nu încape acolo.
export function muta(h, piesa, x, y) {
  const fel = piesa.ce === 'lucru' ? h.culege[piesa.i][2] : undefined;
  return puneAproape(scoate(h, piesa), piesa.ce, x, y, fel);
}

export const altVehicul = (h) => ({ ...copie(h), fel: FELURI[(FELURI.indexOf(h.fel) + 1) % FELURI.length] });

// Așa cum o cere jocul. La vapor, râul devine șosea cu pod care se ridică, iar bălțile, copaci.
export function deJucat(h) {
  const n = copie(h);
  if (n.fel === 'apa') { n.benzi = n.benzi.map((b) => ({ ...b, fel: 'sosea' })); n.copaci.push(...n.balta); n.balta = []; }
  if (!n.culege.length) delete n.culege;
  return n;
}

// Harta salvată, pusă la loc piesă cu piesă: ce nu mai e bun se pierde, restul rămâne.
export function citita(date) {
  let h = goala();
  if (!date || typeof date !== 'object') return h;
  const incearca = (...a) => { h = pune(h, ...a) ?? h; }, lista = (l) => (Array.isArray(l) ? l.filter(Array.isArray) : []), nr = Number.isInteger;
  if (FELURI.includes(date.fel)) h.fel = date.fel;
  if (nr(date.start?.l) && nr(date.final?.c) && nr(date.final?.l)) { const n = { ...copie(h), start: { c: 0, l: date.start.l, dir: 0 }, final: { c: date.final.c, l: date.final.l } }; if (date.start.l >= 0 && date.start.l < LIN && n.final.c >= 0 && n.final.c < COL && n.final.l >= 0 && n.final.l < LIN && (n.final.c || n.final.l !== n.start.l) && buna(n)) h = n; }
  for (const b of Array.isArray(date.benzi) ? date.benzi : []) if (nr(b?.c)) incearca('rau', b.c, 0);
  for (const [ce, l] of [['copac', date.copaci], ['balta', date.balta]]) for (const [c, r] of lista(l)) if (nr(c) && nr(r)) incearca(ce, c, r);
  if (nr(date.pisica?.c) && nr(date.pisica?.l)) incearca('pisica', date.pisica.c, date.pisica.l);
  for (const [c, r, fel] of lista(date.culege)) if (nr(c) && nr(r) && LUCRURI.includes(fel) && !h.culege.some((q) => q[2] === fel)) incearca('lucru', c, r, fel);
  return h;
}
