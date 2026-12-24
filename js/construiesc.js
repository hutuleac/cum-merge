// „Atelierul meu”: ce corpuri se pot face, cum stau ele și unde ajunge unul lăsat pe masă sau peste altele. Fără DOM, fără three.js.
import { TRASE, INVARTITE, PIRAMIDA } from './forme.js';

export const K = 0.6; // cât sunt micșorate corpurile din „Din plat în 3D”
export const MASA = { x: 2.5, fata: 1.5, spate: -1.9 }; // până unde ajunge mijlocul unui corp
export const CEL_MULT = 20, INALT = 6.2;

const R = TRASE.cerc.puncte[0][0], HC = TRASE.cerc.inalt, L3 = TRASE.triunghi.puncte[1][0], JOS3 = -TRASE.triunghi.puncte[0][1], H3 = JOS3 + TRASE.triunghi.puncte[2][1], LUNG = TRASE.triunghi.inalt;
const RV = INVARTITE.triunghi.profil[1][0], HV = INVARTITE.triunghi.profil[2][1], RB = Math.max(...INVARTITE.semicerc.profil.map(([x]) => x)), TUB = 0.3, RI = 0.75;
const S = Math.PI / 2;
// O poziție: `baza` = jumătățile amprentei [x, z] (sau `raza`, dacă e rotundă), `h` = înălțimea, `sus` și `jos` = jumătățile feței de deasupra, respectiv de dedesubt
// (0 = o linie sau un vârf). `rot` și `muta` culcă forma, `sfert` o întoarce apoi un sfert de tură.
const drept = (x, z, h, plus) => ({ baza: [x, z], h, sus: [x, z], jos: [x, z], ...plus });
const intors = (p) => ({ ...p, baza: [...p.baza].reverse(), sus: [...p.sus].reverse(), jos: [...p.jos].reverse(), sfert: 1 });
const [LX, LZ] = [TRASE.dreptunghi.puncte[1][0], TRASE.dreptunghi.puncte[2][1]], HD = TRASE.dreptunghi.inalt;
const cutie = drept(LX, LZ, HD), latura = TRASE.patrat.puncte[1][0];
const culcat = { baza: [HC / 2, R], h: 2 * R, sus: [HC / 2, 0], jos: [HC / 2, 0], rot: [0, 0, S], muta: [HC / 2, R, 0] };
const acoperis = { baza: [L3, LUNG / 2], h: H3, sus: [0, LUNG / 2], jos: [L3, LUNG / 2], rot: [S, 0, 0], muta: [0, JOS3, -LUNG / 2] };
const roata = { baza: [RI + TUB, TUB], h: 2 * (RI + TUB), sus: [0, 0], jos: [0, TUB / 2], rot: [S, 0, 0], muta: [0, RI + TUB, -TUB] };
const rotund = (raza, h, sus, jos) => ({ raza, baza: [raza, raza], h, sus: [sus, sus], jos: [jos, jos] });

// O atingere trece corpul în poziția următoare.
export const CORPURI = {
  cub: { fel: 'trage', forma: 'patrat', pozitii: [drept(latura, latura, TRASE.patrat.inalt)] },
  cutie: { fel: 'trage', forma: 'dreptunghi', pozitii: [cutie, intors(cutie), drept(HD / 2, LZ, 2 * LX, { rot: [0, 0, S], muta: [HD / 2, LX, 0] })] },
  cilindru: { fel: 'trage', forma: 'cerc', pozitii: [rotund(R, HC, R * 0.75, R * 0.75), culcat, intors(culcat)] },
  prisma: { fel: 'trage', forma: 'triunghi', pozitii: [rotund(L3 * 0.95, LUNG, 0.45, 0.45), acoperis, intors(acoperis)] },
  con: { fel: 'invarte', forma: 'triunghi', pozitii: [rotund(RV, HV, 0, RV * 0.75)] },
  minge: { fel: 'invarte', forma: 'semicerc', pozitii: [rotund(RB, 2 * RB, 0, 0)] },
  colac: { fel: 'invarte', forma: 'inel', pozitii: [rotund(RI + TUB, 2 * TUB, RI, RI), roata, intors(roata)] },
  piramida: { fel: 'pliaza', forma: 'stea', pozitii: [drept(PIRAMIDA.latura / 2, PIRAMIDA.latura / 2, PIRAMIDA.inalt, { sus: [0, 0] })] },
};
export const cum = (p) => CORPURI[p.f].pozitii[p.poz];
const inalt = (p) => cum(p).h * K;

// Colacul intră pe un con: tubul atinge panta. Pe minge și sub minge, tubul atinge sfera. Cât mai sus stă baza celui de deasupra.
const pePanta = (r, h) => h * (1 + TUB * Math.hypot(1 / r, 1 / h) - RI / r) - TUB, laSfera = Math.sqrt((RB + TUB) ** 2 - RI ** 2);
const CUIBURI = { 'colac:con': pePanta(RV, HV), 'colac:piramida': pePanta((PIRAMIDA.latura / 2) * Math.SQRT2, PIRAMIDA.inalt), 'colac:minge': RB + laSfera - TUB, 'minge:colac': TUB + laSfera - RB };
const cuib = (p, o) => (p.poz || o.poz ? undefined : CUIBURI[`${p.f}:${o.f}`]);
const intra = (p, o, aproape) => cuib(p, o) !== undefined && Math.hypot(p.x - o.x, p.z - o.z) < aproape;

// Se ating văzute de sus? Cele rotunde cu raza lor, restul ca dreptunghiuri.
const JOC = 0.02;
export function peste(p, o) {
  const a = cum(p), b = cum(o), dx = Math.abs(p.x - o.x), dz = Math.abs(p.z - o.z);
  if (a.raza && b.raza) return Math.hypot(dx, dz) < (a.raza + b.raza) * K - JOC;
  if (!a.raza && !b.raza) return dx < (a.baza[0] + b.baza[0]) * K - JOC && dz < (a.baza[1] + b.baza[1]) * K - JOC;
  const [c, d] = a.raza ? [a, b] : [b, a];
  return Math.hypot(Math.max(0, dx - d.baza[0] * K), Math.max(0, dz - d.baza[1] * K)) < c.raza * K - JOC;
}

// Punctul e în învelișul convex al colțurilor?
function inauntru(x, z, colturi) {
  const unghiuri = colturi.map(([a, b]) => Math.atan2(b - z, a - x)).sort((a, b) => a - b);
  return unghiuri.every((u, i) => (i + 1 < unghiuri.length ? unghiuri[i + 1] - u : unghiuri[0] + 2 * Math.PI - u) <= Math.PI + 1e-9);
}

// Cât de sus ajunge corpul lăsat în (x, z) și dacă stă acolo: mijlocul lui trebuie să fie între reazeme, iar reazemele destul de late.
const LAT = 0.09, PLUS = 0.02;
export function reazem(p, altele) {
  const sub = altele.filter((o) => peste(p, o));
  if (!sub.length) return { y: 0, sta: true };
  const susul = (o) => o.y + (intra(p, o, 0.05) ? cuib(p, o) * K : inalt(o)), y = Math.max(...sub.map(susul)), jos = cum(p).jos;
  const atinse = sub.filter((o) => susul(o) > y - 0.02);
  if (y + inalt(p) > INALT) return { y, sta: false };
  if (atinse.some((o) => intra(p, o, 0.05))) return { y, sta: true };
  const colturi = [];
  for (const o of atinse) {
    const { sus } = cum(o), [x, z] = [0, 1].map((i) => { const [a, b] = i ? [p.z, o.z] : [p.x, o.x]; return [Math.max(a - jos[i] * K, b - sus[i] * K), Math.min(a + jos[i] * K, b + sus[i] * K)]; });
    // O muchie pe altă muchie sau un vârf nu țin nimic pe direcția aceea, dar nici nu se cer una pe alta.
    if (x[1] < x[0] - PLUS || z[1] < z[0] - PLUS) continue;
    if ([0, 1].some((i) => !sus[i] && !jos[i])) continue;
    for (const a of [x[0] - PLUS, x[1] + PLUS]) for (const b of [z[0] - PLUS, z[1] + PLUS]) colturi.push([a, b]);
  }
  const lat = (i) => Math.max(...colturi.map((c) => c[i])) - Math.min(...colturi.map((c) => c[i])) - 2 * PLUS;
  return { y, sta: colturi.length > 0 && [0, 1].every((i) => lat(i) >= Math.min(LAT, 2 * jos[i] * K) - 1e-9) && inauntru(p.x, p.z, colturi) };
}

export const peMasa = (x, z) => ({ x: Math.max(-MASA.x, Math.min(MASA.x, x)), z: Math.max(MASA.spate, Math.min(MASA.fata, z)) });
// Cel mai apropiat loc gol de pe masă; null când nu mai e.
export function alaturi(p, altele) {
  if (!altele.some((o) => peste(p, o))) return { x: p.x, z: p.z };
  for (let r = 0.06; r < 6; r += 0.06) for (let i = 0; i < 32; i++) {
    // Întâi în lateral, apoi în față și în spate.
    const u = (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 16, q = { ...p, x: p.x + (p.x < 0 ? -1 : 1) * r * Math.cos(u), z: p.z + r * Math.sin(u) }, m = peMasa(q.x, q.z);
    if (m.x === q.x && m.z === q.z && !altele.some((o) => peste(q, o))) return m;
  }
  return null;
}

// Unde vine o formă doar atinsă: întâi locurile rărite, ca lucrurile să nu se înghesuie, apoi orice loc gol.
const RARE = [0.5, -1.4].flatMap((z) => [0, -1.75, 1.75].map((x) => ({ x, z })));
export const locNou = (f, altele) => RARE.find((l) => !altele.some((o) => peste({ f, poz: 0, ...l }, o))) ?? alaturi({ f, poz: 0, x: 0, z: 0.5 }, altele);

// Aproape de mijlocul celui de dedesubt, se așază chiar pe mijloc.
export function potrivit(p, altele) {
  const { y } = reazem(p, altele), sub = altele.filter((o) => peste(p, o) && (o.y + inalt(o) > y - 0.02 || intra(p, o, 0.35))).sort((a, b) => b.y - a.y);
  if (sub.length === 1 || (sub[0] && intra(p, sub[0], 0.35))) {
    const o = sub[0];
    if (intra(p, o, 0.35)) return { x: o.x, z: o.z };
    // Pe adâncime se greșește mai ușor din ochi, deci se iartă mai mult.
    return { x: Math.abs(p.x - o.x) < 0.2 ? o.x : p.x, z: Math.abs(p.z - o.z) < 0.35 ? o.z : p.z };
  }
  return { x: p.x, z: p.z };
}

// Așază toate corpurile, de jos în sus, după ce unul a venit, a plecat sau s-a culcat (`nou`, ultimul la aceeași înălțime).
// Întoarce [{ p, x, y, z, cade }]; `cade`: nu s-a ținut și a alunecat alături. Cine nu mai are loc lipsește din listă.
export function asazaToate(lista, nou) {
  const gata = [], cazute = [];
  for (const p of [...lista].sort((a, b) => a.y - b.y || (a === nou) - (b === nou))) {
    const r = reazem(p, gata);
    if (r.sta) gata.push({ ...p, p, y: r.y, cade: false }); else cazute.push(p);
  }
  for (const p of cazute) {
    const loc = alaturi(p, gata);
    if (loc) gata.push({ ...p, p, ...loc, y: 0, cade: true });
  }
  return gata.map(({ p, x, y, z, cade }) => ({ p, x, y, z, cade }));
}

// Unde arată degetul: raza de la ochi până la masă se oprește în primul corp, prelungit în sus cu `PESTE`, ca turnul să se nimerească și de deasupra lui.
const PESTE = 0.9;
export function tintit(ochi, masa, lista) {
  let bun = null, cel = 1;
  for (const o of lista) {
    const c = cum(o), min = [o.x - c.baza[0] * K, 0, o.z - c.baza[1] * K], max = [o.x + c.baza[0] * K, o.y + c.h * K + PESTE, o.z + c.baza[1] * K];
    let a = 0, b = 1;
    ['x', 'y', 'z'].forEach((k, i) => { const d = masa[k] - ochi[k] || 1e-9, u = (min[i] - ochi[k]) / d, v = (max[i] - ochi[k]) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); });
    if (a < b && a < cel) { cel = a; bun = { o, min, max }; }
  }
  if (!bun) return peMasa(masa.x, masa.z);
  const { o, min, max } = bun, t = (o.y + cum(o).h * K - ochi.y) / (masa.y - ochi.y), prinde = (k, i) => Math.max(min[i], Math.min(max[i], ochi[k] + (masa[k] - ochi[k]) * t));
  return peMasa(prinde('x', 0), prinde('z', 2));
}

export const varful = (lista) => Math.max(0, ...lista.map((p) => p.y + inalt(p)));
// Ce s-a salvat, curățat: doar corpuri care există, pe masă.
export function citita(salvat) {
  if (!Array.isArray(salvat)) return [];
  const bune = salvat.filter((p) => Object.hasOwn(CORPURI, p?.f) && CORPURI[p.f].pozitii[p.poz] && [p.x, p.y, p.z].every(Number.isFinite)).slice(0, CEL_MULT).map(({ f, poz, x, y, z }) => ({ f, poz, y, ...peMasa(x, z) }));
  return asazaToate(bune).map(({ p, x, y, z }) => ({ ...p, x, y, z }));
}
