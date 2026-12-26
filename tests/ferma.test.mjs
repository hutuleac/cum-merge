import test from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../js/ferma.js';

test('clădirile, țarcul și câmpul nu se calcă și încap între gardul din spate și drum', () => {
  const l = Object.entries(F.LOC);
  for (const [n, o] of l) assert.ok(Math.abs(o.x) + o.l / 2 <= 11 && o.z - o.a / 2 > -8 && o.z + o.a / 2 < F.DRUM_Z - 1, n);
  l.forEach(([n, a], i) => l.slice(i + 1).forEach(([m, b]) => assert.ok(Math.abs(a.x - b.x) >= (a.l + b.l) / 2 || Math.abs(a.z - b.z) >= (a.a + b.a) / 2, `${n} și ${m}`)));
});
test('câmpul trece prin arat, semănat, copt și miriște', () => {
  assert.deepEqual(F.ETAPE.map((_, n) => F.campul(n)), [0, 0, 0, 0, 0, 1, 2, 3, 4, 4, 4, 4, 3, 3]);
  for (let n = 4; n < 8; n++) assert.equal(F.campul(n + 1), F.campul(n) + 1);
});
test('fâșiile umplu câmpul', () => {
  assert.ok(Math.abs(F.fasieZ(0) - F.FASIE / 2 - (F.LOC.camp.z - F.LOC.camp.a / 2)) < 1e-9);
  assert.ok(Math.abs(F.fasieZ(2) + F.FASIE / 2 - (F.LOC.camp.z + F.LOC.camp.a / 2)) < 1e-9);
});
test('tractorul merge după deget, cu viteza lui și niciodată înapoi', () => {
  assert.equal(F.inainteaza(0.5, 0.2, 0.05), 0.5);
  assert.equal(F.inainteaza(0.99, 5, 1), 1);
  assert.ok(Math.abs(F.inainteaza(0, 1, 1, 4.2) - 0.5) < 1e-9); // 4,2 m din 8,4
  assert.equal(F.inainteaza(0, 0.1, 1), 0.1);
});
test('prin ușa grajdului încape vaca doar la una din trei', () => {
  assert.deepEqual(F.USI.filter(F.incape).map((u) => u.fel), ['buna']);
});
test('fiecare gol din gard are scândura lui, iar celelalte sunt prea scurte sau prea lungi', () => {
  const l = F.GOLURI.map((g) => g.l);
  assert.equal(new Set(l).size, 3);
  assert.equal(F.potrivire(2.2, 1), -1); assert.equal(F.potrivire(1, 1.6), 1); assert.equal(F.potrivire(1.6, 1.6), 0);
  F.GOLURI.forEach((g, i) => { const n = F.GOLURI[i + 1]; if (n) assert.ok(g.x + g.l < n.x); assert.ok(g.x >= F.LOC.tarc.x - F.LOC.tarc.l / 2 && g.x + g.l <= F.LOC.tarc.x + F.LOC.tarc.l / 2); });
});
test('doar sub sticlă e și lumină, și cald', () => assert.deepEqual(Object.keys(F.HUSE).filter(F.cresc), ['sticla']));
test('un singur loc al aspersorului udă toate fâșiile, celelalte măcar una', () => {
  const n = F.ASPERSOR.map((p) => F.udate(p).length);
  assert.equal(n[0], 3);
  assert.ok(n.slice(1).every((k) => k > 0 && k < 3), String(n));
});
test('fiecare animal are altă mâncare', () => assert.equal(new Set(Object.values(F.MANCARE)).size, 4));
test('ouăle se numără până la patru, iar un cuib e fără ouă', () => { assert.equal(F.totalOua, 4); assert.equal(F.OUA.filter((n) => !n).length, 1); });
test('comenzile de la piață cer 2 sau 3 lucruri, iar ce mai trebuie scade', () => {
  for (const c of F.COMENZI) assert.ok(c.length >= 2 && c.length <= 3 && c.every((m) => F.MARFA.includes(m)));
  assert.deepEqual(F.maiTrebuie(['oua', 'oua', 'lapte'], ['oua']), ['lapte', 'oua']);
  assert.deepEqual(F.maiTrebuie(['oua'], ['oua']), []);
});
test('la ferma liberă, treburile se țin lanț: arat, semănat, udat, tăiat și iar arat', () => {
  let s = 0; const facute = [];
  for (let i = 0; i < 6; i++) { facute.push(F.TREABA[s]); s = F.dupaTreaba(s); }
  assert.deepEqual(facute, ['ara', 'seamana', 'uda', 'taie', 'ara', 'seamana']);
});
test('un lucru ajunge mereu pe iarbă, oricât de aiurea e lăsat', () => {
  assert.ok(!F.ePeIarba(F.LOC.grajd.x, F.LOC.grajd.z)); assert.ok(!F.ePeIarba(F.LOC.camp.x, F.LOC.camp.z)); assert.ok(!F.ePeIarba(0, F.DRUM_Z)); assert.ok(F.ePeIarba(F.LOC.tarc.x, F.LOC.tarc.z));
  for (let x = -20; x <= 20; x += 2.5) for (let z = -12; z <= 14; z += 2) { const p = F.locBun(x, z); assert.ok(F.ePeIarba(p.x, p.z), `${x},${z}`); }
  assert.deepEqual(F.locBun(-1, 6), { x: -1, z: 6 });
});
test('locul dat unui lucru rămâne bun și după salvare, iar cele puse singure nu se calcă', () => {
  for (let i = 0; i < 1500; i++) { const p = F.locBun(((i * 7.31) % 22) - 11, ((i * 3.17) % 18) - 9), q = F.citita({ puse: [{ fel: 'oaie', ...JSON.parse(JSON.stringify(p)) }] }).puse[0]; assert.ok(q && q.x === p.x && q.z === p.z, `${p.x},${p.z}`); assert.equal(p.x, +p.x.toFixed(2)); }
  const puse = []; for (let i = 0; i < F.CEL_MULT; i++) puse.push(F.locBun(-1, 6, puse));
  puse.forEach((a, i) => puse.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 1)));
});
test('ferma salvată se citește și când datele sunt stricate', () => {
  assert.deepEqual(F.citita(null), { fasii: [3, 3, 3], puse: [] });
  assert.deepEqual(F.citita({ fasii: [1, 9, 'x'], puse: [{ fel: 'vaca', x: -1, z: 6 }, { fel: 'dragon', x: 0, z: 6 }, { fel: 'oaie', x: 4.4, z: 2 }, null] }), { fasii: [1, 3, 3], puse: [{ fel: 'vaca', x: -1, z: 6 }] });
  assert.equal(F.citita({ puse: Array(40).fill({ fel: 'oaie', x: 0, z: 6 }) }).puse.length, F.CEL_MULT);
});
