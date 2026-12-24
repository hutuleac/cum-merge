import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, LOCURI, cati, pePas, raspunsul, imparte, sterse } from '../js/statie.js';
import { variante } from '../js/logica.js';
import { CATI } from '../js/desen-statie.js';
import { CERINTE } from '../js/cerinte.js';

test('răspunsul, socotit de mână pentru fiecare rundă', () => {
  assert.deepEqual(RUNDE.map(raspunsul), [3, 5, 3, 4, 7, 6, 5, 9, 6, 7, 7, 7, 3, 3, 5, 9]);
  assert.deepEqual(RUNDE.slice(10).map(pePas), [[5, 7], [4, 7], [8], [6], [7, 5], [6, 9]]);
});

test('încap toți, coboară doar cine era, fiecare are altă înfățișare, iar cifrele nu trec de 10', () => {
  for (const r of RUNDE) {
    let sunt = r.erau;
    for (const { coboara = 0, urca = 0 } of r.statii) {
      assert.ok(coboara < sunt && urca <= 4, 'pe trotuar încap patru');
      sunt += urca - coboara;
      assert.ok(sunt <= LOCURI.length);
    }
    assert.ok(r.erau + r.statii.reduce((t, s) => t + (s.urca ?? 0), 0) <= CATI);
    for (let i = 0; i < 40; i++) {
      const v = variante(raspunsul(r), Math.random, 1, 10);
      assert.ok(v.includes(raspunsul(r)) && v.every((c) => c >= 1 && c <= 10) && new Set(v).size === 3);
    }
  }
});

test('la întrebarea întoarsă, desenul cerinței are cifrele rundei', () => {
  for (const r of RUNDE.filter((q) => q.invers)) {
    assert.deepEqual([...CERINTE[`statia-${r.invers}`].matchAll(/>(\d+)<\/text>/g)].map(([, n]) => +n), [r.erau, cati(r)]);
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
