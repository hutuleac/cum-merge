// Vehiculele din „Câte roți?”, văzute de sus, cu fața spre dreapta. x = 0 e mijlocul.
// Simplificare: o roată de fiecare parte a osiei (camioanele reale au adesea roți duble în spate).
const osii = (fata, spate) => [...fata.map((x) => ({ x, vireaza: true })), ...spate.map((x) => ({ x, vireaza: false }))];

export const VEHICULE = [
  { id: 'masina', lung: 500, osii: osii([150], [-150]) },
  { id: 'camion-1-1', lung: 640, osii: osii([205], [-190]), culoare: '#e2402f', marfa: 'cutie' },
  { id: 'autobuz', lung: 760, osii: osii([235], [-215]) },
  { id: 'platforma-2', lung: 760, osii: osii([], [-120, -260]), marfa: 'lazi' },
  { id: 'camion-1-2', lung: 780, osii: osii([275], [-150, -285]), culoare: '#2f7fc1', marfa: 'nisip' },
  { id: 'platforma-3', lung: 860, osii: osii([], [-70, -205, -340]), marfa: 'tevi' },
  { id: 'camion-1-3', lung: 900, osii: osii([335], [-90, -225, -360]), culoare: '#2f9e58', marfa: 'busteni' },
  { id: 'camion-2-2', lung: 900, osii: osii([335, 200], [-215, -350]), culoare: '#ef7d22', marfa: 'malaxor' },
  { id: 'platforma-4', lung: 940, osii: osii([], [25, -110, -245, -380]), marfa: 'masina' },
  { id: 'platforma-joasa', lung: 1000, osii: osii([], [135, 0, -135, -270, -405]), marfa: 'excavator' },
  { id: 'autobuz-3', lung: 900, osii: osii([305], [-150, -285]), culoare: '#7b4fa3' },
  { id: 'camion-2-3', lung: 1000, osii: osii([385, 250], [-120, -255, -390]), culoare: '#7b4fa3', marfa: 'cutie' },
  { id: 'platforma-6', lung: 1000, osii: osii([], [193, 64, -65, -194, -323, -452]), marfa: 'racheta' },
  { id: 'camion-2-4', lung: 1000, osii: osii([385, 256], [-65, -194, -323, -452]), culoare: '#e2402f', marfa: 'busteni' },
];
const dupaId = (iduri) => iduri.map((id) => VEHICULE.find((v) => v.id === id));
// Ce vehicule se pot alege în fiecare rundă: toate cu același număr de roți.
export const RUNDE_CATE = [
  ['masina', 'camion-1-1', 'platforma-2'], ['autobuz', 'platforma-2', 'camion-1-1'],
  ['camion-1-2', 'platforma-3'], ['autobuz-3', 'platforma-3', 'camion-1-2'],
  ['camion-1-3', 'camion-2-2'], ['platforma-4', 'camion-2-2', 'camion-1-3'],
  ['platforma-joasa', 'camion-2-3'], ['platforma-6', 'camion-2-4'],
].map(dupaId);

// „Câte rămân?”: din câte roți, câte se scot, replica cu socoteala. `invers`: se vede restul și afli câte am scos.
const cuRoti = (n) => RUNDE_CATE.flat().filter((v, i, l) => v.osii.length * 2 === n && l.indexOf(v) === i);
const scadere = (din, scoate, fac, invers = false) => ({ din, scoate, fac, invers, vehicule: cuRoti(din) });
export const SCADERI = [
  scadere(4, 1, 'ridica-fara-4'), scadere(4, 2, 'ridica-minus-4'), scadere(6, 1, 'ridica-fara-6'), scadere(6, 2, 'ridica-minus-6'),
  scadere(6, 4, 'scade-6-4'), scadere(8, 2, 'scade-8-2'), scadere(8, 4, 'scade-8-4'), scadere(6, 2, 'ridica-minus-6', true),
];

// „Câte roți?”, rundele 9–16: fiecare are lista tuturor întrebărilor posibile, iar la rejucare vine alta (`altul`).
// Vehiculele care pleacă singure (fără cap tractor), după numărul de roți; unele sunt aceleași camioane, cu altă marfă.
const camion = (id, culoare, marfa) => ({ ...dupaId([id])[0], id: `${id}-${marfa}`, culoare, marfa });
export const SINGURE = {
  4: dupaId(['masina', 'camion-1-1', 'autobuz']),
  6: [...dupaId(['camion-1-2', 'autobuz-3']), camion('camion-1-2', '#e2402f', 'tevi')],
  8: dupaId(['camion-1-3', 'camion-2-2']),
  10: [...dupaId(['camion-2-3']), camion('camion-2-3', '#2f9e58', 'nisip')],
  12: [...dupaId(['camion-2-4']), camion('camion-2-4', '#2f7fc1', 'tevi')],
};
// Trei lăzi, fiecare prea mică singură, din care exact două fac împreună n.
export const perechea = (lazi, n) => [[0, 1], [0, 2], [1, 2]].filter(([i, j]) => lazi[i] + lazi[j] === n);
function lazile(n) {
  const toate = [];
  for (let a = 1; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) if (perechea([a, b, c], n).length === 1) toate.push([a, b, c]);
  return toate;
}
const iei = (n) => ({ fel: 'ia', n, variante: cuRoti(n).map((v) => ({ v })) });
const cine = (...din) => ({ fel: 'cine', variante: din.flatMap((n) => SINGURE[din[0]].flatMap((a) => SINGURE[din[1]].flatMap((b) => SINGURE[din[2]].map((c) => ({ n, vehicule: [a, b, c] }))))) });
const doua = (n) => ({ fel: 'doua', n, variante: lazile(n).flatMap((lazi) => cuRoti(n).map((v) => ({ v, lazi }))) });
const amandoua = (a, b) => ({ fel: 'amandoua', n: a + b, variante: SINGURE[a].flatMap((v) => SINGURE[b].filter((w) => w !== v).map((w) => ({ vehicule: [v, w] }))) });
export const CATE_GRELE = [iei(6), iei(8), cine(4, 6, 8), cine(8, 10, 12), doua(6), doua(8), amandoua(4, 6), amandoua(6, 6)];

// „Câte rămân?”, rundele 9–16. `apoi`: al doilea rând de roți stricate; `pune`: câte pui la loc înainte de întrebare;
// `ascuns`: locurile goale rămân sub prelată; `inceput`: roțile scoase stau pe jos și afli câte erau la început.
const grea = (fel, lista) => ({ fel, variante: lista.map(([din, scoate, alta = 0]) => ({ din, scoate, [fel === 'pune' ? 'pune' : 'apoi']: alta, vehicule: cuRoti(din) })) });
export const SCADERI_GRELE = [
  grea('apoi', [[8, 2, 1], [8, 1, 1], [8, 2, 2]]), grea('apoi', [[10, 3, 2], [10, 2, 2], [10, 2, 1]]),
  grea('pune', [[6, 3, 2], [6, 3, 1], [6, 4, 1]]), grea('pune', [[8, 4, 3], [8, 4, 2], [8, 5, 2]]),
  grea('ascuns', [[8, 3], [8, 2], [8, 4]]), grea('ascuns', [[10, 4], [10, 3], [10, 5]]),
  grea('inceput', [[6, 2], [4, 1], [8, 2]]), grea('inceput', [[8, 3], [10, 3], [6, 3]]),
];
export const rezultatul = (fel, { din, scoate, apoi = 0, pune = 0 }) => ({ ascuns: scoate, inceput: din }[fel] ?? din - scoate - apoi + pune);
// Sub prelata trasă peste spate: k locuri, cu unul mai mult jos decât sus când k e fără soț. Marginea ei trece printre osii și e oblică doar la mijloc.
export function subPrelata(v, k) {
  const x = v.osii.map((o) => o.x).sort((a, b) => a - b), jos = Math.ceil(k / 2), sus = k - jos;
  const marginea = (i) => (i ? x[i - 1] + 64 : x[0] - 80);
  return { locuri: locuri(v).filter((l) => x.indexOf(l.x) < (l.parte ? sus : jos)), sus: marginea(sus), jos: marginea(jos) };
}

// parte 0 = spre copil (jos), 1 = cealaltă. De la stânga la dreapta.
export function locuri(v) {
  const x = [...v.osii].sort((a, b) => a.x - b.x);
  return [0, 1].flatMap((parte) => x.map((o) => ({ x: o.x, y: parte ? -105 : 105, parte, vireaza: o.vireaza })));
}

// La viraj toate roțile se învârt în jurul aceluiași punct, aflat în dreptul osiei care nu virează:
// c.x e locul ei, c.r e cât de departe în lateral e punctul (+ spre dreapta vehiculului). Întoarce grade.
export const virare = (loc, c) => (Math.atan((loc.x - c.x) / (c.r - loc.y)) * 180) / Math.PI;
// Osia în dreptul căreia se întoarce vehiculul: mijlocul celor fixe; la un camion cu remorcă, doar ale camionului.
export function osiaFixa(v) {
  const x = v.osii.filter((o) => !o.vireaza && (!(v.remorca ?? v.remorci) || o.gata)).map((o) => o.x);
  return x.reduce((a, b) => a + b, 0) / x.length;
}

export function celMaiAproape(lista, p) {
  const dist = (l) => Math.hypot(l.x - p.x, l.y - p.y);
  return lista.filter((l) => !l.facut).sort((a, b) => dist(a) - dist(b))[0];
}

// Camion cu remorcă: camionul are deja roți (gata), remorca nu. `tip` spune câte osii are fiecare.
const TIPURI = {
  6: { camion: [370, 150], lung: 260, remorca: [-150] },
  8: { camion: [370, 150], lung: 340, remorca: [-257, -122] },
  10: { camion: [370, 150], lung: 440, remorca: [-370, -235, -100] },
  12: { camion: [400, 218, 90], lung: 440, remorca: [-370, -235, -100] },
};
const ROSU = '#e2402f', ALBASTRU = '#2f7fc1', VERDE = '#2f9e58', PORTOCALIU = '#ef7d22', MOV = '#7b4fa3';
const cuRemorca = (tip, culoare, marfa) => ({
  id: `remorca-${tip}-${marfa || 'goala'}`, lung: 960,
  osii: [...TIPURI[tip].camion.map((x, i) => ({ x, vireaza: !i, gata: true })), ...TIPURI[tip].remorca.map((x) => ({ x }))],
  camion: { id: 'camion', x: 260, lung: 430, culoare, marfa: 'cutie' },
  remorca: { lung: TIPURI[tip].lung, marfa },
});
// Întâi pui roțile și afli totalul; din runda a cincea știi totalul și afli câte lipsesc (`invers`).
export const REMORCI = [
  { vehicule: [cuRemorca(6, ROSU, ''), cuRemorca(6, ALBASTRU, 'tevi'), cuRemorca(6, VERDE, 'nisip')] },
  { vehicule: [cuRemorca(8, ALBASTRU, 'tevi'), cuRemorca(8, PORTOCALIU, 'busteni'), cuRemorca(8, MOV, 'nisip')] },
  { vehicule: [cuRemorca(10, VERDE, 'masina'), cuRemorca(10, ROSU, 'busteni'), cuRemorca(10, ALBASTRU, 'lazi')] },
  { vehicule: [cuRemorca(12, MOV, 'masina'), cuRemorca(12, PORTOCALIU, 'racheta'), cuRemorca(12, VERDE, 'tevi')] },
  { invers: true, vehicule: [cuRemorca(6, MOV, 'nisip'), cuRemorca(6, PORTOCALIU, ''), cuRemorca(6, ROSU, 'tevi')] },
  { invers: true, vehicule: [cuRemorca(8, VERDE, 'busteni'), cuRemorca(8, ROSU, 'nisip'), cuRemorca(8, ALBASTRU, '')] },
  { invers: true, vehicule: [cuRemorca(10, PORTOCALIU, 'racheta'), cuRemorca(10, MOV, 'lazi'), cuRemorca(10, VERDE, 'tevi')] },
  { invers: true, vehicule: [cuRemorca(12, ROSU, 'racheta'), cuRemorca(12, ALBASTRU, 'masina'), cuRemorca(12, MOV, 'busteni')] },
];

// Roți duble; la camioane, osia din față are deja roți simple. Mai târziu, și osii simple de completat.
const dubla = (x) => ({ x, dubla: true }), simpla = (x) => ({ x }), fata = (x) => ({ x, vireaza: true, gata: true });
export const DUBLE = [
  { vehicule: [{ id: 'camion-dublu-6', lung: 640, osii: [fata(205), dubla(-190)], culoare: MOV, marfa: 'cutie' }, { id: 'camion-dublu-6b', lung: 640, osii: [fata(205), dubla(-190)], culoare: VERDE, marfa: 'nisip' }] },
  { vehicule: [{ id: 'platforma-dubla-8', lung: 760, osii: [dubla(-120), dubla(-260)], marfa: 'lazi' }, { id: 'platforma-dubla-8b', lung: 760, osii: [dubla(-120), dubla(-260)], marfa: 'tevi' }] },
  { vehicule: [{ id: 'camion-dublu-10', lung: 780, osii: [fata(275), dubla(-150), dubla(-285)], culoare: PORTOCALIU, marfa: 'nisip' }, { id: 'camion-dublu-10b', lung: 780, osii: [fata(275), dubla(-150), dubla(-285)], culoare: ALBASTRU, marfa: 'busteni' }] },
  { vehicule: [{ id: 'platforma-dubla-12', lung: 900, osii: [dubla(-80), dubla(-220), dubla(-360)], marfa: 'racheta' }, { id: 'platforma-dubla-12b', lung: 900, osii: [dubla(-80), dubla(-220), dubla(-360)], marfa: 'masina' }] },
  { vehicule: [{ id: 'camion-mixt-8', lung: 840, osii: [fata(305), simpla(-170), dubla(-310)], culoare: ROSU, marfa: 'cutie' }, { id: 'camion-mixt-8b', lung: 840, osii: [fata(305), simpla(-170), dubla(-310)], culoare: VERDE, marfa: 'busteni' }] },
  { vehicule: [{ id: 'platforma-mixta-10', lung: 900, osii: [simpla(-80), dubla(-220), dubla(-360)], marfa: 'masina' }, { id: 'platforma-mixta-10b', lung: 900, osii: [simpla(-80), dubla(-220), dubla(-360)], marfa: 'lazi' }] },
  { vehicule: [{ id: 'camion-mixt-12', lung: 960, osii: [fata(365), simpla(-90), dubla(-230), dubla(-370)], culoare: MOV, marfa: 'malaxor' }, { id: 'camion-mixt-12b', lung: 960, osii: [fata(365), simpla(-90), dubla(-230), dubla(-370)], culoare: ALBASTRU, marfa: 'nisip' }] },
  { vehicule: [{ id: 'platforma-mixta-12', lung: 1000, osii: [simpla(20), simpla(-120), dubla(-260), dubla(-400)], marfa: 'racheta' }, { id: 'platforma-mixta-12b', lung: 1000, osii: [simpla(20), simpla(-120), dubla(-260), dubla(-400)], marfa: 'excavator' }] },
];

const laturi = (osii, f) => [1, -1].flatMap((s) => [...osii].sort((a, b) => a.x - b.x).map((o) => f(o, s)));
export const puse = (v) => laturi(v.osii.filter((o) => o.gata), (o, s) => ({ x: o.x, y: 105 * s, vireaza: !!o.vireaza }));
export const deCompletat = (v) => laturi(v.osii.filter((o) => !o.gata), (o, s) => ({ x: o.x, y: (o.dubla ? 130 : 105) * s, cate: o.dubla ? 2 : 1 }));
export const total = (v) => puse(v).length + deCompletat(v).reduce((t, l) => t + l.cate, 0);

// Văzute din lateral: când camionul e gol, una sau două osii se ridică de pe drum.
// `incarca`: pornește gol și îl încarci, iar osia coboară la loc.
const lateral = (culoare, x, sus, incarca = false) => ({ culoare, incarca, roti: x.map((a, i) => ({ x: a, ridicabila: sus.includes(i) })) });
const altfel = (culoare, x, sus, marfa, restul) => ({ ...lateral(culoare, x, sus), marfa, ...restul });
const L3 = [-320, -185, 330], L4 = [-320, -188, -56, 330], L5 = [-320, -188, -56, 196, 330], L6 = [-320, -190, -61, 68, 197, 330];
export const RIDICABILE = [
  lateral(ROSU, L3, [1]), lateral(ALBASTRU, L4, [2]), lateral(VERDE, L5, [2]), lateral(PORTOCALIU, L6, [2]),
  lateral(MOV, L4, [1, 2]), lateral(ROSU, L5, [1, 2]), lateral(ALBASTRU, L6, [1, 2]), lateral(VERDE, L5, [2], true),
  // De aici, la rejucare vin alte osii, altă culoare și altă marfă. Osia din față și cel puțin una motoare, din spate, rămân jos.
  { vehicule: [altfel(MOV, L5, [1, 2, 3], 'butoaie'), altfel(PORTOCALIU, L5, [0, 2, 3], 'busteni'), altfel(ALBASTRU, L5, [1, 2, 3], 'containere')] },
  { vehicule: [altfel(VERDE, L6, [2, 3, 4], 'busteni'), altfel(ROSU, L6, [0, 3, 4], 'containere'), altfel(MOV, L6, [2, 3, 4], 'butoaie')] },
  // `revine`: după ce s-au ridicat două, vine o marfă grea și osia aceasta coboară la loc.
  { vehicule: [altfel(ALBASTRU, L5, [1, 2], 'busteni', { revine: 2, grea: 'bolovan' }), altfel(VERDE, L5, [2, 3], 'butoaie', { revine: 2, grea: 'rezervor' }), altfel(PORTOCALIU, L5, [0, 2], 'containere', { revine: 0, grea: 'bolovan' })] },
  { vehicule: [altfel(ROSU, L6, [2, 3], 'butoaie', { revine: 2, grea: 'rezervor' }), altfel(MOV, L6, [3, 4], 'containere', { revine: 3, grea: 'bolovan' }), altfel(VERDE, L6, [0, 3], 'busteni', { revine: 0, grea: 'rezervor' })] },
  // Podul: `tone` se împart la osiile de pe drum. Trei sunt sus; copilul alege câte coboară.
  { fel: 'pod', vehicule: [altfel(ROSU, L5, [1, 2, 3], 'containere', { tone: 38 }), altfel(ALBASTRU, L5, [0, 2, 3], 'busteni', { tone: 28 }), altfel(MOV, L5, [1, 2, 3], 'butoaie', { tone: 48 })] },
  { fel: 'pod', vehicule: [altfel(VERDE, L6, [2, 3, 4], 'butoaie', { tone: 48 }), altfel(PORTOCALIU, L6, [0, 3, 4], 'containere', { tone: 58 }), altfel(ALBASTRU, L6, [2, 3, 4], 'busteni', { tone: 38 })] },
  // Poarta: osiile se ridică pe ascuns; pe sub ea se văd doar roțile de pe drum.
  { fel: 'poarta', vehicule: [altfel(VERDE, L5, [1, 2], 'containere'), altfel(MOV, L5, [1, 2, 3], 'busteni'), altfel(ROSU, L5, [2], 'butoaie')] },
  { fel: 'poarta', vehicule: [altfel(PORTOCALIU, L6, [0, 3, 4], 'butoaie'), altfel(ALBASTRU, L6, [2, 3], 'containere'), altfel(VERDE, L6, [1, 2, 3, 4], 'busteni')] },
];

// Podul de lemn: fiecare scândură ține o singură osie odată, deci contează cât apasă o osie, nu tot camionul.
export const TINE_SCANDURA = 10; // tone pe osie
export const peOsie = (tone, jos) => tone / jos;
export const cateOsii = (tone) => Math.ceil(tone / TINE_SCANDURA);
// Cât se lasă scândura sub roată, în pixeli: puțin cât ține, apoi din ce în ce mai mult.
export const indoire = (apasa) => 4 * Math.min(1, apasa / TINE_SCANDURA) + 45 * Math.max(0, apasa / TINE_SCANDURA - 1);
