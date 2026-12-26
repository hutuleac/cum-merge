import test from 'node:test';
import assert from 'node:assert/strict';
import { X, Y, DRUM, BANDA, LAT, INALT, FELURI, CEL_MULT, LOCURI, STATII, BUCATI, incepe, adauga, avanseaza, comuta, culoarea, asezare, asazaPe, scoate, daFoc, laFoc, pana, citit, deSalvat } from '../js/oras.js';

const zar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647), DT = 1 / 30;
const colturi = (v) => { const { x, y, rot } = asezare(v), u = (rot * Math.PI) / 180, { l, lat } = FELURI[v.fel]; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [x + (a * l * Math.cos(u) - b * lat * Math.sin(u)) / 2, y + (a * l * Math.sin(u) + b * lat * Math.cos(u)) / 2]); };
// Două dreptunghiuri se ating dacă nicio latură a lor nu le desparte.
const seAting = (p, q) => ![p, q].some((r) => [0, 1].some((i) => { const n = [r[i + 1][1] - r[i][1], r[i][0] - r[i + 1][0]], cat = (c) => c.map(([x, y]) => x * n[0] + y * n[1]), a = cat(p), b = cat(q); return Math.max(...a) <= Math.min(...b) + 40 || Math.max(...b) <= Math.min(...a) + 40; }));
const peHarta = (v) => v.piese.length > 0;

test('traficul nu se calcă, oricum s-ar schimba semafoarele', () => {
  for (let k = 1; k <= 12; k++) {
    const rnd = zar(k * 77), st = incepe(rnd);
    for (const fel of ['auto', 'auto', 'auto', 'autobuz', 'politie', 'pompieri', 'auto', 'autobuz', 'auto']) adauga(st, fel);
    for (let t = 0; t < 150; t += DT) {
      if (rnd() < DT / 1.5) comuta(st, Math.floor(rnd() * 4));
      if (rnd() < DT / 10) { const p = st.vehicule.find((v) => v.fel === 'politie'); p.sirena = !p.sirena; }
      avanseaza(st, DT);
      const pe = st.vehicule.filter(peHarta).map((v) => [v, colturi(v)]);
      pe.forEach(([v, a], i) => pe.slice(i + 1).forEach(([w, b]) => assert.ok(!seAting(a, b), `${k}: ${v.fel} ${v.id} peste ${w.fel} ${w.id} la ${t.toFixed(1)} s`)));
    }
  }
});

test('cu semafoare schimbate regulat, nimeni nu stă mai mult de 30 de secunde', () => {
  for (let k = 1; k <= 15; k++) {
    const st = incepe(zar(k * 77)), oprit = new Map();
    for (const fel of ['auto', 'auto', 'auto', 'autobuz', 'politie', 'pompieri', 'auto', 'autobuz', 'auto']) adauga(st, fel);
    for (let t = 0; t < 200; t += DT) {
      st.semafoare.forEach((_, i) => { if ((t + i * 1.7) % 8 < DT) comuta(st, i); });
      avanseaza(st, DT);
      for (const v of st.vehicule) { oprit.set(v, v.v < 1 && !(v.sta > 0) ? (oprit.get(v) ?? 0) + DT : 0); assert.ok(oprit.get(v) < 30, `${k}: ${v.fel} ${v.id} la ${t.toFixed(0)} s`); }
    }
  }
});

test('la roșu se stă, la verde se pleacă; schimbarea trece prin galben', () => {
  const st = incepe(zar(5)), v = adauga(st, 'auto', { x: 200, y: Y[0] + BANDA }), m = st.semafoare[0];
  assert.equal(v.piese[0].d, 0);
  m.verde = 'v';
  for (let t = 0; t < 8; t += DT) avanseaza(st, DT);
  assert.ok(asezare(v).x < X[0] - 50);
  assert.ok(comuta(st, 0));
  assert.equal(culoarea(m, 'v'), 'galben');
  assert.equal(culoarea(m, 'h'), 'rosu');
  assert.equal(comuta(st, 0), false);
  for (let t = 0; t < 3; t += DT) avanseaza(st, DT);
  assert.ok(asezare(v).x > X[0] - 50);
});

test('pompierii ajung la orice clădire, sting focul și opresc sirena', () => {
  for (let i = 0; i < LOCURI.length; i++) {
    const st = incepe(zar(i + 3));
    ['auto', 'auto', 'autobuz', 'auto'].forEach((f) => adauga(st, f));
    st.cladiri[i] = { fel: 'casa', foc: 0 };
    assert.ok(daFoc(st, i));
    assert.equal(daFoc(st, i), false);
    const v = st.vehicule.find((q) => q.fel === 'pompieri');
    let stins = null;
    for (let t = 0; t < 90 && stins === null; t += DT) if (avanseaza(st, DT).some((e) => e.fel === 'stins')) { stins = t; assert.ok(Math.abs(asezare(v).x - LOCURI[i].x) < 4, `locul ${i}`); }
    assert.ok(stins !== null, `focul de la ${i} nu s-a stins`);
    avanseaza(st, DT);
    assert.deepEqual([st.cladiri[i].foc, v.sirena, v.foc], [0, false, undefined]);
  }
});

test('autobuzul ia oamenii din ambele stații și nu pierde pe nimeni', () => {
  const st = incepe(zar(9)), v = adauga(st, 'autobuz');
  st.statii = [3, 2];
  let urcati = 0, coborati = 0;
  for (let t = 0; t < 120; t += DT) {
    if (t % 2 < DT) st.semafoare.forEach((m, i) => { if (st.rnd() < 0.3) comuta(st, i); });
    for (const e of avanseaza(st, DT)) { if (e.fel === 'urca') urcati++; if (e.fel === 'coboara') coborati++; }
    assert.ok(v.oameni >= 0 && v.oameni <= 5);
  }
  assert.deepEqual([st.statii, urcati], [[0, 0], 5]);
  assert.equal(v.oameni, urcati - coborati);
});

test('un vehicul lăsat pe stradă stă acolo, pe banda lui; lăsat în iarbă, vine de la margine', () => {
  const st = incepe(zar(2)), v = adauga(st, 'auto', { x: 566, y: Y[1] - 15 });
  assert.equal(v.piese[0].d, 2);
  assert.ok(Math.abs(asezare(v).x - 566) < 2);
  const w = adauga(st, 'auto', { x: 566, y: 375 });
  assert.equal(w.piese.length, 0);
  avanseaza(st, DT);
  assert.equal(w.piese.length, 1);
  assert.equal(asazaPe(st, w, { x: 566, y: Y[1] - 15 }) && asezare(w).x === asezare(v).x && asezare(w).y === asezare(v).y, false);
  scoate(st, v);
  assert.equal(st.vehicule.length, 1);
});

test('locurile nu stau pe stradă, iar de oriunde se ajunge oriunde', () => {
  for (const { x, y } of LOCURI) assert.ok(X.every((q) => Math.abs(q - x) >= DRUM + 65) && Y.every((q) => Math.abs(q - y) >= DRUM + 60), `${x}, ${y}`);
  for (const t of [...STATII, ...LOCURI.map((_, i) => laFoc(i))]) assert.ok(BUCATI.every((b) => Number.isFinite(pana(t.cheie)[b.cheie])));
  assert.ok(LAT > X[1] && INALT > Y[1]);
});

test('orașul salvat se citește și cu date stricate', () => {
  assert.deepEqual(citit(null).vehicule, ['auto', 'autobuz']);
  const c = citit({ cladiri: [{ fel: 'castel' }, { fel: 'parc', aprins: true }], vehicule: ['tanc', ...Array(20).fill('auto')] });
  assert.equal(c.cladiri[0], null);
  assert.deepEqual(c.cladiri[1], { fel: 'parc', aprins: true, foc: 0 });
  assert.equal(c.vehicule.length, CEL_MULT);
  const st = incepe();
  st.cladiri[3] = { fel: 'bloc', aprins: false, foc: 0 };
  adauga(st, 'politie');
  const din = citit(JSON.parse(JSON.stringify(deSalvat(st, true))));
  assert.deepEqual([din.noapte, din.cladiri[3].fel, din.vehicule], [true, 'bloc', ['politie']]);
});

test('la foc pleacă exact camionul atins', () => {
  const st = incepe(zar(4)), unu = adauga(st, 'pompieri'), doi = adauga(st, 'pompieri');
  st.cladiri[2] = { fel: 'casa', foc: 0 };
  daFoc(st, 2, doi);
  assert.deepEqual([unu.foc, unu.sirena, doi.foc, doi.sirena], [undefined, false, 2, true]);
});

test('un vehicul lăsat oriunde cu mâna nu calcă pe altul', () => {
  for (const k of [33, 54, 99, 122, 154, 190, 1, 2, 3, 4]) { // primele șase prindeau defectul
    const rnd = zar(k * 91), st = incepe(rnd);
    for (const fel of ['auto', 'auto', 'auto', 'autobuz', 'politie', 'pompieri', 'auto', 'autobuz', 'auto']) adauga(st, fel);
    for (let t = 0; t < 120; t += DT) {
      st.semafoare.forEach((_, i) => { if ((t + i * 2) % 9 < DT) comuta(st, i); });
      if (rnd() < DT / 4) { const v = st.vehicule[Math.floor(rnd() * 9)]; Object.assign(v, { piese: [], afara: Infinity, sta: 0, stinge: 0, v: 0 }); if (!asazaPe(st, v, { x: 150 + rnd() * 830, y: 20 + rnd() * 700 })) v.afara = 0; }
      avanseaza(st, DT);
      const pe = st.vehicule.filter(peHarta).map((v) => [v, colturi(v)]);
      pe.forEach(([v, a], i) => pe.slice(i + 1).forEach(([w, b]) => assert.ok(!seAting(a, b), `${k}: ${v.fel} peste ${w.fel} la ${t.toFixed(1)} s`)));
    }
  }
});
