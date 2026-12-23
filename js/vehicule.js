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
