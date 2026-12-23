import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CERINTE } from '../js/cerinte.js';
import { creeazaIndiciu, arataDevreme } from '../js/indiciu.js';

const replici = JSON.parse(readFileSync(new URL('../audio/replici.json', import.meta.url), 'utf8'));

test('fiecare desen are o replică, iar roțile, numărătoarea și drumul au toate cerințele desenate', () => {
  for (const id of Object.keys(CERINTE)) assert.ok(replici[id], id);
  for (const id of ['roti-cere', 'roti-cere-salt', 'roti-altele', 'roti-compara', 'cate-alege', 'cate-numara', 'cate-parte', 'cate-cealalta', 'total-cate',
    ...[3, 4, 5, 6].map((n) => `cate-unde-${n}`), 'drum-cere', 'drum-sina', 'drum-trecere', 'drum-vaca']) assert.ok(CERINTE[id], id);
});

test('desenele nu au id-uri: ar încurca piesele din scenă', () => {
  for (const [id, desen] of Object.entries(CERINTE)) assert.doesNotMatch(desen, /\sid="/, id);
});

test('mâna vine devreme o singură dată, în prima rundă; apoi la 12 secunde', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let aratari = 0;
  const indiciu = creeazaIndiciu({ repeta() {}, ascunde() {}, arata() { aratari++; } });
  arataDevreme(true);
  indiciu.asteapta();
  t.mock.timers.tick(2000);
  assert.equal(aratari, 1);
  indiciu.atins();
  t.mock.timers.tick(11999);
  assert.equal(aratari, 1);
  t.mock.timers.tick(1);
  assert.equal(aratari, 2);
  // Dacă începe singur, nu mai are nevoie de ea.
  arataDevreme(true);
  indiciu.asteapta();
  indiciu.atins();
  t.mock.timers.tick(2000);
  assert.equal(aratari, 2);
  indiciu.opreste();
});
