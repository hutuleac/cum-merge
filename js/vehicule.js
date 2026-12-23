// Vehiculele din „Câte roți?”, văzute de sus, cu fața spre dreapta. x = 0 e mijlocul.
// Simplificare: o roată de fiecare parte a osiei (camioanele reale au adesea roți duble în spate).
import { amesteca } from './logica.js';

const osii = (fata, spate) => [...fata.map((x) => ({ x, vireaza: true })), ...spate.map((x) => ({ x, vireaza: false }))];

// La fiecare alegere apare câte un vehicul din fiecare raft.
export const VEHICULE = [
  { id: 'masina', treapta: 1, raft: 'a', lung: 500, osii: osii([150], [-150]) },
  { id: 'camion-1-1', treapta: 1, raft: 'b', lung: 640, osii: osii([205], [-190]), culoare: '#e2402f', marfa: 'cutie' },
  { id: 'autobuz', treapta: 1, raft: 'b', lung: 760, osii: osii([235], [-215]) },
  { id: 'platforma-2', treapta: 1, raft: 'c', lung: 760, osii: osii([], [-120, -260]), marfa: 'lazi' },
  { id: 'camion-1-2', treapta: 2, raft: 'a', lung: 780, osii: osii([275], [-150, -285]), culoare: '#2f7fc1', marfa: 'nisip' },
  { id: 'platforma-3', treapta: 2, raft: 'a', lung: 860, osii: osii([], [-70, -205, -340]), marfa: 'tevi' },
  { id: 'camion-1-3', treapta: 2, raft: 'b', lung: 900, osii: osii([335], [-90, -225, -360]), culoare: '#2f9e58', marfa: 'busteni' },
  { id: 'camion-2-2', treapta: 2, raft: 'b', lung: 900, osii: osii([335, 200], [-215, -350]), culoare: '#ef7d22', marfa: 'malaxor' },
  { id: 'platforma-4', treapta: 2, raft: 'c', lung: 940, osii: osii([], [25, -110, -245, -380]), marfa: 'masina' },
  { id: 'platforma-joasa', treapta: 2, raft: 'c', lung: 1000, osii: osii([], [135, 0, -135, -270, -405]), marfa: 'excavator' },
];

// parte 0 = spre copil (jos), 1 = cealaltă. De la stânga la dreapta.
export function locuri(v) {
  const x = [...v.osii].sort((a, b) => a.x - b.x);
  return [0, 1].flatMap((parte) => x.map((o) => ({ x: o.x, y: parte ? -105 : 105, parte, vireaza: o.vireaza })));
}

export function oferta(treapta, jucate) {
  return ['a', 'b', 'c'].map((raft) => {
    const r = amesteca(VEHICULE.filter((v) => v.treapta === treapta && v.raft === raft));
    return r.find((v) => !jucate.has(v.id)) ?? r[0];
  });
}

export function celMaiAproape(lista, p) {
  const dist = (l) => Math.hypot(l.x - p.x, l.y - p.y);
  return lista.filter((l) => !l.facut).sort((a, b) => dist(a) - dist(b))[0];
}

// Camion cu remorcă: camionul are deja roți (gata), remorca nu.
const cuRemorca = (n, lung, osiiRemorca, marfa) => ({
  id: `remorca-${n}`, lung: 960,
  osii: [{ x: 370, vireaza: true, gata: true }, { x: 150, gata: true }, ...osiiRemorca.map((x) => ({ x }))],
  camion: { id: 'camion', x: 260, lung: 430, culoare: ['#e2402f', '#2f7fc1', '#2f9e58'][n - 1], marfa: 'cutie' },
  remorca: { lung, marfa },
});
export const REMORCI = [
  cuRemorca(1, 260, [-150], ''),
  cuRemorca(2, 340, [-257, -122], 'tevi'),
  cuRemorca(3, 440, [-370, -235, -100], 'masina'),
];

// Roți duble în spate; la camioane, osia din față are deja roți simple.
const dubla = (x) => ({ x, dubla: true });
export const DUBLE = [
  { id: 'camion-dublu-1', lung: 640, osii: [{ x: 205, vireaza: true, gata: true }, dubla(-190)], culoare: '#7b4fa3', marfa: 'cutie' },
  { id: 'platforma-dubla', lung: 760, osii: [dubla(-120), dubla(-260)], marfa: 'lazi' },
  { id: 'camion-dublu-2', lung: 780, osii: [{ x: 275, vireaza: true, gata: true }, dubla(-150), dubla(-285)], culoare: '#ef7d22', marfa: 'nisip' },
];

const laturi = (osii, f) => [1, -1].flatMap((s) => [...osii].sort((a, b) => a.x - b.x).map((o) => f(o, s)));
export const puse = (v) => laturi(v.osii.filter((o) => o.gata), (o, s) => ({ x: o.x, y: 105 * s, vireaza: !!o.vireaza }));
export const deCompletat = (v) => laturi(v.osii.filter((o) => !o.gata), (o, s) => ({ x: o.x, y: (o.dubla ? 130 : 105) * s, cate: o.dubla ? 2 : 1 }));
export const total = (v) => puse(v).length + deCompletat(v).reduce((t, l) => t + l.cate, 0);

// Văzute din lateral: când camionul e gol, o osie se ridică de pe drum.
const lateral = (id, culoare, x, sus) => ({ id, culoare, roti: x.map((a) => ({ x: a, ridicabila: a === sus })) });
export const RIDICABILE = [
  lateral('gol-3', '#e2402f', [-320, -185, 330], -185),
  lateral('gol-4', '#2f7fc1', [-320, -188, -56, 330], -56),
  lateral('gol-5', '#2f9e58', [-320, -188, -56, 196, 330], -56),
];
