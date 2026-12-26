// Ce a ales copilul la casă și la bloc, pe materialele 3D. O culoare, două nuanțe: cea de bază și una mai închisă.
import { T, S, FLORI } from './santier.js';
import { alese } from '../alegeri.js';

const inchis = (c) => new T.Color(c).multiplyScalar(0.72), spreAlb = (c, k) => new T.Color(c).lerp(new T.Color('#ffffff'), k);
const PE = {
  acoperis: (c) => [[S.tigla, inchis(c)], [S.tigla2, new T.Color(c)]],
  usa: (c) => [[S.usa, inchis(c)], [S.usaPanou, new T.Color(c)]],
  flori: (c) => FLORI.map((m, i) => [m, spreAlb(c, [0, 0.35, 0.12, 0.55, 0.22][i])]),
  gard: (c) => [[S.gard, new T.Color(c)]],
  joaca: (c) => [[S.joaca, new T.Color(c)]],
};
const DINTAI = new Map(Object.values(PE).flatMap((f) => f('#ffffff')).map(([m]) => [m, m.color.clone()]));

export const vopsesteAles = (fel, c, durata = 0) => PE[fel]?.(c).forEach(([m, q]) => { if (durata) gsap.to(m.color, { r: q.r, g: q.g, b: q.b, duration: durata }); else m.color.copy(q); });
// Materialele sunt comune tuturor rundelor: la pornire revin la ale lor, apoi iau ce e ales.
export function vopsesteTot() {
  for (const [m, c] of DINTAI) { gsap.killTweensOf(m.color); m.color.copy(c); }
  for (const [fel, c] of Object.entries(alese())) vopsesteAles(fel, c);
}
