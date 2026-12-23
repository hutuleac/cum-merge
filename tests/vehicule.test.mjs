import test from 'node:test';
import assert from 'node:assert/strict';
import { VEHICULE, RUNDE_CATE, REMORCI, DUBLE, RIDICABILE, locuri, puse, deCompletat, total, celMaiAproape, virare } from '../js/vehicule.js';

const dupa = Object.fromEntries(VEHICULE.map((v) => [v.id, v]));

test('numărul de roți e cel al vehiculului real', () => {
  const asteptat = {
    masina: 4, 'camion-1-1': 4, autobuz: 4, 'platforma-2': 4,
    'camion-1-2': 6, 'platforma-3': 6,
    'camion-1-3': 8, 'camion-2-2': 8, 'platforma-4': 8, 'platforma-joasa': 10,
    'autobuz-3': 6, 'camion-2-3': 10, 'platforma-6': 12, 'camion-2-4': 12,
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

test('în fiecare rundă de numărat vehiculele au toate același număr de roți, din ce în ce mai mare', () => {
  assert.deepEqual(RUNDE_CATE.map((r) => [...new Set(r.map((v) => locuri(v).length))]), [[4], [4], [6], [6], [8], [8], [10], [12]]);
  for (const r of RUNDE_CATE) assert.ok(new Set(r).size === r.length && r.length >= 2);
});

test('roata trasă merge la cel mai apropiat loc liber', () => {
  const l = [{ x: 0, y: -105 }, { x: 135, y: -105, facut: 1 }, { x: 270, y: -105 }];
  assert.equal(celMaiAproape(l, { x: 140, y: -60 }), l[2]); // 135 e ocupat; 270 e la 130, 0 e la 140
  assert.equal(celMaiAproape(l, { x: 20, y: -100 }), l[0]);
});

const peRunda = (runde, f) => runde.map((r) => { const v = [...new Set(r.vehicule.map((w) => JSON.stringify(f(w))))]; assert.equal(v.length, 1); return JSON.parse(v[0]); });

test('remorcile: câte roți are camionul, câte lipsesc și totalul', () => {
  const pe = [[4, 2, 6], [4, 4, 8], [4, 6, 10], [6, 6, 12]];
  assert.deepEqual(peRunda(REMORCI, (v) => [puse(v).length, deCompletat(v).length, total(v)]), [...pe, ...pe]);
  assert.deepEqual(REMORCI.map((r) => !!r.invers), [false, false, false, false, true, true, true, true]);
});

test('roțile duble se pun câte două, iar mai târziu amestecate cu cele simple', () => {
  assert.deepEqual(peRunda(DUBLE, (v) => [puse(v).length, deCompletat(v).map((l) => l.cate).sort().join(''), total(v)]), [
    [2, '22', 6], [0, '2222', 8], [2, '2222', 10], [0, '222222', 12],
    [2, '1122', 8], [0, '112222', 10], [2, '112222', 12], [0, '11112222', 12],
  ]);
});

test('osia ridicată: câte roți se văd, câte rămân pe drum', () => {
  assert.deepEqual(RIDICABILE.map((v) => [v.roti.length, v.roti.filter((r) => !r.ridicabila).length]), [[3, 2], [4, 3], [5, 4], [6, 5], [4, 2], [5, 3], [6, 4], [5, 4]]);
});

test('roțile nu se ating între ele și încap pe vehicul', () => {
  const vehicule = [...REMORCI, ...DUBLE].flatMap((r) => r.vehicule);
  for (const v of [...RIDICABILE.map((w) => w.roti), ...vehicule.map((w) => w.osii)]) {
    const x = v.map((r) => r.x).sort((a, b) => a - b);
    for (let i = 1; i < x.length; i++) assert.ok(x[i] - x[i - 1] >= 128, x.join());
  }
  for (const v of vehicule) assert.ok(v.lung <= 1000 && Math.min(...v.osii.map((o) => o.x)) - 46 >= -v.lung / 2, v.id);
});

test('scăderile: vehiculul are exact roțile din socoteală, iar replica spune rezultatul', async () => {
  const { SCADERI } = await import('../js/vehicule.js');
  const replici = JSON.parse((await import('node:fs')).readFileSync(new URL('../audio/replici.json', import.meta.url), 'utf8'));
  assert.deepEqual(SCADERI.map((r) => [r.din, r.scoate, r.invers]), [[4, 1, false], [4, 2, false], [6, 1, false], [6, 2, false], [6, 4, false], [8, 2, false], [8, 4, false], [6, 2, true]]);
  const cuvinte = { 1: 'una', 2: 'două', 3: 'trei', 4: 'patru', 5: 'cinci', 6: 'șase', 8: 'opt' };
  for (const r of SCADERI) {
    assert.ok(r.vehicule.length >= 2);
    for (const v of r.vehicule) assert.equal(locuri(v).length, r.din, v.id);
    assert.equal(replici[r.fac].toLowerCase(), `${cuvinte[r.din]} fără ${cuvinte[r.scoate]} fac ${cuvinte[r.din - r.scoate]}!`);
  }
});

test('la viraj, fiecare roată se întoarce cât îi trebuie, în jurul aceluiași punct', () => {
  // Centrul virajului: în dreptul osiei din spate, la 400 în lateral.
  const c = { x: 0, r: 400 };
  const aprox = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
  aprox(virare({ x: 300, y: 100 }, c), 45);   // 300 / (400 − 100)
  aprox(virare({ x: 0, y: 100 }, c), 0);      // osia din spate rămâne dreaptă
  assert.ok(virare({ x: 300, y: 100 }, c) > virare({ x: 300, y: -100 }, c)); // roata dinăuntru mai mult
  assert.ok(virare({ x: 165, y: 0 }, c) < virare({ x: 300, y: 0 }, c));      // a doua osie mai puțin
});
