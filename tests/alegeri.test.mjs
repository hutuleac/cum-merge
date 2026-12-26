import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FELURI, ceSeAlege, felulDeSus, alese, tine } from '../js/alegeri.js';
import { varianta } from '../js/desen-alegeri.js';
import { MASINI, vopseleleMasinii } from '../js/masina.js';
import { VEHICULE } from '../js/vehicule.js';

const css = readFileSync(new URL('../stil.css', import.meta.url), 'utf8');

test('se alege din trei în trei runde, pe rând alt lucru', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 7, 10].map((r) => ceSeAlege('roti', r)), [null, 'masina', null, null, 'palarie', 'abtibild', 'masina']);
  assert.equal(ceSeAlege('semafor', 1), null);
});

test('fiecare fel are șase variante diferite, toate desenate', () => {
  for (const [fel, l] of Object.entries(FELURI)) {
    assert.equal(new Set(l.map((v) => v.id)).size, 6, fel);
    for (const v of l) { assert.doesNotMatch(varianta(fel, v), /undefined|NaN| id="/, `${fel} ${v.id}`); }
  }
});

test('pălăria și abțibildul ales chiar se văd', () => {
  for (const v of FELURI.abtibild) assert.ok(css.includes(`[data-abtibild="${v.id}"] .pe-usa-${v.id}`), v.id);
  for (const v of FELURI.palarie.filter((o) => o.id !== 'sapca')) assert.ok(css.includes(`[data-palarie="${v.id}"] .pe-cap-${v.id}`), v.id);
});

test('de sus: se vopsește ce are caroserie; platforma nu', () => {
  assert.deepEqual(['masina', 'camion-1-2', 'autobuz-3', 'platforma-3', 'tren'].map(felulDeSus), ['masina', 'camion', 'autobuz', null, 'tren']);
  assert.ok(VEHICULE.some((v) => felulDeSus(v.id) === 'camion'));
});

test('alegerile se țin minte, fiecare la felul ei', () => {
  const m = new Map(), unde = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  assert.deepEqual(alese(unde), {});
  tine('masina', '#e2402f', unde); tine('palarie', 'coroana', unde); tine('masina', '#ffc42e', unde);
  assert.deepEqual(alese(unde), { masina: '#ffc42e', palarie: 'coroana' });
});

test('ce se alege la casă și la bloc are unde se vopsi', () => {
  const trei = new URL('../js/trei/', import.meta.url), pe = readFileSync(new URL('alese.js', trei), 'utf8');
  const cerute = readdirSync(trei).flatMap((f) => [...readFileSync(new URL(f, trei), 'utf8').matchAll(/A\.alege\('([a-z]+)'/g)].map(([, fel]) => fel));
  assert.ok(cerute.length >= 5);
  for (const fel of cerute) { assert.ok(FELURI[fel], fel); assert.match(pe, new RegExp(`\\b${fel}: \\(c\\)`), fel); }
});

test('Mașina mea: șase culori, una e cea cu care a venit; autopompa nu se vopsește', () => {
  for (const d of MASINI) {
    const l = vopseleleMasinii(d);
    if (d.fel === 'pompieri') { assert.equal(l, undefined); continue; }
    assert.equal(new Set(l.map((v) => v.culoare)).size, 6, d.fel);
    assert.equal(l.filter((v) => v.id === 'original').length, 1, d.fel);
  }
});

test('după pasul de ales, revine cerința dinainte, dacă n-a venit alta între timp', async () => {
  const { cuDesene } = await import('../js/replici.js'), scris = [];
  const v = cuDesene({ spune() {}, repeta() {} }, () => {}, { cate: () => 0, inca() {} }, (id) => scris.push(id));
  v.spune('masina-cere');
  v.trecator('ales-masina')();
  assert.equal(scris.at(-1), 'masina-cere');
  const laLoc = v.trecator('ales-masina');
  v.spune('masina-ploaie');
  laLoc();
  assert.equal(scris.at(-1), 'masina-ploaie');
});
