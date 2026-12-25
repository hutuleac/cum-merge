// „Ce s-a stricat?”: defectele, rundele și locurile unde se caută cu lupa. Fără DOM, testat.
export const VECHI = ['roata', 'apa', 'bec', 'baterie'];
export const TOATE = [...VECHI, 'stergator', 'ulei', 'curea', 'toba'];
export const NOI_DE_LA = 8; // de la runda a noua, tava poate avea oricare dintre cele opt piese

// Întâi câte unul, apoi două deodată, apoi toate patru. Se repară în orice ordine.
// De la a noua: un defect nou în fiecare; apoi locul se caută cu lupa; apoi trei la întâmplare; la sfârșit, revizia.
export const RUNDE = [['roata'], ['apa'], ['bec'], ['baterie'], ['roata', 'bec'], ['apa', 'baterie'], ['roata', 'apa'], VECHI,
  ['stergator'], ['ulei'], ['curea'], ['toba'], { cauta: 1 }, { cauta: 2 }, { cate: 3 }, { revizie: 3 }];

// Cu bateria goală motorul nu merge deloc: cureaua nu scârțâie, iar toba nu face zgomot.
export const merg = (d) => !(d.includes('baterie') && (d.includes('curea') || d.includes('toba')));

// Locurile de pe mașină, în coordonatele desenului, cu ce se află în fiecare. Cele de sub capotă și parbrizul se văd într-o lupă mare.
export const LOCURI = [
  { id: 'motor', x: 300, y: 340, parti: ['apa', 'baterie', 'curea'] },
  { id: 'toba', x: 236, y: 474, parti: ['toba'] },
  { id: 'ulei', x: 438, y: 476, parti: ['ulei'] },
  { id: 'geam', x: 600, y: 304, parti: ['stergator'] },
  { id: 'roata', x: 650, y: 460, parti: ['roata'] },
  { id: 'far', x: 742, y: 362, parti: ['bec'] },
];
export const loculLui = (defect) => LOCURI.find((l) => l.parti.includes(defect));
// Cel mai apropiat loc, dacă degetul e destul de aproape de el.
export function locLa(p, raza = 90) {
  const [l] = [...LOCURI].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
  return Math.hypot(l.x - p.x, l.y - p.y) <= raza ? l : null;
}

function combinatii(lista, n) {
  if (!n) return [[]];
  return lista.flatMap((d, i) => combinatii(lista.slice(i + 1), n - 1).map((c) => [d, ...c]));
}
const locuriDiferite = (c) => new Set(c.map(loculLui)).size === c.length;
// Ce se poate strica împreună, după felul rundei. La căutat, pana și farul se văd de departe: n-ar mai fi nimic de găsit.
// Bateria nu intră nici acolo, nici la revizie: farurile stinse ar trimite lupa la un loc bun, iar motorul bun n-ar avea cum să pornească.
export function posibile(r) {
  if (Array.isArray(r)) return [r];
  if (r.cauta) return combinatii(TOATE.filter((d) => !['roata', 'bec', 'baterie'].includes(d)), r.cauta).filter(locuriDiferite);
  if (r.revizie) return combinatii(TOATE.filter((d) => !['roata', 'baterie'].includes(d)), r.revizie).filter(locuriDiferite);
  return combinatii(TOATE, r.cate).filter(merg);
}
export const stricate = (r, rnd = Math.random) => { const p = posibile(r); return p[Math.floor(rnd() * p.length)]; };

// Ce piese pot sta pe tavă.
export const pieseLa = (runda) => (runda < NOI_DE_LA ? VECHI : TOATE);

// Reparațiile noi, ca numere.
// Ștergătorul: unghiul lamei față de verticală, cât îl lasă brațul.
export const LAMA = { capat: 58, lung: 140 };
export const unghiLama = (u) => Math.max(-LAMA.capat, Math.min(LAMA.capat, u));
// O trecere e socotită când lama ajunge la celălalt capăt.
export const alaltCapat = (u, parte) => (parte < 0 ? u > LAMA.capat - 8 : u < 8 - LAMA.capat);
// Cheia cu clichet: strânge doar în jos (în sensul acelor de ceas); înapoi doar clănțăne.
export const strans = (de, la) => Math.max(0, la - de);

// Cureaua întinsă peste mai multe roți: conturul care le cuprinde pe toate, ca un elastic.
export function conturCurea(roti, bucati = 48) {
  const p = roti.flatMap(({ x, y, r }) => Array.from({ length: bucati }, (_, i) => { const a = (i * 2 * Math.PI) / bucati; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const jumatate = (lista) => {
    const h = [];
    for (const q of lista) {
      while (h.length > 1) {
        const [a, b] = h.slice(-2);
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        h.pop();
      }
      h.push(q);
    }
    return h.slice(0, -1);
  };
  return [...jumatate(p), ...jumatate(p.reverse())];
}
