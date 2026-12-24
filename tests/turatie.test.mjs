import test from 'node:test';
import assert from 'node:assert/strict';
import { creeazaMotorul, peEcran, ridicare, unghiCama, RALANTI, LIMITA, M4 } from '../js/turatie.js';
import { inaltimePiston, unghiPiston, DECALAJE } from '../js/cilindru.js';

const mers = (m, secunde, gaz = 0, s = 1 / 60) => { const urme = []; for (let t = 0; t < secunde; t += s) { m.pas(s, gaz); urme.push(m.n); } return urme; };
const pornit = () => { const m = creeazaMotorul(); m.start(); mers(m, 6); return m; };

test('stă pe loc până la START, apoi demarorul îl învârte, tușește și pornește', () => {
  const m = creeazaMotorul();
  mers(m, 1);
  assert.equal(m.n, 0);
  m.start();
  mers(m, 0.5);
  assert.equal(m.stare, 'demaror');
  assert.ok(m.n > 120 && m.n < 350, String(m.n));
  mers(m, 2);
  assert.equal(m.stare, 'pornit');
});

test('la ralanti turația se așază singură', () => {
  const urme = mers(pornit(), 3);
  assert.ok(urme.every((n) => Math.abs(n - RALANTI) < 60), `${Math.min(...urme)}…${Math.max(...urme)}`);
});

test('mai multă pedală, mai multă turație; ridici piciorul și coboară la ralanti', () => {
  const m = pornit(), trepte = [0.2, 0.45, 0.7].map((g) => mers(m, 6, g).at(-1));
  assert.ok(trepte[0] > RALANTI + 300 && trepte[1] > trepte[0] + 500 && trepte[2] > trepte[1] + 500, trepte.join());
  mers(m, 8);
  assert.ok(Math.abs(m.n - RALANTI) < 60, String(m.n));
});

test('la pedala plină limitatorul nu lasă turația să fugă', () => {
  const urme = mers(pornit(), 8, 1);
  assert.ok(Math.max(...urme) < LIMITA + 150 && Math.max(...urme) > LIMITA - 50, String(Math.max(...urme)));
});

test('turbina rămâne în urma turației', () => {
  const m = pornit();
  let turatie = 0, turbina = 0;
  for (let t = 0; t < 6; t += 1 / 60) { m.pas(1 / 60, 1); if (!turatie && m.n > 5000) turatie = t; if (!turbina && m.turbo > 0.6) turbina = t; }
  assert.ok(turatie > 0 && turbina > turatie + 0.2, `${turatie} ${turbina}`);
});

test('fumul crește odată cu turația și sarcina', () => {
  const m = pornit(), jos = m.gaze;
  mers(m, 0.8, 1);
  assert.ok(m.gaze > jos * 4, `${jos} ${m.gaze}`);
});

test('oprit, se învârte tot mai încet și stă', () => {
  const m = pornit();
  m.opreste();
  mers(m, 4);
  assert.equal(m.n, 0);
});

test('rămâne stabil și la cadre rare', () => {
  const m = creeazaMotorul();
  m.start();
  mers(m, 6, 0, 0.05);
  assert.ok(Math.abs(m.n - RALANTI) < 80, String(m.n));
  assert.ok(mers(m, 6, 1, 0.05).every((n) => Number.isFinite(n) && n < LIMITA + 250));
});

test('pe ecran arborele se vede învârtindu-se: sub 60° pe cadru, mereu mai repede', () => {
  let inainte = 0;
  for (let n = 100; n <= LIMITA; n += 100) { const v = peEcran(n); assert.ok(v > inainte && v / 60 < 60); inainte = v; }
});

test('supapele nu ating niciodată pistonul', () => {
  for (const d of DECALAJE[4]) for (let u = 0; u < 720; u++) {
    const fata = inaltimePiston(u + d, M4.r, M4.l) + M4.cap;
    for (const fel of ['trage', 'scoate']) assert.ok(M4.scaun - ridicare(unghiCama(u + d, fel)) - M4.disc > fata, `${fel} la ${u}`);
  }
});

test('supapele lucrează la timpul lor: aerul intră când pistonul coboară, gazele ies când urcă', () => {
  assert.ok(ridicare(unghiCama(100, 'trage')) > 0.06 && ridicare(unghiCama(620, 'scoate')) > 0.06);
  for (const fel of ['trage', 'scoate']) assert.equal(ridicare(unghiCama(360, fel)), 0);
});

for (const lipsa of ['aer', 'benzina', 'scanteie']) test(`fără ${lipsa} nu pornește, se oprește singur și pornește după reparație`, () => {
  const m = creeazaMotorul();
  m.lipsa = lipsa;
  m.start();
  const urme = mers(m, 5);
  assert.ok(Math.max(...urme) < RALANTI, String(Math.max(...urme)));
  assert.equal(m.stare, 'oprit');
  assert.equal(m.n, 0);
  m.lipsa = null;
  m.start();
  mers(m, 6);
  assert.equal(m.stare, 'pornit');
  // Dacă îi lipsește ceva în mers, se stinge, chiar și cu pedala apăsată.
  m.lipsa = lipsa;
  mers(m, 4, 1);
  assert.equal(m.stare, 'oprit');
  assert.equal(m.n, 0);
});

test('pistonul mișcat cu degetul: din înălțime iese unghiul, în oricare din cei patru timpi', () => {
  for (let t = 0; t < 4; t++) for (const d of [1, 45, 90, 135, 179]) {
    const u = t * 180 + d;
    assert.ok(Math.abs(unghiPiston(inaltimePiston(u, M4.r, M4.l), t, M4.r, M4.l) - u) < 0.5, String(u));
  }
  // Tras prea sus sau prea jos, rămâne la capătul cursei.
  assert.ok(Math.abs(unghiPiston(9, 0, M4.r, M4.l)) < 0.01 && Math.abs(unghiPiston(-9, 0, M4.r, M4.l) - 180) < 0.01);
});
