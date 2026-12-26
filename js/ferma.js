// „Ferma noastră”: unde stă fiecare lucru, ce crește, cine ce mănâncă, comenzile de la piață. Fără DOM.
export const ETAPE = ['grajdul', 'silozul', 'gardul', 'sera', 'aratul', 'semanatul', 'udatul', 'recolta', 'hrana', 'mulsul', 'ouale', 'piata', 'ziua', 'libera'];

// ---- locurile ---- mijlocul (x, z) și cât ocupă: `l` pe lățime, `a` în adâncime.
export const LOC = {
  grajd: { x: -6.4, z: -4.6, l: 5, a: 3.8 },
  siloz: { x: -2, z: -5, l: 2.4, a: 2.4 },
  cotet: { x: 1.4, z: -4.9, l: 2.2, a: 1.8 },
  sera: { x: 6.2, z: -4.7, l: 5, a: 2.8 },
  tarc: { x: -6, z: 2.4, l: 6.4, a: 4.8 },
  camp: { x: 4.4, z: 2.2, l: 8.4, a: 5.1 },
};
export const DRUM_Z = 8.1;

// ---- câmpul ---- trei fâșii, de la cea din spate la cea din față.
export const PLANTE = ['grau', 'porumb', 'floare'];
export const FASIE = LOC.camp.a / PLANTE.length;
export const fasieZ = (i) => LOC.camp.z - LOC.camp.a / 2 + FASIE * (i + 0.5);
export const CAPAT = LOC.camp.l / 2;
// Ce e pe câmp la începutul rundei `n`: 0 iarbă, 1 arat, 2 semănat, 3 crescut și copt, 4 miriște.
export const campul = (n) => (n < 5 ? 0 : n === 5 ? 1 : n === 6 ? 2 : n === 7 || n > 11 ? 3 : 4);
// Mersul pe o fâșie: vehiculul se duce după deget, cel mult `iute` metri pe secundă și niciodată înapoi. `k` e cât a făcut, 0–1.
export const inainteaza = (k, vreau, s, iute = 4.2) => Math.min(1, Math.max(k, Math.min(vreau, k + (iute * s) / LOC.camp.l)));

// ---- construitul ----
export const GRAJD = ['schelet', 'pereti', 'acoperis'], SILOZ = ['mare', 'mijlociu', 'mic', 'capac'];
export const eRandul = (ordine, puse, fel) => ordine[puse] === fel;
// Ușile grajdului, lățime și înălțime. Vaca are 0,85 pe lățime și 1,65 cu tot cu coarne.
export const VACA = { l: 0.85, h: 1.65 };
export const USI = [{ fel: 'joasa', l: 1.5, h: 0.95 }, { fel: 'ingusta', l: 0.55, h: 2 }, { fel: 'buna', l: 1.5, h: 2 }];
export const incape = (u) => u.l > VACA.l && u.h > VACA.h;
// Golurile din fața țarcului, de la stânga: începutul și lungimea. Scândura trebuie să fie exact cât golul.
export const GOLURI = [{ x: -8.8, l: 1 }, { x: -7.2, l: 2.2 }, { x: -4.5, l: 1.6 }];
export const potrivire = (gol, scandura) => Math.sign(Math.round((scandura - gol) * 10));
// Prin ce trece lumina și ce oprește frigul.
export const HUSE = { sticla: { lumina: true, cald: true }, tabla: { lumina: false, cald: true }, plasa: { lumina: true, cald: false } };
export const cresc = (h) => HUSE[h].lumina && HUSE[h].cald;

// ---- udatul ---- Aspersorul udă un cerc; bun e locul din care ajunge la toate cele trei fâșii.
export const RAZA = 2.9;
export const ASPERSOR = [{ x: 4.4, z: 2.2 }, { x: 0.9, z: 5.6 }, { x: 8, z: -1.4 }];
export const udate = (p) => PLANTE.map((_, i) => i).filter((i) => { const dx = Math.max(0, Math.abs(p.x - LOC.camp.x) - CAPAT), dz = Math.abs(p.z - fasieZ(i)); return Math.hypot(dx, dz) < RAZA - FASIE / 2; });

// ---- animalele ----
export const MANCARE = { vaca: 'fan', gaina: 'boabe', iepure: 'morcov', porc: 'mar' };
export const MULSORI = 6, OUA = [1, 0, 2, 1]; // câte ouă sunt în fiecare cuib; în cel gol e un pui
export const totalOua = OUA.reduce((a, b) => a + b, 0);

// ---- piața ---- Ce cere fiecare: de câte ori fiecare lucru.
export const MARFA = ['lapte', 'oua', 'dovleac'];
export const COMENZI = [['lapte', 'dovleac'], ['oua', 'oua', 'lapte'], ['dovleac', 'oua', 'lapte'], ['lapte', 'lapte', 'dovleac'], ['oua', 'dovleac', 'dovleac']];
export const maiTrebuie = (comanda, puse) => MARFA.flatMap((m) => Array(Math.max(0, comanda.filter((c) => c === m).length - puse.filter((c) => c === m).length)).fill(m));

// ---- seara ---- unde doarme fiecare
export const DOARME = { vaca: 'grajd', gaina: 'cotet', oaie: 'tarc' };

// ---- ferma liberă ---- Treaba care urmează pe o fâșie, după cum arată ea acum (ca la `campul`).
export const TREABA = ['ara', 'seamana', 'uda', 'taie', 'ara'];
export const dupaTreaba = (stare) => (stare === 4 ? 1 : stare + 1);
export const DE_PUS = ['vaca', 'oaie', 'porc', 'gaina', 'iepure', 'copac', 'dovleac'];
export const CEL_MULT = 14;
const inauntru = (o, x, z, m) => Math.abs(x - o.x) < o.l / 2 + m && Math.abs(z - o.z) < o.a / 2 + m;
// Se poate pune oriunde pe iarbă: nu în clădiri, nu pe câmp, nu pe drum. În țarc, da.
export const ePeIarba = (x, z) => Math.abs(x) < 9.6 && z > -7.4 && z < DRUM_Z - 1.2 && !Object.entries(LOC).some(([k, o]) => k !== 'tarc' && inauntru(o, x, z, 0.35));
// Cel mai apropiat loc bun, căutat în cercuri tot mai mari, la un metru de ce e în `ocupate`. Rotunjit, ca salvarea să nu-l mute.
export function locBun(x, z, ocupate = []) {
  const rotund = (v) => +v.toFixed(2);
  for (let r = 0; r < 24; r += 0.4) for (let i = 0; i < 16; i++) {
    const p = { x: rotund(x + r * Math.cos(i * 0.3927)), z: rotund(z + r * Math.sin(i * 0.3927)) };
    if (ePeIarba(p.x, p.z) && ocupate.every((o) => Math.hypot(o.x - p.x, o.z - p.z) >= 1)) return p;
  }
  return { x: 0, z: 6 };
}
// Ce s-a salvat, curățat de orice nu se potrivește.
export function citita(t) {
  const fasii = PLANTE.map((_, i) => (Number.isInteger(t?.fasii?.[i]) && t.fasii[i] >= 0 && t.fasii[i] < 5 ? t.fasii[i] : 3));
  const puse = (Array.isArray(t?.puse) ? t.puse : []).filter((p) => DE_PUS.includes(p?.fel) && ePeIarba(p.x, p.z)).slice(0, CEL_MULT).map(({ fel, x, z }) => ({ fel, x, z }));
  return { fasii, puse };
}
