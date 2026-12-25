import test from 'node:test';
import assert from 'node:assert/strict';
import { PERECHI, OPTIUNI_DUBLE, OSII, INCAP, LOCURI, catePerechi, locInPereche, perechile, urmatoarele, cuDuble, osiiDuble, egal } from '../js/perechi.js';
import { variante } from '../js/logica.js';

const deFel = (fel) => PERECHI.filter((r) => r.fel === fel);
const unSingurBun = (lista, bun) => { assert.equal(new Set(lista).size, 3); assert.equal(lista.filter((x) => x === bun).length, 1); assert.ok(lista.every(Number.isInteger)); };

test('perechi din roți libere: mereu rămâne una singură', () => {
  assert.deepEqual([5, 7, 9, 11].map(catePerechi), [2, 3, 4, 5]);
  assert.deepEqual([0, 1, 2, 6].map(locInPereche), [{ pereche: 0, jos: false }, { pereche: 0, jos: true }, { pereche: 1, jos: false }, { pereche: 3, jos: false }]);
  assert.deepEqual(deFel('grupeaza').map((r) => r.variante[0]), [7, 9]);
  for (const n of deFel('grupeaza').flatMap((r) => r.variante)) { assert.equal(n % 2, 1); for (let i = 0; i < 60; i++) unSingurBun(variante(catePerechi(n), Math.random, 1, 7), catePerechi(n)); }
});

test('numărat câte două: 14, apoi 16', () => {
  assert.deepEqual(deFel('doi').map((r) => r.variante.map((v) => perechile(v).length * 2)), [[14, 14, 14], [16, 16, 16]]);
  for (const r of deFel('doi')) {
    assert.equal(r.intreaba.at(-1), perechile(r.variante[0]).length * 2);
    for (const n of r.intreaba) for (let i = 0; i < 60; i++) { const o = urmatoarele(n); unSingurBun(o, n); assert.ok(Math.max(...o) <= 16 && o.includes(n - 1)); }
  }
});

test('câte osii sunt duble: un singur răspuns, altul la rejucare', () => {
  assert.equal(cuDuble(3, 2), 10); // 2 + 4 + 4
  for (const r of deFel('duble')) {
    const bune = r.variante.map(({ total, v }) => { const b = OPTIUNI_DUBLE.filter((d) => cuDuble(v.osii.length, d) === total); assert.equal(b.length, 1); assert.ok(v.osii.length >= 3); return b[0]; });
    assert.deepEqual([...bune].sort(), [1, 2, 3]);
  }
  assert.deepEqual(osiiDuble({ osii: [{ x: 305 }, { x: -170 }, { x: -310 }] }, 2).map((o) => o.x), [-310, -170]);
});

test('împărțit: șase osii, o singură împărțeală egală, și loc destul ca să iasă și strâmb', () => {
  for (const r of deFel('imparte')) {
    const toate = (k, rest) => (k === 1 ? (rest <= INCAP ? [[rest]] : []) : Array.from({ length: Math.min(INCAP, rest) + 1 }, (_, n) => toate(k - 1, rest - n).map((l) => [n, ...l])).flat());
    const feluri = toate(r.camioane, OSII);
    assert.deepEqual(feluri.filter(egal), [Array(r.camioane).fill(12 / 2 / r.camioane)]);
    assert.ok(feluri.length >= 3); // la două camioane: 2+4, 3+3, 4+2
    for (const v of r.variante) assert.equal(v.length, r.camioane + 1); // culorile și marfa
  }
  const x = [...LOCURI].sort((a, b) => a - b);
  for (let i = 1; i < x.length; i++) assert.ok(x[i] - x[i - 1] >= 100); // roata are 92
});

test('roțile nu se ating și încap pe vehicul', () => {
  for (const v of [...deFel('doi').flatMap((r) => r.variante), ...deFel('duble').flatMap((r) => r.variante.map((q) => q.v))]) {
    const x = v.osii.map((o) => o.x).sort((a, b) => a - b);
    for (let i = 1; i < x.length; i++) assert.ok(x[i] - x[i - 1] >= 128, v.id);
    assert.ok(v.lung <= 1000 && x[0] - 46 >= -v.lung / 2, v.id);
  }
});
