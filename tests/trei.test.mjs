import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MASINI, RUNDE, INTERIOR, LOCURI_MASINA, POTRIVITE, decalaje, peTava, stiva, vedem, spreNoi, INCLINARE } from '../js/trei/date.js';
import { inaltimePiston } from '../js/cilindru.js';
import desfa from '../js/scene/desfa.js';

test('locul gol e ascuns la început, dar se vede după o jumătate de tură', () => {
  for (const { id, start, locuri: [{ normala }] } of MASINI) {
    assert.ok(vedem(normala, start) < -0.5, id);
    assert.ok(vedem(normala, start + Math.PI) > 0.5, id);
  }
});

test('când lipsesc mai multe piese, niciun loc gol nu se vede de la început, dar toate se pot găsi', () => {
  // 0,62 e pragul de la care jocul socotește locul găsit.
  for (const { id, startMulte, locuri } of MASINI) for (const { fel, normala } of locuri) {
    assert.ok(vedem(normala, startMulte) < 0.3, `${id} ${fel}`);
    assert.ok(vedem(normala, spreNoi(normala, startMulte)) > 0.7, `${id} ${fel}`);
  }
});

test('locurile unui motor privesc în părți diferite, deci trebuie rotit pentru fiecare', () => {
  for (const { id, locuri } of MASINI) for (const l of locuri) assert.equal(locuri.filter((q) => vedem(q.normala, spreNoi(l.normala, 0)) > 0.62).length, 1, id);
});

test('o piesă din dreapta ajunge în față după un sfert de tură spre stânga', () => {
  assert.ok(Math.abs(vedem([1, 0, 0], -Math.PI / 2) - 1) < 1e-9);
  assert.ok(Math.abs(vedem([1, 0, 0], Math.PI / 2) + 1) < 1e-9);
});

test('motorul se întoarce pe drumul cel mai scurt', () => {
  for (const n of [[0, 0, -1], [1, 0, 0], [0, 0, 1]]) for (const acum of [-9, -1, 0, 2, 14]) {
    const r = spreNoi(n, acum);
    assert.ok(vedem(n, r) > 0.999);
    assert.ok(Math.abs(r - acum) <= Math.PI + 1e-9);
  }
});

test('pe tavă sunt 3, 4, 5, apoi 3 piese, toate diferite', () => {
  for (const m of MASINI) {
    const tavi = RUNDE.slice(0, 4).map((r) => peTava(m, r));
    assert.deepEqual(tavi.map((p) => p.length), [3, 4, 5, 3], m.id);
    for (const p of tavi) assert.equal(new Set(p).size, p.length, m.id);
  }
});

test('piesele străine nu au loc la motorul acela', () => {
  for (const m of MASINI) for (const fel of m.straine) assert.ok(!m.locuri.some((l) => l.fel === fel), `${m.id} ${fel}`);
});

test('sub capac stă ce stă și în realitate', () => {
  const [sport, berlina, otel] = MASINI;
  // de la fund spre afară: așa se pun, iar de scos se scot invers
  assert.deepEqual(stiva(sport), ['ventilator', 'curea', 'fulie', 'piulita']);
  assert.deepEqual(stiva(berlina), ['cartus', 'inel', 'capac-filtru']);
  assert.deepEqual(stiva(otel), ['siguranta', 'garnitura', 'capac']);
  // capacul cu șuruburi: garnitură de capac la motoarele cu supape, siguranță la cel electric
  assert.deepEqual(MASINI.map((m) => m.capac.fel), ['garnitura', 'garnitura', 'siguranta']);
  for (const m of MASINI) {
    assert.ok(!m.straine.includes(m.capac.fel), m.id);
    // un capac privit de sus trebuie să se poată găsi: cu motorul aplecat cât se poate, se vede destul
    assert.ok(vedem(m.capac.vede, spreNoi(m.capac.vede, 0), INCLINARE) > 0.8, m.id);
  }
});

test('șase cilindri aprind pe rând, la fiecare 120°, în ordinea adevărată', () => {
  for (const [id, ordine] of [['sport', [1, 6, 2, 4, 3, 5]], ['berlina', [1, 5, 3, 6, 2, 4]]]) {
    const d = decalaje(INTERIOR[id]);
    const aprind = [0, 1, 2, 3, 4, 5].map((k) => d.flatMap((x, i) => ((360 + 120 * k + x - 360) % 720 === 0 ? [i + 1] : [])));
    assert.deepEqual(aprind, ordine.map((c) => [c]), id);
  }
});
test('pistoanele pereche ajung sus deodată: la boxer cele față în față, la linie 1-6, 2-5, 3-4', () => {
  for (const [id, perechi] of [['sport', [[1, 4], [2, 5], [3, 6]]], ['berlina', [[1, 6], [2, 5], [3, 4]]]]) {
    const d = decalaje(INTERIOR[id]);
    for (const [a, b] of perechi) assert.equal(Math.abs(d[a - 1] - d[b - 1]), 360, `${id} ${a}-${b}`);
  }
});
test('pistonul rămâne în cilindru, sus și jos', () => {
  // Capul e la 0,15 peste bolț, fusta la 0,12 sub el.
  for (const id of ['sport', 'berlina']) { const { r, l, gura } = INTERIOR[id]; assert.ok(inaltimePiston(0, r, l) + 0.15 < gura[1], id); assert.ok(inaltimePiston(180, r, l) - 0.12 >= gura[0] - 0.03, id); }
});
test('la defect, pe tavă nu e altă piesă de același fel', () => {
  for (const id of Object.keys(INTERIOR)) { const { altele } = INTERIOR[id]; assert.equal(new Set(altele).size, 2, id); assert.ok(!altele.includes('piston') && !altele.includes('bobina'), id); }
});
test('motorul are mereu un loc bun și unul nepotrivit în mașină', () => {
  for (const { id } of MASINI) assert.ok(POTRIVITE[id].length && POTRIVITE[id].length < LOCURI_MASINA.length && !POTRIVITE[id].includes(1), id);
});
test('replicile rostite în 3D la „Desfă motorul” sunt declarate', () => {
  for (const f of ['joc', 'interior', 'montaj']) for (const [, id] of readFileSync(new URL(`../js/trei/${f}.js`, import.meta.url), 'utf8').matchAll(/'(desfa-[a-z-]+)'/g)) assert.ok(desfa.replici.includes(id), `${f}: ${id}`);
});
