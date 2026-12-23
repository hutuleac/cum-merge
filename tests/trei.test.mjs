import test from 'node:test';
import assert from 'node:assert/strict';
import { MASINI, RUNDE, peTava, stiva, vedem, spreNoi } from '../js/trei/date.js';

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

test('capacul se scoate primul și se pune ultimul', () => {
  for (const m of MASINI) assert.deepEqual([stiva(m)[0], stiva(m).at(-1), stiva(m).length], ['garnitura', 'capac', 4], m.id);
});
