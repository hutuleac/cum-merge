// Rundele din „Proba pe rampă”. Fără DOM. Pe gheață mașina merge mult mai departe, pe nisip se oprește repede.
import { coboara } from './logica.js';

export const VARF = 100, BAZA = 200, JOS = VARF + BAZA; // unde începe și unde se termină panta
export const DRUMURI = { normal: 0.22, gheata: 0.12, nisip: 0.3 };
export const proba = (h, drum = 'normal') => coboara({ h, baza: BAZA, mu: DRUMURI[drum], g: 900 });
export const oprire = (p) => JOS + proba(p.h, p.drum).distanta;

const rampe = (drum, h, buna) => ({ piese: h.map((x) => ({ h: x, drum })), buna });
// Nu câștigă mereu cea mai înaltă. La ultima, rampa e aceeași și alegi drumul.
export const RUNDE = [
  rampe('normal', [80, 130, 180], 1), rampe('normal', [80, 130, 180], 2), { ...rampe('normal', [80, 130, 180], 0), cursa: true },
  rampe('gheata', [50, 75, 100], 0), rampe('nisip', [90, 140, 190], 1), rampe('normal', [100, 135, 170], 1),
  rampe('gheata', [45, 70, 95], 2),
  { piese: [{ h: 100, drum: 'nisip' }, { h: 100, drum: 'normal' }, { h: 100, drum: 'gheata' }], buna: 2, alegeDrumul: true },
];
