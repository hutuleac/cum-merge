import test from 'node:test';
import assert from 'node:assert/strict';
import { VEHICULE, locuri, oferta, celMaiAproape } from '../js/vehicule.js';

const dupa = Object.fromEntries(VEHICULE.map((v) => [v.id, v]));

test('numărul de roți e cel al vehiculului real', () => {
  const asteptat = {
    masina: 4, 'camion-1-1': 4, autobuz: 4, 'platforma-2': 4,
    'camion-1-2': 6, 'platforma-3': 6,
    'camion-1-3': 8, 'camion-2-2': 8, 'platforma-4': 8, 'platforma-joasa': 10,
  };
  assert.deepEqual(Object.fromEntries(VEHICULE.map((v) => [v.id, locuri(v).length])), asteptat);
});

test('virează doar osiile din față; la camionul 2+2, două odată', () => {
  const vireaza = (id) => dupa[id].osii.filter((o) => o.vireaza).length;
  assert.equal(vireaza('camion-2-2'), 2);
  assert.equal(vireaza('camion-1-3'), 1);
  assert.equal(vireaza('platforma-joasa'), 0);
});

test('locurile sunt destul de depărtate pentru degete (128 px) și încap pe ecran', () => {
  for (const v of VEHICULE) {
    const x = v.osii.map((o) => o.x).sort((a, b) => a - b);
    for (let i = 1; i < x.length; i++) assert.ok(x[i] - x[i - 1] >= 128, v.id);
    assert.ok(v.lung <= 1000 && x[0] - 46 >= -v.lung / 2, v.id);
  }
});

test('oferta are 3 vehicule diferite, de treapta cerută, întâi cele nejucate', () => {
  for (const treapta of [1, 2]) {
    const prima = oferta(treapta, new Set());
    assert.equal(new Set(prima.map((v) => v.id)).size, 3);
    for (const v of prima) assert.equal(locuri(v).length > 5, treapta === 2);
  }
  assert.ok(oferta(2, new Set(['camion-1-3'])).some((v) => v.id === 'camion-2-2'));
});

test('roata trasă merge la cel mai apropiat loc liber', () => {
  const l = [{ x: 0, y: -105 }, { x: 135, y: -105, facut: 1 }, { x: 270, y: -105 }];
  assert.equal(celMaiAproape(l, { x: 140, y: -60 }), l[2]); // 135 e ocupat; 270 e la 130, 0 e la 140
  assert.equal(celMaiAproape(l, { x: 20, y: -100 }), l[0]);
});
