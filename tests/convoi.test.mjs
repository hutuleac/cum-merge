import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, sirul, grupuri, loculDin, PAS } from '../js/convoi.js';
import { convoiul } from '../js/desen-convoi.js';

const fel = (v) => v.split(':')[0];
// Se repetă la fiecare p locuri, cu p cel mult jumătate din șir: grupul se vede cel puțin de două ori.
const seRepeta = (s) => Array.from({ length: Math.floor(s.length / 2) }, (_, i) => i + 1).some((p) => s.every((v, i) => i < p || v === s[i - p]));

test('ce lipsește, scris de mână pentru fiecare rundă', () => {
  assert.deepEqual(RUNDE.map((r) => r.lipsa.map((i) => fel(sirul(r)[i])).join(' ')), [
    'autobuz', 'camion', 'pompieri', 'porsche', 'autobuz', 'pompieri', 'porsche tractor', 'tractor', 'pompieri', 'masina camion', 'autobuz', 'masina masina camion',
  ]);
});

test('un singur răspuns bun: orice altă completare strică șirul', () => {
  for (const r of RUNDE) {
    let completari = [sirul(r)];
    for (const i of r.lipsa) completari = completari.flatMap((s) => r.tava.map((v) => s.with(i, v)));
    const bune = new Set(completari.filter(seRepeta).map((s) => s.join()));
    assert.deepEqual([...bune], [sirul(r).join()]);
  }
});

test('trei variante diferite, iar grupul întreg se vede măcar o dată înainte de gol', () => {
  for (const r of RUNDE) {
    assert.equal(new Set(r.tava).size, 3);
    assert.ok(r.lipsa.every((i) => r.tava.includes(sirul(r)[i])));
    assert.ok(r.lipsa[0] >= r.grup.length && r.n >= 2 * r.grup.length);
  }
});

test('convoiul încape pe ecran și fiecare vehicul are desen', () => {
  for (const r of RUNDE) {
    const x = loculDin(r.n);
    assert.ok(x(0) - PAS / 2 > 36 && x(r.n - 1) + PAS / 2 < 1080, String(r.n));
    assert.deepEqual(grupuri(r).flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)), Array.from({ length: r.n }, (_, i) => i));
    for (const v of new Set([...r.grup, ...r.tava])) { assert.match(convoiul(v), /class="roata/); assert.doesNotMatch(convoiul(v), /\sid="|undefined|NaN/); }
  }
});
