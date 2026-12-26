// Cursele, fără DOM și fără three.js: cât de repede pleacă fiecare mașină, din putere, greutate și aderență.
// Puterea și greutatea sunt cele publicate: Porsche 911 Turbo 3.0 (fișa Porsche), BMW M3 E36, Tesla Cybertruck cu trei motoare (Car and Driver).
// Vitezele maxime: 250 km/h la cele două pe benzină, 130 mph la camionetă (Tesla).
// `folos` (cât din putere ajunge la roți, cu tot cu schimbatul treptelor), `peTractiune` și `aer` sunt potrivite până când ies timpii din teste.
const G = 9.81, AER = 1.2, PAS = 1 / 240, SOFER = 75;

export const PILOTI = [
  { id: 'sport', masa: 1140, putere: 191e3, folos: 0.62, trag: ['spate'], peTractiune: 0.66, aer: 0.7, maxim: 250 / 3.6 },
  { id: 'berlina', masa: 1460, putere: 210e3, folos: 0.68, trag: ['spate'], peTractiune: 0.58, aer: 0.67, maxim: 250 / 3.6 },
  { id: 'otel', masa: 3130, putere: 622e3, folos: 0.88, trag: ['fata', 'spate'], peTractiune: 1, aer: 1.05, maxim: 58.1, electric: true },
];
// Mașinile noi din garaj. De la Porsche: GT3 RS (383 kW, 3,2 s, 312 km/h; 1.430 kg e varianta cea mai ușoară) și Vision GT (820 kW, 2,1 s, 350 km/h; există doar în joc).
// Din cataloage online, deci aproximativ: M3 G80 (greutatea e socotită din raportul putere/greutate), Jeep YJ și Bronco (date amestecate de la mai multe variante și ani).
// Alese de noi: greutatea lui Vision GT și tot ce ține de monster truck, după camioanele Monster Jam (circa 1.500 CP, 12.000 de livre, 80 mph).
export const NOI = [
  { id: 'gt3', masa: 1430, putere: 383e3, folos: 0.76, trag: ['spate'], peTractiune: 0.87, aer: 0.85, maxim: 312 / 3.6 },
  { id: 'vision', masa: 1400, putere: 820e3, folos: 0.7, trag: ['fata', 'spate'], peTractiune: 1.28, aer: 0.8, maxim: 350 / 3.6, electric: true },
  { id: 'g80', masa: 1730, putere: 375e3, folos: 0.72, trag: ['spate'], peTractiune: 0.75, aer: 0.75, maxim: 250 / 3.6 },
  { id: 'bronco', masa: 1560, putere: 99e3, folos: 0.5, trag: ['fata', 'spate'], peTractiune: 1, aer: 1.3, maxim: 145 / 3.6 },
  { id: 'jeep', masa: 1555, putere: 135e3, folos: 0.56, trag: ['fata', 'spate'], peTractiune: 1, aer: 1.4, maxim: 170 / 3.6 },
  { id: 'monstru', masa: 5440, putere: 1119e3, folos: 0.6, trag: ['fata', 'spate'], peTractiune: 0.8, aer: 3, maxim: 129 / 3.6 },
  // Poliția: SUV-ul Ford Police Interceptor cu motor de 3 litri (400 CP, 0–60 mph în 5,5 s în testele poliției din Michigan); greutatea e aproximativă.
  // Pompierii: nu e un model anume; greutatea, puterea (450 CP) și viteza maximă (105 km/h) sunt alese de noi, ca ale unei autopompe.
  { id: 'politie', masa: 2250, putere: 298e3, folos: 0.58, trag: ['fata', 'spate'], peTractiune: 1, aer: 1.1, maxim: 220 / 3.6 },
  { id: 'pompieri', masa: 15000, putere: 336e3, folos: 0.65, trag: ['spate'], peTractiune: 0.65, aer: 5, maxim: 105 / 3.6 },
  // Cifrele 911-urilor lărgite sunt ale mașinilor de la care pornesc: 964 Turbo 3.6 (360 CP, 4,8 s, 280 km/h) și 993 Carrera (272 CP, 1.370 kg, 5,6 s, 270 km/h).
  // 930 Turbo 3.3: 300 CP, 1.300 kg, 5,4 s, 260 km/h. Chiron Pur Sport: 1.500 CP, 2,3 s, 350 km/h; 1.945 kg (alte surse dau 1.995).
  // P1 GTR: 1.000 CP și 1.440 kg; sursele dau 2,4–2,8 s, iar viteza maximă e cea de la P1 (350 km/h). Greutatea lui 964 e aproximativă.
  { id: 'tricolor', masa: 1470, putere: 265e3, folos: 0.66, trag: ['spate'], peTractiune: 0.64, aer: 0.8, maxim: 280 / 3.6 },
  { id: 'lat', masa: 1370, putere: 200e3, folos: 0.68, trag: ['spate'], peTractiune: 0.54, aer: 0.75, maxim: 270 / 3.6 },
  { id: 'balena', masa: 1300, putere: 221e3, folos: 0.62, trag: ['spate'], peTractiune: 0.58, aer: 0.75, maxim: 260 / 3.6 },
  { id: 'chiron', masa: 1945, putere: 1103e3, folos: 0.7, trag: ['fata', 'spate'], peTractiune: 1.18, aer: 0.9, maxim: 350 / 3.6 },
  { id: 'p1', masa: 1440, putere: 735e3, folos: 0.62, trag: ['spate'], peTractiune: 1.06, aer: 0.95, maxim: 350 / 3.6 },
  // Camioneta de curse: versiunea cu trei motoare de sus; coborâtă și cu cauciucuri de asfalt, alese de noi.
  { id: 'cursier', masa: 3130, putere: 622e3, folos: 0.88, trag: ['fata', 'spate'], peTractiune: 1, aer: 1.05, maxim: 58.1, electric: true },
  // Testarossa: 390 CP, 5,8 s (cifra fabricii), 290 km/h; 1.506 kg e fără lichide, aici cu ele. CCX: 806 CP, 3,2 s, 395 km/h; pentru greutate sursele dau între 1.180 și 1.456 kg.
  // Countach (varianta din 1989): 295 km/h; puterea (455 CP), greutatea și 0–100 în jur de 5 s sunt aproximative.
  { id: 'testarossa', masa: 1630, putere: 287e3, folos: 0.62, trag: ['spate'], peTractiune: 0.48, aer: 0.8, maxim: 290 / 3.6 },
  { id: 'ccx', masa: 1456, putere: 593e3, folos: 0.62, trag: ['spate'], peTractiune: 0.9, aer: 0.8, maxim: 395 / 3.6 },
  { id: 'countach', masa: 1590, putere: 335e3, folos: 0.62, trag: ['spate'], peTractiune: 0.58, aer: 0.9, maxim: 295 / 3.6 },
];
export const pilotul = (id) => PILOTI.find((p) => p.id === id) ?? NOI.find((p) => p.id === id);
// În garaj, camioneta e versiunea cu două motoare (Tesla: 600 CP, 4,1 s, 112 mph), ca să fie mai aproape de celelalte.
const IN_GARAJ = { otel: { ...pilotul('otel'), masa: 3009, putere: 447e3, folos: 0.645, maxim: 112 * 0.44704 } };
export const dinGaraj = (id) => IN_GARAJ[id] ?? pilotul(id);
// Câte trei pe ecran; în prima pagină, trei care nu seamănă deloc.
export const GARAJ = [['gt3', 'jeep', 'monstru'], ['tricolor', 'chiron', 'cursier'], ['p1', 'lat', 'balena'], ['testarossa', 'ccx', 'countach'], ['sport', 'vision', 'bronco'], ['berlina', 'g80', 'otel'], ['politie', 'pompieri']];
// Cât loc e sub mașină, în metri, și dacă are cauciucuri de teren. Garda e rotunjită, după felul mașinii; la Jeep, cu roțile mari din model.
const GARDA = { sport: 0.12, berlina: 0.12, otel: 0.25, gt3: 0.1, vision: 0.08, g80: 0.12, bronco: 0.21, jeep: 0.3, monstru: 0.45, politie: 0.2, pompieri: 0.3, tricolor: 0.08, lat: 0.08, balena: 0.12, chiron: 0.1, p1: 0.08, cursier: 0.2, testarossa: 0.12, ccx: 0.1, countach: 0.12 };
// Camioneta are cauciucuri mixte, nu de noroi.
const CAUCIUC = { otel: 'mixt', bronco: 'teren', jeep: 'teren', monstru: 'teren' }, cauciucul = (id) => CAUCIUC[id] ?? 'sosea';
// Noroiul: cât e de adânc și cât ține roata pe loc; ce atinge cu burta ține mult mai tare.
const ADANC = 0.22, TINE = 0.1, BURTA = 3;
// Cauciucurile de șosea se îmbâcsesc și țin și ele pe loc.
const SOSEA_IN_NOROI = 0.2;
const infundare = (id) => TINE + BURTA * Math.max(0, ADANC - GARDA[id]) + (cauciucul(id) === 'sosea' ? SOSEA_IN_NOROI : 0);

// Cât prind roțile. Asfaltul iese din teste; zăpada și noroiul sunt alese de noi, ca urmarea să se vadă bine.
const ADERENTA = { asfalt: 1.05, noroi: 0.32, iarna: 0.3, vara: 0.12, neted: 0.08, sosea: 0.14, mixt: 0.38, teren: 0.5 };
const TOATE = ['sport', 'berlina', 'otel'], REMORCA = 4500; // kg; camioneta are voie până la circa 5.000

const NOROI = { de: 10, pana: 62 }, DEAL = { de: 12, pana: 62, sus: 14 };
// `alege`: ce hotărăște copilul (mașina, roata, steagul, drumul). `cere` și `deCe` sunt replici; `arata` e explicația de la final.
export const RUNDE = [
  { id: 'start', alege: 'masina', lungime: 200, masini: TOATE, cere: 'curse-alege', deCe: 'curse-otel', arata: 'tractiune' },
  { id: 'maxim', alege: 'masina', lungime: 350, masini: ['sport', 'otel'], dinMers: true, cere: 'curse-maxim', deCe: 'curse-sport', arata: 'viteza' },
  { id: 'frana', alege: 'steag', incet: 8, repede: 16, cere: 'curse-frana' },
  { id: 'zapada', alege: 'roata', lungime: 30, masini: TOATE, a_mea: 'berlina', iarna: true, cere: 'curse-zapada', deCe: 'curse-iarna', arata: 'roti' },
  { id: 'remorca', alege: 'masina', lungime: 120, masini: ['berlina', 'otel'], remorca: 'otel', cere: 'curse-remorca', deCe: 'curse-greu', arata: 'remorca' },
  { id: 'deal', alege: 'masina', lungime: 70, masini: TOATE, relief: DEAL, cere: 'curse-deal', deCe: 'curse-otel', arata: 'tractiune' },
  { id: 'avans', alege: 'steag', lungime: 60, masini: ['otel', 'berlina'], a_mea: 'berlina', cere: 'curse-avans' },
  { id: 'liber', alege: 'garaj', masini: [], cere: 'curse-garaj' },
  { id: 'noroi', alege: 'masina', lungime: 88, masini: ['g80', 'politie', 'jeep'], noroi: NOROI, cere: 'curse-noroi' },
  { id: 'nea', alege: 'frana', viteza: 10, cere: 'curse-nea' },
  // Toate trag câte o remorcă încărcată, pe un deal cu asfalt.
  { id: 'remorci', alege: 'masina', lungime: 70, masini: ['berlina', 'g80', 'monstru'], relief: { ...DEAL, sus: 10 }, asfalt: true, remorca: 'toate', deCe: 'curse-patru-roti', arata: 'tractiune', cere: 'curse-remorci' },
  // Aceleași două mașini: poliția pleacă mai bine, dar cea albastră aleargă mai repede. Copilul alege la fiecare etapă.
  { id: 'scurt-lung', etape: [
    { alege: 'masina', lungime: 60, masini: ['sport', 'politie'], deCe: 'curse-patru-roti', arata: 'tractiune', cere: 'curse-scurt' },
    { alege: 'masina', lungime: 240, masini: ['sport', 'politie'], deCe: 'curse-sport', arata: 'viteza', cere: 'curse-lung' },
  ] },
  // `pleaca`: cine primește avans, pe rând.
  { id: 'avans-doi', alege: 'steag', lungime: 60, masini: ['otel', 'jeep', 'pompieri'], pleaca: ['jeep', 'pompieri'], cere: 'curse-avans-doi' },
  { id: 'ajutor', alege: 'ajutor', probleme: ['foc', 'goana'] },
  // Întâi mașina, apoi aceleași roți la toate: urcă doar cea cu tracțiune pe patru roți, și doar cu roți de iarnă.
  { id: 'deal-nins', alege: 'masina', apoi: 'roata', lungime: 70, masini: ['g80', 'berlina', 'otel'], relief: { ...DEAL, sus: 13 }, iarna: true, deCe: 'curse-iarna', arata: 'roti', cere: 'curse-deal-nins' },
  // Turneul: câștigătoarele semifinalelor se întâlnesc în finală, pe alt drum.
  { id: 'turneu', cupa: true, etape: [
    { alege: 'masina', lungime: 150, masini: ['berlina', 'g80'], cere: 'curse-turneu' },
    { alege: 'masina', lungime: 88, masini: ['vision', 'bronco'], noroi: NOROI, cere: 'curse-turneu' },
    { alege: 'masina', lungime: 70, masini: ['g80', 'bronco'], relief: DEAL, teren: true, cere: 'curse-finala' },
  ] },
];
// Drumurile din ultima rundă, pentru cele două mașini alese în garaj.
export const DRUMURI = [
  { id: 'drept', alege: 'drum', lungime: 200 },
  { id: 'noroi', alege: 'drum', lungime: 88, noroi: NOROI },
  { id: 'deal', alege: 'drum', lungime: 70, relief: DEAL, teren: true },
];
// Drumul cu focul: celelalte pot ajunge primele, dar numai pompierii au apă. Vine în locul dealului, unde ei s-ar împotmoli.
export const FOC = { id: 'foc', alege: 'drum', lungime: 90, foc: true };
export const drumuriPentru = (ids) => (ids.includes('pompieri') ? [...DRUMURI.slice(0, 2), FOC] : DRUMURI);
export const castigatorul = (drum, sosiri) => (drum.foc ? 'pompieri' : sosiri.filter((s) => s.durata < Infinity).sort((a, b) => a.durata - b.durata)[0]?.id);
// Unde se poate împotmoli toată lumea, ca după o alegere nepotrivită, trebuie tractarea.
export const cuTractare = (r) => !!(r.noroi || (r.relief && (r.iarna || r.teren)));
// Cine primește avans.
export const cuAvans = (r) => r.pleaca ?? [r.a_mea];
// Ce are fiecare mașină într-o rundă. `alegere`: roata aleasă pe zăpadă sau avansul, în metri (la mai multe mașini, câte unul pentru fiecare).
export const pilotiPentru = (r, alegere) => r.masini.map((id) => ({
  id,
  cauciuc: !r.iarna ? 'asfalt' : r.apoi === 'roata' || id === r.a_mea ? alegere ?? 'iarna' : 'vara',
  ...(r.relief && { relief: r.relief, ...(!r.asfalt && !r.iarna && { cauciuc: r.teren ? cauciucul(id) : 'noroi' }) }),
  ...(r.noroi && { noroi: { ...r.noroi, cauciuc: cauciucul(id), tine: infundare(id) } }),
  ...((r.remorca === id || r.remorca === 'toate') && { remorca: REMORCA }),
  ...(r.dinMers && { v0: pilotul(id).maxim }),
  ...(r.alege === 'steag' && cuAvans(r).includes(id) && { avans: r.pleaca ? alegere?.[id] : alegere }),
}));

// Drumul: plat, apoi un deal cu capete netede, apoi iar plat.
export function inaltime(relief, x) {
  if (!relief) return 0;
  const u = Math.min(1, Math.max(0, (x - relief.de) / (relief.pana - relief.de)));
  return relief.sus * u * u * (3 - 2 * u);
}
const panta = (relief, x) => (relief ? inaltime(relief, x + 0.5) - inaltime(relief, x - 0.5) : 0);

// Frânarea BMW-ului: 36 m de la 100 km/h.
const INCETINIRE = (100 / 3.6) ** 2 / (2 * 36);
// Pe zăpadă, chiar cu cauciucuri de iarnă, frânează de atâtea ori mai slab de câte ori prind mai puțin roțile.
const incetinire = (loc) => (INCETINIRE * ADERENTA[loc]) / ADERENTA.asfalt;
export const oprire = (v, loc = 'asfalt') => (v * v) / (2 * incetinire(loc));
export const franare = (v, t, loc = 'asfalt') => { const a = incetinire(loc), s = Math.min(t, v / a); return { x: v * s - (a * s * s) / 2, v: v - a * s }; };

// Cu cât pleacă mai din față cea înceată, ca să ajungă împreună.
export function avansPotrivit(r, id = r.masini[1]) {
  const [repede, incet] = [r.masini[0], id].map(pilotul);
  return r.lungime - simuleaza(incet, r.lungime).la(simuleaza(repede, r.lungime).durata).x;
}
// Trei locuri de ales; cel bun e primul, al doilea sau al treilea, după `k`.
export const steaguri = (bun, k) => [[1, 1.4, 1.8], [0.6, 1, 1.4], [0.2, 0.6, 1]][k].map((f) => (f === 1 ? bun : bun * f));

// Pentru două mașini: locurile lor bune și unul care nu e al nimănui, înainte, între ele sau după.
export const steaguriDoua = (a, b, k) => [[a / 2, a, b], [a, (a + b) / 2, b], [a, b, b * 1.3]][k];

// Mașina care gonește trece cu 80 km/h pe lângă cine o așteaptă: în câte secunde o ajunge din urmă, pornind de pe loc.
export const GOANA = 80 / 3.6;
export function prinde(id) {
  const s = simuleaza(pilotul(id), 1000);
  for (let t = 1; t < 24; t += 0.05) if (s.la(t).x >= GOANA * t) return t;
  return Infinity;
}

// Drumul întreg, calculat înainte de start. `la(t)` spune unde e mașina, cât de repede merge și dacă îi patinează roțile.
// Cine nu poate urca dealul alunecă înapoi și mai încearcă, iar cine se împotmolește stă pe loc: durata e infinită.
export function simuleaza({ masa, putere, folos, peTractiune, aer, maxim }, lungime, { cauciuc = 'asfalt', relief, remorca = 0, v0 = 0, noroi } = {}) {
  const m = masa + SOFER, puncte = [{ x: 0, v: v0, patineaza: !v0 }];
  let x = 0, v = v0;
  while (x < lungime && puncte.length < 25 / PAS) {
    const p = panta(relief, x), cos = 1 / Math.hypot(1, p), motor = (putere * folos) / Math.max(Math.abs(v), 1), glod = noroi && x > noroi.de && x < noroi.pana, prinde = ADERENTA[glod ? noroi.cauciuc : cauciuc] * peTractiune * m * G * cos;
    const a = (Math.min(motor, prinde) - 0.5 * AER * aer * v * Math.abs(v) - (m + remorca) * G * p * cos - (glod ? noroi.tine * m * G : 0)) / (m + remorca);
    v = v >= maxim ? maxim : Math.min(maxim, v + a * PAS);
    if (glod) v = Math.max(0, v); // noroiul ține pe loc, nu împinge
    x += v * cos * PAS;
    puncte.push({ x, v, patineaza: motor > prinde && (peTractiune < 1 || glod || cauciuc !== 'asfalt') });
  }
  // Între doi pași mergem în linie dreaptă; ultimul se taie exact la sosire.
  const cand = (ce, cat) => {
    const i = puncte.findIndex((p) => p[ce] >= cat);
    return i < 1 ? (i ? Infinity : 0) : (i - 1 + (cat - puncte[i - 1][ce]) / (puncte[i][ce] - puncte[i - 1][ce])) * PAS;
  };
  return {
    durata: cand('x', lungime), candX: (cat) => cand('x', cat), candV: (cat) => cand('v', cat),
    la(t) {
      const i = Math.min(puncte.length - 2, Math.max(0, Math.floor(t / PAS))), u = Math.min(1, Math.max(0, t / PAS - i)), [a, b] = [puncte[i], puncte[i + 1]];
      return { x: a.x + (b.x - a.x) * u, v: a.v + (b.v - a.v) * u, patineaza: a.patineaza };
    },
  };
}

// Derapajul, doar ca să se vadă (timpii rămân cei calculați): cu cât e rotită mașina cu tracțiune spate, în radiani, cât îi patinează roțile.
// `loc`: pe ce alunecă – asfalt, noroi sau, pe zăpadă, cauciucul (`iarna`, `vara`).
// La 4×4 coada nu fuge, în afară de zăpada cu cauciucuri de vară; cu cele de iarnă toți merg drept.
const ALUNECA = { iarna: 0, asfalt: 0.07, vara: 0.13, noroi: 0.14 };
export function coada({ trag }, { patineaza, v }, loc, t) {
  if (!patineaza || (trag.length > 1 && loc !== 'vara')) return 0;
  return ALUNECA[loc] * Math.min(1, 0.3 + Math.abs(v) / 8) * Math.sin(t * 5);
}

// Cât de sus urcă motorul, 0…1, pentru sunet: crește în treaptă și cade la schimbare. Viteze în m/s.
const TREPTE = [0, 18, 29, 41, 60];
export function turatie(v) {
  const i = Math.min(TREPTE.length - 2, TREPTE.findLastIndex((t) => v >= t));
  return Math.min(1, (i ? 0.45 : 0.1) + (i ? 0.55 : 0.9) * ((v - TREPTE[i]) / (TREPTE[i + 1] - TREPTE[i])));
}
