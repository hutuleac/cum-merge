// Șantierul casei, fără DOM: măsuri în metri, groapa, brațul excavatorului, rândurile de cărămidă.
export const ETAPE = [{ id: 'groapa' }, { id: 'fundatia' }, { id: 'placa' }, { id: 'zidurile' }, { id: 'stalpii' }, { id: 'etajul' }, { id: 'acoperisul' }, { id: 'ferestrele' }, { id: 'apa' }, { id: 'curentul' }, { id: 'haina' }, { id: 'mutarea' }, { id: 'panourile' }, { id: 'consumul' }, { id: 'butoiul' }, { id: 'caldura' }, { id: 'plantele' }, { id: 'gardul' }, { id: 'masina' }, { id: 'ziua' }];

// Casa, măsurată pe din afară. Podeaua e la `podea`; colțurile rămân goale, pentru stâlpii de beton de mai târziu.
export const CASA = { l: 7.1, a: 5.1, zid: 0.3, podea: 0.28 };
export const GROAPA = { l: 8.6, a: 6.6, adanc: 0.9, mal: 0.35 };

const neted = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };

// Patru zone: 0 și 1 la stânga, 2 și 3 la dreapta; cele pare în spate.
export const ZONE = [0, 1, 2, 3].map((i) => ({ x: (i < 2 ? -1 : 1) * 1.7, z: (i % 2 ? 1 : -1) * 1.35 }));
// Cât pământ lipsește într-un punct, după cât s-a săpat din fiecare zonă (0…1). Zonele împreună acoperă exact groapa.
export function sapat(x, z, facut) {
  const mal = neted((GROAPA.l / 2 - Math.abs(x)) / GROAPA.mal) * neted((GROAPA.a / 2 - Math.abs(z)) / GROAPA.mal);
  const dr = neted(x / 0.9 + 0.5), fata = neted(z / 0.9 + 0.5);
  return GROAPA.adanc * mal * facut.reduce((s, f, i) => s + f * (i < 2 ? 1 - dr : dr) * (i % 2 ? fata : 1 - fata), 0);
}
export function zonaLibera(x, z, facut) {
  return ZONE.map((o, i) => ({ i, d: Math.hypot(o.x - x, o.z - z) })).filter(({ i }) => !facut[i]).sort((a, b) => a.d - b.d)[0]?.i ?? -1;
}

// Brațul excavatorului: articulațiile, măsurate în model, de la axa pe care se rotește cabina. [înainte, în sus]
export const BRAT = { umar: [1, 1.5], cot: [3.95, 1.45], cupa: [0.6, -1.97] };
const L1 = Math.hypot(...BRAT.cot), L2 = Math.hypot(...BRAT.cupa), A1 = Math.atan2(BRAT.cot[1], BRAT.cot[0]), A2 = Math.atan2(BRAT.cupa[1], BRAT.cupa[0]);
// Cât se ridică brațul și cât se strânge cotul, ca balamaua cupei să ajungă la `inainte` și `sus`. Cotul rămâne deasupra.
export function indoaie(inainte, sus) {
  let x = inainte - BRAT.umar[0], y = sus - BRAT.umar[1];
  const d0 = Math.hypot(x, y), d = Math.max(L1 - L2 + 0.05, Math.min(L1 + L2 - 0.05, d0));
  if (d0 !== d) { x *= d / d0; y *= d / d0; }
  const brat = Math.atan2(y, x) + Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const cot = Math.atan2(y - L1 * Math.sin(brat), x - L1 * Math.cos(brat));
  return { ridicat: brat - A1, strans: cot - A2 - (brat - A1) };
}

// Cilindrii brațului, măsurați în model: [înainte, în sus] față de articulația piesei pe care stă fiecare capăt.
// Cămașa stă pe piesa dinainte, tija pe cea mișcată. Cupa se rotește prin pârghii: balansierul (`de` → `cot`), apoi biela până la cupă.
export const CILINDRI = { brat: { camasa: 0.86, tija: 1 }, maner: { camasa: 0.91, tija: 1.2 }, cupa: { camasa: 1.08, tija: 1.12 } };
const PRINS = { brat: [[1.405, 0.299], [1.345, 0.944]], maner: [[2.12, 2.12], [-0.353, 0.57]], cupa: [0.01, 0.14] };
const PARGHII = { de: [0.55, -1.47], balansier: 0.36, biela: 0.46, cupa: [0.21, 0.2] }, UMAR = [1, 0.52];
// Cât lasă cilindrii să se îndoaie: cotul nu trece de punctul mort, iar cupa nu se dă peste cap.
const COT = [-0.9, 0.5], CUPA = [-0.5, 1.7];
const roteste = ([a, b], u) => [a * Math.cos(u) - b * Math.sin(u), a * Math.sin(u) + b * Math.cos(u)], plus = (a, b) => [a[0] + b[0], a[1] + b[1]], spre = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), intre = (x, [a, b]) => Math.max(a, Math.min(b, x));
const departe = (u) => Math.hypot(L1 + L2 * Math.cos(A2 + u - A1), L2 * Math.sin(A2 + u - A1)), AJUNGE = COT.map(departe);
// Brațul întreg: unghiuri pe care cilindrii chiar le pot face. `cupa` = înclinarea cupei față de pământ.
// `spre` e direcția fiecărei piese, față de piesa pe care stă; `cot` e bolțul dintre balansier, bielă și tijă.
export function brat(inainte, sus, cupa) {
  const x = inainte - BRAT.umar[0], y = sus - BRAT.umar[1], d = Math.hypot(x, y), k = intre(d, AJUNGE) / d;
  const { ridicat, strans } = indoaie(BRAT.umar[0] + x * k, BRAT.umar[1] + y * k), intoarsa = intre(cupa + ridicat + strans, CUPA);
  const varf = plus(roteste(PRINS.brat[1], ridicat), UMAR), prins = plus(roteste(PRINS.maner[1], strans), BRAT.cot);
  const { de, balansier: a, biela: b } = PARGHII, urechea = plus(roteste(PARGHII.cupa, -intoarsa), BRAT.cupa), l = Math.hypot(urechea[0] - de[0], urechea[1] - de[1]);
  const cot = plus(de, roteste([a, 0], spre(de, urechea) + Math.acos((a * a + l * l - b * b) / (2 * a * l))));
  const u1 = spre(PRINS.brat[0], varf), u2 = spre(PRINS.maner[0], prins), u3 = spre(PRINS.cupa, cot);
  const lung = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  return {
    ridicat, strans, intoarsa, cot,
    lungimi: { brat: lung(PRINS.brat[0], varf), maner: lung(PRINS.maner[0], prins), cupa: lung(PRINS.cupa, cot) },
    spre: { 'camasa-brat': u1, 'tija-brat': u1 + Math.PI - ridicat, 'camasa-maner': u2, 'tija-maner': u2 + Math.PI - strans, 'camasa-cupa': u3, 'tija-cupa': u3 + Math.PI, balansier: spre(de, cot), 'biela-cupei': spre(cot, urechea) },
  };
}
// Unde stă excavatorul și pe unde duce cupa când sapă o zonă: atinge, trage spre el, ridică.
export const EXCAVATOR = { x: -7.1, marime: 1.4, cupa: 0.84 };
export const sapatura = ({ x, z }, adanc = 1) => [{ la: [x - 0.1, -0.1, z], cupa: -0.4 }, { la: [x - 0.45, -GROAPA.adanc * adanc + 0.1, z], cupa: 1.1 }, { la: [x - 0.4, 1.7, z], cupa: 1.2 }];

// ---- zidurile ----
export const CARAMIDA = { l: 0.5, h: 0.25 }, RANDURI = 10;
const usa = { fel: 'usa', de: 1, pana: 2, jos: 0, sus: 8 }, geam = (de) => ({ fel: 'geam', de, pana: de + 1.5, jos: 4, sus: 8 });
// `lung` e zidul dintre stâlpii din colțuri; golurile se măsoară de la capătul lui din stânga, iar înălțimea în rânduri.
export const ZIDURI = [
  { id: 'fata', lung: 6.5, goluri: [usa, geam(3.5)] }, { id: 'spate', lung: 6.5, goluri: [geam(2.5)] },
  { id: 'dreapta', lung: 4.5, goluri: [geam(1.5)] }, { id: 'stanga', lung: 4.5, goluri: [geam(1.5)] },
];
export const GRINDA = 0.25; // cât se sprijină grinda pe zid, de fiecare parte a golului
export const grinzi = (zid) => zid.goluri.map((g) => ({ de: g.de - GRINDA, pana: g.pana + GRINDA, rand: g.sus }));
// Cărămizile unui rând, ca bucăți [de, pana]. Țesut: fiecare rând începe cu jumătate de cărămidă mai încolo.
export function rand(zid, r, tesut = true) {
  const goluri = [...zid.goluri.filter((g) => r >= g.jos && r < g.sus), ...grinzi(zid).filter((g) => g.rand === r)].sort((a, b) => a.de - b.de);
  const parti = [];
  let x = 0;
  for (const g of goluri) { if (g.de > x) parti.push([x, g.de]); x = Math.max(x, g.pana); }
  if (x < zid.lung) parti.push([x, zid.lung]);
  const pas = CARAMIDA.l, muta = tesut && r % 2 ? pas / 2 : 0, bucati = [];
  for (const [de, pana] of parti) {
    let a = de;
    while (a < pana - 1e-6) { const b = Math.min(pana, (Math.floor((a - muta) / pas + 1e-6) + 1) * pas + muta); bucati.push([a, b]); a = b; }
  }
  return bucati;
}
// Rosturile care se continuă drept de la un rând la următorul: pe acolo se desface zidul.
export function rosturiInLinie(zid, de, pana, tesut) {
  const rosturi = (r) => { const b = rand(zid, r, tesut); return b.slice(1).filter(([a], i) => Math.abs(b[i][1] - a) < 1e-6).map(([a]) => a); };
  let n = 0;
  for (let r = de; r < pana; r++) { const sus = rosturi(r + 1); n += rosturi(r).filter((x) => sus.some((y) => Math.abs(x - y) < 0.05)).length; }
  return n;
}

// Înălțimi: unde se termină zidul de jos și cât de groasă e centura de beton de deasupra lui.
export const CENTURA = 0.25, SUS_ZID = CASA.podea + RANDURI * CARAMIDA.h;
export const COLTURI = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([i, j]) => ({ x: (i * (CASA.l - CASA.zid)) / 2, z: (j * (CASA.a - CASA.zid)) / 2 }));
// Planșeul stă pe centură; de la `ETAJ` în sus începe etajul. Golul din el e deasupra scării, care urcă spre stânga.
export const PLANSEU = 0.16, ETAJ = SUS_ZID + CENTURA + PLANSEU, STREASINA = ETAJ + RANDURI * CARAMIDA.h + CENTURA;
export const SCARA = { trepte: 14, l: 2.8, a: 0.95, z: -1.72 }, GOL_SCARA = { x: [0.3, 3.1], z: [-2.2, -1.24] };
// Mijlocul scării, pe cele două locuri încercate: sub gol și sub tavan.
export const LOC_SCARA = [{ x: 1.7, bun: true }, { x: -1.7, bun: false }];
export const subGol = (x) => x - SCARA.l / 2 >= GOL_SCARA.x[0] - 1e-9 && x + SCARA.l / 2 <= GOL_SCARA.x[1] + 1e-9;
// Sprijinele de sub scândurile planșeului, grosimea lor `SCANDURA`: unul singur ajunge exact.
export const SCANDURA = 0.1, SPRIJIN = SUS_ZID + CENTURA - SCANDURA - CASA.podea, SPRIJINE = [SPRIJIN - 0.8, SPRIJIN, SPRIJIN + 0.7];
export const cumTine = (l) => (Math.abs(l - SPRIJIN) < 0.01 ? 'bun' : l < SPRIJIN ? 'scurt' : 'lung');
// La etaj, ușa devine un geam mic.
export const ZIDURI_ETAJ = ZIDURI.map((z) => (z.id === 'fata' ? { ...z, goluri: [{ fel: 'mic', de: 1, pana: 1.75, jos: 5, sus: 8 }, geam(3.5)] } : z));
// Acoperișul în două ape, cu coama pe lungul casei. `iesit`: cât trece streașina de zid; `lat`: cât trece de frontoane.
export const ACOPERIS = { panta: 0.7, iesit: 0.45, lat: 0.35, randuri: 7, grinzi: 7 };
export const COAMA = STREASINA + (ACOPERIS.panta * CASA.a) / 2;
export const inaltAcoperis = (z) => COAMA - ACOPERIS.panta * Math.abs(z);
// Rândurile de țiglă (0 = la streașină), în ordinea în care se pun, pornind de jos sau de sus.
export const ordineTigle = (deJos) => Array.from({ length: ACOPERIS.randuri }, (_, i) => (deJos ? i : ACOPERIS.randuri - 1 - i));
// Apa curge pe deasupra doar dacă fiecare rând s-a pus după cel de sub el, deci îl acoperă.
export const tinePloaia = (ordine) => ordine.every((r, i) => i === 0 || r > ordine[i - 1]);
// Ușa și geamurile: intră în gol doar cele de mărimea lui. Cele mici cad prin el, cele mari nu încap.
export const marime = (g) => ({ l: g.pana - g.de, h: (g.sus - g.jos) * CARAMIDA.h });
export function cumIntra(piesa, gol) {
  const p = marime(piesa), g = marime(gol);
  if (p.l === g.l && p.h === g.h) return 'bun';
  return p.l <= g.l && p.h <= g.h ? 'mic' : 'mare';
}
// Scuturatul: mișcarea degetului se adună (0…1); o atingere scurtă face cât o treime.
export const zguduie = (cat, misca) => Math.min(1, cat + Math.abs(misca) / 1500);
export const ATINGERE = 520;

// ---- straturile de sub podea, de jos în sus ----
export const STRATURI = ['piatra', 'folie', 'plasa'];
// Ce se întâmplă dacă pui `strat` când sunt deja puse primele `n`.
export const urmare = (strat, n) => (STRATURI[n] === strat ? 'bun' : n === 0 ? 'moale' : 'apa');

// ---- apa ----
// Țeava urcă pe zidul din spate, în stânga: o ramură la bucătărie, capătul la baie. `lipsuri`: ce bucată vine unde.
export const TEVI = { x: -3, bucatarie: { x: -2.1, y: 2.05 }, baie: { x: -2.2, y: 4.9 }, coloana: -0.95, lipsuri: [{ fel: 'teu', y: 2.05 }, { fel: 'drept', y: 3.9 }, { fel: 'cot', y: 4.9 }] };
// Țeava de la cadă la coloană: [x, y] la cele două capete. Apa murdară pleacă doar la vale.
export const SCURGERI = { vale: [[-2.4, 2.58], [-0.95, 2.28]], deal: [[-2.4, 2.58], [-0.95, 2.86]] };
export const curgeLaVale = ([[, a], [, b]]) => b < a;

// ---- curentul ----
// Un cerc: tablou → bec → înapoi la tablou. `goluri`: unde lipsesc firele, pe dus și pe întors; [de la x, până la x, y].
export const CURENT = { tablou: { x: 2.65, y: 4.95 }, bec: { x: 1.2, y: 5.02 }, sus: 5.62, jos: 4.38, goluri: [{ fel: 'dus', de: 1.65, pana: 2.25, y: 5.62 }, { fel: 'intors', de: 1.65, pana: 2.25, y: 4.38 }] };
// Ce punem în primul gol: doar metalul duce curentul.
export const FIRE = { cupru: true, sfoara: false, furtun: false };
export const seAprinde = (puse, pornit) => pornit && CURENT.goluri.every(({ fel }) => FIRE[puse[fel]] === true);

// ---- haina casei, dinăuntru în afară ----
export const HAINA = [{ id: 'izolatie', de: 0, gros: 0.12 }, { id: 'plasa', de: 0.12, gros: 0.015 }, { id: 'tencuiala', de: 0.135, gros: 0.03 }];
export const urmareHaina = (id, n) => (HAINA[n].id === id ? 'bun' : id === 'plasa' || n ? 'cade' : 'frig');
export const CULORI_CASA = ['#f0bf4c', '#7fb98f', '#e58a6c', '#86b4dc', '#bfa0d6', '#f2a7c0'];
// Vopsitul: ce parte din fațadă a atins rola, pe o rețea de căsuțe.
export const RETEA = { l: 18, h: 14 };
export function vopseste(facut, u, v, raza) {
  for (let i = 0; i < RETEA.l; i++) for (let j = 0; j < RETEA.h; j++) if (Math.abs((i + 0.5) / RETEA.l - u) < raza.l && Math.abs((j + 0.5) / RETEA.h - v) < raza.h) facut.add(j * RETEA.l + i);
  return facut.size / (RETEA.l * RETEA.h);
}

// ---- mutarea ----
// Camerele, cu mijlocul lor; ce mobilă stă în fiecare. `cere`: piesele pe care le așază copilul.
export const CAMERE = { bucatarie: { x: -2, z: 0.5, jos: CASA.podea }, camera: { x: 1.2, z: 0.6, jos: CASA.podea }, dormitor: { x: 1.3, z: 0.4, jos: ETAJ } };
export const MUTAT = [{ id: 'bedSingle', unde: 'dormitor' }, { id: 'loungeSofa', unde: 'camera' }, { id: 'kitchenFridge', unde: 'bucatarie' }];
