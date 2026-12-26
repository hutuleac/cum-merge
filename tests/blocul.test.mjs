import test from 'node:test';
import assert from 'node:assert/strict';
import { CULORI, LUCRURI, CEL_MULT, LUCRURI_MULT, etajulLa, locIntre, insereaza, tronsoanePentru, potrivit, locNou, citit } from '../js/blocul.js';

test('degetul nimerește etajul: fiecare are 1,5 m, de la 0,15 în sus', () => {
  assert.equal(etajulLa(0.1, 3), null);
  assert.equal(etajulLa(0.2, 3), 0);
  assert.equal(etajulLa(1.7, 3), 1);
  assert.equal(etajulLa(4.6, 3), 3 - 1);
  assert.equal(etajulLa(4.7, 3), null);
  assert.equal(etajulLa(1, 0), null);
});

test('un etaj scos intră între celelalte unde e lăsat, niciodată în afara lor', () => {
  assert.deepEqual([-3, 0.2, 1.6, 2.6, 40].map((y) => locIntre(y, 3)), [0, 0, 1, 2, 3]);
  assert.deepEqual(insereaza(['a', 'b'], 1, 'c'), ['a', 'c', 'b']);
});

test('macaraua trece peste blocul cel mai înalt și peste un copac de pe el', () => {
  for (let n = 0; n <= CEL_MULT; n++) assert.ok(tronsoanePentru(n) * 2 + 0.35 >= 0.15 + n * 1.5 + 2.8, `${n} etaje`);
});

test('lucrurile stau în curte sau pe acoperiș, nu în bloc', () => {
  assert.ok(potrivit({ x: 0, z: 0 }).z >= 3.8);
  assert.equal(potrivit({ x: 50, z: 5 }).x, 6.2);
  assert.ok(Math.abs(potrivit({ x: 9, z: 9, sus: true }).x) < 3.2);
});

test('fiecare lucru nou vine pe un loc liber, iar panoul pe acoperiș', () => {
  const puse = [];
  for (let i = 0; i < LUCRURI_MULT; i++) {
    const l = locNou('copac', puse, 2);
    assert.ok(puse.every((q) => Math.hypot(q.x - l.x, q.z - l.z) >= 1.4), `al ${i + 1}-lea`);
    assert.deepEqual(potrivit(l), l);
    puse.push(l);
  }
  assert.equal(locNou('panou', [], 2).sus, true);
  assert.equal(locNou('panou', [], 0).sus, false);
});

test('blocul salvat se citește și când datele sunt stricate', () => {
  assert.deepEqual(citit(null), { etaje: [], lucruri: [], noapte: false });
  assert.deepEqual(citit({ etaje: 'x', lucruri: [{ f: 'dragon', x: 1, z: 1 }, { f: 'copac', x: null, z: 1 }] }), { etaje: [], lucruri: [], noapte: false });
  assert.equal(citit({ etaje: Array(20).fill({ c: 'crem' }) }).etaje.length, CEL_MULT);
  assert.equal(citit({ etaje: [], lucruri: [{ f: 'copac', x: 0, z: 0, sus: true }] }).lucruri[0].sus, false); // fără etaje nu există acoperiș
  const bun = { etaje: CULORI.map((c) => ({ c, aprins: true })), lucruri: LUCRURI.map((f, i) => ({ f, x: i, z: 5, sus: false })), noapte: true };
  assert.deepEqual(citit(JSON.parse(JSON.stringify(bun))), bun);
});
