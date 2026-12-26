import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, COMENZI, citeste, ruleaza, rezolva, sfat, adauga } from '../js/robot.js';

const harti = RUNDE.map(citeste);
const mica = (harta, comenzi = COMENZI, locuri = 8) => citeste({ harta, comenzi, locuri });

test('robotul face exact ce i se spune', () => {
  const h = mica(['>.', '.F']);
  // Înainte la (1, 0), se întoarce spre dreapta lui, deci în jos, apoi înainte la (1, 1).
  const r = ruleaza(h, ['inainte', 'dreapta', 'inainte']);
  assert.deepEqual(r.pasi.map(({ s }) => [s.c, s.l, s.dir]), [[1, 0, 0], [1, 0, 1], [1, 1, 1]]);
  assert.equal(r.final, 'gata');
  // La stânga ar ieși de pe hartă: stă pe loc.
  const m = ruleaza(h, ['stanga', 'inainte', 'inainte']);
  assert.equal(m.final, 'margine');
  assert.equal(m.pasi.length, 2);
  assert.deepEqual([m.s.c, m.s.l], [0, 0]);
});

test('balta, copacul și vaca îl opresc; claxonul mută vaca, dar doar din față', () => {
  assert.equal(ruleaza(mica(['>oF']), ['inainte']).final, 'balta');
  assert.equal(ruleaza(mica(['>TF']), ['inainte']).final, 'copac');
  const h = mica(['>.VF']);
  assert.equal(ruleaza(h, ['claxon', 'inainte', 'inainte']).final, 'vaca'); // claxonul a fost prea departe
  assert.equal(ruleaza(h, ['inainte', 'claxon', 'inainte', 'inainte']).final, 'gata');
});

test('acasă ajunge abia cu tot ce era de luat', () => {
  const h = mica(['>*F']);
  assert.equal(ruleaza(h, ['inainte', 'inainte']).final, 'uitat');
  assert.equal(ruleaza(h, ['ia', 'inainte', 'ia', 'inainte']).final, 'gata'); // luat din gol nu strică nimic
  assert.equal(ruleaza(h, ['inainte']).final, 'departe');
});

test('„de la capăt” repetă programul până ajunge și se oprește, dacă se învârte degeaba', () => {
  assert.equal(ruleaza(mica(['>....F']), ['inainte', 'iar']).pasi.filter((p) => p.comanda === 'inainte').length, 5);
  const r = ruleaza(mica(['>.F']), ['stanga', 'iar']);
  assert.equal(r.final, 'departe');
  assert.ok(r.pasi.length < 12);
  assert.equal(ruleaza(mica(['>.F']), ['iar']).final, 'departe');
});

test('orice rundă se rezolvă în locurile ei, cu cel mult opt comenzi, și nu se rezolvă din întâmplare', () => {
  assert.equal(harti.length, 20);
  harti.forEach((h, i) => {
    const n = `runda ${i + 1}`, p = rezolva(h);
    assert.ok(RUNDE[i].harta.every((r) => r.length === h.col) && h.start && h.final, n);
    assert.ok(p && p.length >= 2 && p.length <= h.locuri && h.locuri <= 8, n);
    assert.equal(ruleaza(h, p).final, 'gata', n);
    assert.ok(h.comenzi.every((c) => COMENZI.includes(c)) && p.every((c) => h.comenzi.includes(c)), n);
    // Ce apare nou în tavă e și de folos.
    for (const [c, are] of [['ia', h.lucruri.length], ['claxon', h.vaci.length]]) assert.equal(h.comenzi.includes(c), are > 0, `${n} ${c}`);
    // Unde e „de la capăt”, fără el nu încape.
    if (h.comenzi.includes('iar')) assert.equal(rezolva(h, [], false), null, n);
  });
  const lungimi = harti.slice(0, 13).map((h) => rezolva(h).length);
  assert.ok(lungimi[0] === 3 && Math.max(...lungimi) >= 7, lungimi.join());
});

test('„?” duce la capăt din orice program, oricât de încurcat', () => {
  let s = 3;
  const zar = (n) => { s = (s * 48271) % 2147483647; return s % n; };
  for (const [i, h] of harti.entries()) for (let k = 0; k < 6; k++) {
    let p = [];
    for (let n = zar(h.locuri + 1); n > 0; n--) p = adauga(h, p, h.comenzi[zar(h.comenzi.length)], zar(9)) ?? p;
    let pasi = 0;
    for (let q = sfat(h, p); q !== 'porneste' && pasi < 30; q = sfat(h, p), pasi++) p = q ? adauga(h, p, q) : p.slice(0, -1);
    assert.equal(ruleaza(h, p).final, 'gata', `runda ${i + 1}: ${p}`);
  }
});

test('comenzile intră unde sunt puse, cel mult câte locuri; „de la capăt” stă ultima', () => {
  const h = mica(['>...F'], COMENZI, 4);
  assert.deepEqual(adauga(h, ['inainte', 'dreapta'], 'ia', 1), ['inainte', 'ia', 'dreapta']);
  assert.deepEqual(adauga(h, ['inainte'], 'iar', 0), ['inainte', 'iar']);
  assert.deepEqual(adauga(h, ['inainte', 'iar'], 'ia'), ['inainte', 'ia', 'iar']);
  assert.equal(adauga(h, ['inainte', 'iar'], 'iar'), null);
  assert.equal(adauga(h, ['ia', 'ia', 'ia', 'ia'], 'ia'), null);
});

test('fiecare pas spune ce cartonaș îl face și ce vacă sau ce lucru e atins', () => {
  const r = ruleaza(mica(['>*V*F']), ['inainte', 'ia', 'claxon', 'inainte', 'inainte', 'ia', 'inainte']);
  assert.equal(r.final, 'gata');
  assert.deepEqual(r.pasi.map((p) => p.i), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(r.pasi.map((p) => p.care), [undefined, 0, 0, undefined, undefined, 1, undefined]);
});
