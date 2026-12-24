import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, LOCURI, cati, imparte, sterse } from '../js/statie.js';
import { variante } from '../js/logica.js';

test('câți rămân în autobuz, socotit de mână pentru fiecare rundă', () => {
  assert.deepEqual(RUNDE.map(cati), [3, 5, 3, 3, 7, 6, 5, 9, 6, 7]);
});

test('încap toți, coboară doar cine era, iar cifrele nu trec de 10', () => {
  for (const r of RUNDE) {
    assert.ok(r.coboara < r.erau && r.erau <= LOCURI.length && cati(r) <= LOCURI.length);
    assert.ok(r.urca <= 4, 'pe trotuar încap patru');
    for (let i = 0; i < 40; i++) {
      const v = variante(cati(r), Math.random, 1, 10);
      assert.ok(v.includes(cati(r)) && v.every((c) => c >= 1 && c <= 10) && new Set(v).size === 3);
    }
  }
});

test('covrigii: unul de om, restul la șofer', () => {
  assert.deepEqual(imparte(5, 7), { dati: 5, fara: 2, inPlus: 0 });
  assert.deepEqual(imparte(7, 7), { dati: 7, fara: 0, inPlus: 0 });
  assert.deepEqual(imparte(9, 7), { dati: 7, fara: 0, inPlus: 2 });
});

test('orice geam se poate șterge atingându-l, fără să le ștergi pe toate deodată', () => {
  for (const l of LOCURI) {
    const s = sterse(LOCURI, l);
    assert.ok(s.includes(l) && s.length < 4);
  }
});
