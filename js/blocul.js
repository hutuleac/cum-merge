// „Blocul meu”, fără DOM: ce se poate pune, câte etaje, unde încap lucrurile și cât crește macaraua. Măsurile sunt cele din `bloc.js`.
import { BLOC, nivel, MACARA } from './bloc.js';

export const CULORI = ['caramiziu', 'crem', 'albastru', 'verde'], LUCRURI = ['copac', 'tobogan', 'leagan', 'panou'];
export const CEL_MULT = 7, LUCRURI_MULT = 8;

const intre = (v, a, b) => Math.max(a, Math.min(b, v));
// În ce etaj e un punct aflat la înălțimea `y`; `null`, sub bloc sau peste el.
export const etajulLa = (y, n) => { const i = Math.floor((y - BLOC.sol) / BLOC.h); return i >= 0 && i < n ? i : null; };
// Între ce etaje intră unul ținut cu baza la `y`, când celelalte sunt `n`.
export const locIntre = (y, n) => intre(Math.round((y - BLOC.sol) / BLOC.h), 0, n);
export const insereaza = (lista, i, ce) => [...lista.slice(0, i), ce, ...lista.slice(i)];
// Brațul trece și peste un copac pus pe acoperiș.
export const tronsoanePentru = (n) => Math.ceil((nivel(n) + 2.8) / MACARA.tronson);

// ---- curtea și acoperișul ---- `sus`: pe acoperiș, unde `z` se măsoară de la mijlocul blocului.
const CURTE = { x: [-6.2, 6.2], z: [3.8, 6.2] }, ACOPERIS = { x: [-2.4, 1.2], z: [-0.9, 0.9] };
export const potrivit = ({ x, z, sus }) => { const l = sus ? ACOPERIS : CURTE; return { x: intre(x, ...l.x), z: intre(z, ...l.z), sus: !!sus }; };
const DISTANTA = 1.5, LOCURI = { jos: [4.6, -4.4, 1.6, -1.4, 6.2, -6.2, 3.1, 0.1, -2.9].map((x) => ({ x, z: 4.6, sus: false })), sus: [-0.6, -2.3, 1.1].map((x) => ({ x, z: 0, sus: true })) };
// Primul loc liber; panoul merge pe acoperiș, dacă există unul. Când toate sunt ocupate, primul, oricum.
export function locNou(f, lucruri, etaje) {
  const liber = (l) => !lucruri.some((q) => !!q.sus === l.sus && Math.hypot(q.x - l.x, q.z - l.z) < DISTANTA);
  return (f === 'panou' && etaje && LOCURI.sus.find(liber)) || LOCURI.jos.find(liber) || LOCURI.jos[0];
}

// Ce s-a salvat data trecută; ce nu se înțelege se lasă deoparte.
export function citit(salvat) {
  const lista = (l) => (Array.isArray(l) ? l : []);
  const etaje = lista(salvat?.etaje).filter((e) => CULORI.includes(e?.c)).slice(0, CEL_MULT).map((e) => ({ c: e.c, aprins: !!e.aprins }));
  const lucruri = lista(salvat?.lucruri).filter((q) => LUCRURI.includes(q?.f) && [q.x, q.z].every(Number.isFinite)).slice(0, LUCRURI_MULT)
    .map((q) => ({ f: q.f, ...potrivit({ ...q, sus: q.sus && etaje.length > 0 }) }));
  return { etaje, lucruri, noapte: !!salvat?.noapte };
}
