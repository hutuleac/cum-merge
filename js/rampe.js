// Rundele din „Proba pe rampă”. Fără DOM. Pe gheață mașina merge mult mai departe, pe nisip se oprește repede.
import { coboara } from './logica.js';
import { peDrum } from './roata.js';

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
  // Se schimbă și rampa, și drumul: întâi câștigă cea mai joasă, pe gheață, apoi una înaltă, pe nisip.
  { piese: [{ h: 180, drum: 'nisip' }, { h: 100, drum: 'gheata' }, { h: 100, drum: 'normal' }], buna: 1, amandoua: true },
  { piese: [{ h: 180, drum: 'normal' }, { h: 80, drum: 'gheata' }, { h: 160, drum: 'nisip' }], buna: 2, amandoua: true },
  // De aici, probele din js/rampa-probe.js. `bun` e înălțimea pe care o pune „?”.
  { fel: 'ridica', drum: 'normal', tinta: 640, bun: 119 }, { fel: 'ridica', drum: 'nisip', tinta: 640, bun: 162 },
  { fel: 'plina', h: 130, locuri: [450, 100 + 130 / 0.22, 932], buna: 1 },
  { fel: 'deal', piese: [70, 110, 175], buna: 2 },
  { fel: 'sari', h: 175, piese: ['plata', 'buna', 'abrupta'], buna: 1 },
  { fel: 'sari-steag', tinta: 1110, bun: 178 },
];

// Mașina din lateral, la mărimea din jocul acesta: jumătate din distanța dintre osii și raza roții.
export const SCARA = 0.34, AX = 150 * SCARA, RAZA = 62 * SCARA;
const G = 900, FRANA = 0.35;
// Cât se poate trage rampa și cât de departe de steag tot e bine. La săritură, de la 95 în sus mașina pleacă mereu de pe trambulină.
export const TRAGE = { ridica: [24, 200], 'sari-steag': [95, 215] }, TOLERANTA = 60;
// Sub atâta, frecarea ține mașina pe loc, chiar și pe pantă.
export const porneste = (h, drum) => h >= DRUMURI[drum] * BAZA + 8;

// Afară, drumul e o linie frântă cu îndoiturile rotunjite, ca botul să nu intre în pământ.
// Îndoitura e un arc lat de 2w: înainte de el 0, după el u.
const cot = (u, w) => (u <= -w ? 0 : u >= w ? u : (u + w) ** 2 / (4 * w));
export const SUS = 135, VALE = 340; // unde începe și unde se termină panta de pornire
export const pornire = (h) => (x) => h - (h / (VALE - SUS)) * (cot(x - SUS, 20) - cot(x - VALE, 50));
export const DEAL = { x: 700, lat: 260, h: 130 };
export const deal = (x) => (Math.abs(x - DEAL.x) >= DEAL.lat ? 0 : DEAL.h * Math.cos((Math.PI * (x - DEAL.x)) / (2 * DEAL.lat)) ** 2);
export const BUZA = 560, MAL = 740; // pârâul
export const TRAMBULINE = { plata: { de: 480, sus: 14, w: 20 }, buna: { de: 480, sus: 32, w: 25 }, abrupta: { de: 400, sus: 190, w: 50 } };
// Dincolo de buză, panta continuă în gol: mașina merge drept până pleacă și roata din spate.
export const trambulina = ({ de, sus, w }) => (x) => (sus / (BUZA - de)) * cot(x - de, w);
export const AFARA = 0.04, IARBA = 0.3; // frecarea pe drumul neted și pe iarba de după pârâu

// Mijlocul dintre osii, deasupra drumului: el urcă și coboară, deci după el se socotește energia.
function mijlocul(sol, pana) {
  const t = Array.from({ length: Math.ceil(pana / 2) + 1 }, (_, i) => peDrum(sol, i * 2, AX, RAZA).y - RAZA);
  return (x) => { const i = Math.max(0, Math.min(t.length - 2, Math.floor(x / 2))); return t[i] + (t[i + 1] - t[i]) * (x / 2 - i); };
}

// Mersul cu frecare pe un drum oarecare, din repaus. `y(x)` e înălțimea; se oprește singură sau la `pana`.
// După două întoarceri în vale, șoferul frânează: altfel s-ar legăna prea mult.
export function mers({ y, x, v = 0, mu, pana = Infinity }) {
  const dt = 1 / 960, urme = [x];
  let intors = 0, varf = x;
  for (let i = 1; i < 960 * 40 && x < pana; i++) {
    const p = y(x + 0.5) - y(x - 0.5), k = Math.hypot(1, p), a = (-G * p) / k, f = ((intors < 2 ? mu : FRANA) * G) / k;
    if (!v && Math.abs(a) <= f) break;
    const nou = v + (a - Math.sign(v || a) * f) * dt;
    if (v * nou < 0) { v = 0; intors++; } else v = nou;
    x += (v / k) * dt;
    varf = Math.max(varf, x);
    if (i % 8 === 0) urme.push(x);
  }
  urme.push(x);
  return { x, v, varf, intors, timp: (urme.length - 1) / 120, la(t) { const i = Math.min(urme.length - 2, Math.floor(t * 120)); return urme[i] + (urme[i + 1] - urme[i]) * Math.min(1, t * 120 - i); } };
}

// Aruncarea oblică: pleacă la `unghi`, de la înălțimea `sus`, și ajunge la 0.
export function zbor({ v, unghi, sus, g = G }) {
  const vx = v * Math.cos(unghi), vy = v * Math.sin(unghi), timp = (vy + Math.sqrt(vy * vy + 2 * g * sus)) / g;
  return { vx, timp, dx: vx * timp, la: (t) => ({ x: vx * t, y: sus + vy * t - (g * t * t) / 2 }) };
}

// Peste deal: trece dacă ajunge în vârf cu ceva viteză; dincolo, frânează până la garaj.
export const GARAJ_DEAL = 1220, FRANEAZA = 985;
export function pesteDeal(h) {
  const sol = (x) => pornire(h)(x) + deal(x), m = mers({ y: mijlocul(sol, 1100), x: VARF, mu: AFARA, pana: FRANEAZA });
  return { sol, m, trece: m.x >= FRANEAZA };
}

// Săritura: pe trambulină, prin aer, apoi pe iarbă. `cade`: roata din spate n-a trecut de mal.
export function saritura(h, fel) {
  const tr = TRAMBULINE[fel], unghi = Math.atan(tr.sus / (BUZA - tr.de)), sol = (x) => pornire(h)(x) + trambulina(tr)(x);
  const desprins = BUZA + AX * Math.cos(unghi), y = mijlocul(sol, 700), m = mers({ y, x: VARF, mu: AFARA, pana: desprins });
  if (m.x < desprins) return { sol, m, sare: false };
  // În aer se rotește uniform, pe jumătate cât se îndoaie drumul ei: ajunge aproape dreaptă.
  const z = zbor({ v: m.v, unghi, sus: y(m.x) }), rotire = (-G * Math.cos(unghi)) / (2 * m.v);
  const la = (t) => { const p = z.la(t); return { x: m.x + p.x, y: p.y, unghi: unghi + rotire * t }; };
  // Atinge întâi roata care e mai jos.
  let timp = z.timp;
  while (timp > 0) { const p = la(timp); if (p.y - AX * Math.abs(Math.sin(p.unghi)) >= 0) break; timp -= 1 / 960; }
  const jos = la(timp), trece = jos.x - AX >= MAL;
  return { sol, m, sare: true, trece, zbor: { la, timp, vx: z.vx }, jos, oprire: jos.x + z.vx ** 2 / (2 * IARBA * G) };
}
