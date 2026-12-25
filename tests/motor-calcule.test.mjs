import test from 'node:test';
import assert from 'node:assert/strict';
import { laOprire, oprire, creeazaRacirea, creeazaUngerea, creeazaCutia, pedalaPentru, raport, TREPTE, MERS, IEPURE, AVANS, FIERBE, BINE } from '../js/motor-calcule.js';
import { creeazaMotorul, ridicare, unghiCama, RALANTI, M4 } from '../js/turatie.js';
import { DECALAJE, inaltimePiston, timp } from '../js/cilindru.js';

const PAS = 1 / 60, repeta = (secunde, f) => { for (let t = 0; t < secunde; t += PAS) f(t); };

test('scânteile vin în ordinea 1-3-4-2, de oriunde începi', () => {
  for (let k = 0; k < 4; k++) {
    const patru = [0, 1, 2, 3].map((i) => laOprire(k + i).plin + 1).join('');
    assert.ok('13421342'.includes(patru), patru);
  }
});

test('la oprire două pistoane sunt sus: unul strânge cu supapele închise, celălalt scoate gazele', () => {
  for (let k = 0; k < 8; k++) {
    const { plin, gol } = laOprire(k), u = (i) => oprire(k) + DECALAJE[4][i], sus = (i) => inaltimePiston(u(i), M4.r, M4.l);
    assert.equal(timp(u(plin)), 1); assert.equal(timp(u(gol)), 3);
    for (const fel of ['trage', 'scoate']) assert.equal(ridicare(unghiCama(u(plin), fel)), 0);
    assert.ok(ridicare(unghiCama(u(gol), 'scoate')) > 0.03);
    for (const i of [0, 1, 2, 3]) if (i !== plin && i !== gol) assert.ok(sus(i) < sus(plin) - 0.3);
    assert.ok(Math.abs(sus(plin) - sus(gol)) < 1e-9);
  }
  assert.ok(AVANS > 5 && AVANS < 35); // ca la motoarele adevărate
});

test('fără apă fierbe; doar cu apă tot e prea cald; cu apă și ventilator e bine', () => {
  // De mână: fără apă, 20 + 19,8 / 0,18 = 130 °C.
  const uscat = creeazaRacirea(), apa = creeazaRacirea(130), bine = creeazaRacirea(112, 111);
  repeta(60, () => { uscat.pas(PAS); apa.pas(PAS, { apa: 1 }); bine.pas(PAS, { apa: 1, vant: 1 }); });
  assert.ok(Math.abs(uscat.motor - 130) < 1, String(uscat.motor));
  assert.ok(apa.motor > FIERBE && apa.motor < 120, String(apa.motor));
  assert.ok(bine.motor < BINE && bine.motor > 70, String(bine.motor));
  // Căldura merge mereu dinspre motor spre radiator.
  assert.ok(apa.motor > apa.radiator && bine.motor > bine.radiator && bine.radiator > 20);
});

test('ventilatorul fără apă nu răcește motorul', () => {
  const r = creeazaRacirea(110);
  repeta(60, () => r.pas(PAS, { vant: 1 }));
  assert.ok(r.motor > 125);
});

const cuUlei = (ulei, secunde, gaz = 0) => { const m = creeazaMotorul(), g = creeazaUngerea(ulei); m.laRalanti(); let blocat = 0; repeta(secunde, (t) => { g.pas(PAS, m.n); m.pas(PAS, gaz, g.frecare); if (g.blocat && !blocat) { blocat = t; m.opreste(); } }); return { m, g, blocat }; };
test('fără ulei piesele se încing și motorul se blochează în câteva secunde', () => {
  const { m, g, blocat } = cuUlei(0, 12);
  assert.ok(blocat > 2.5 && blocat < 8, String(blocat));
  assert.equal(m.n, 0);
  assert.equal(g.presiune, 0);
});
test('cu ulei presiunea urcă și motorul merge oricât', () => {
  const { m, g } = cuUlei(1, 60);
  assert.ok(g.presiune > 0.95 && g.cald < 0.2 && Math.abs(m.n - RALANTI) < 60, `${g.presiune} ${g.cald} ${m.n}`);
});

test('roțile dințate ale fiecărei trepte se întâlnesc la aceeași distanță între axe', () => {
  assert.equal(new Set(TREPTE.map(([a, b]) => a + b)).size, 1);
  assert.ok(raport(0) > 2 && raport(1) > 1 && raport(2) < 1);
});

const merge = (treapta, deal, secunde = 8) => { const m = creeazaMotorul(), c = creeazaCutia(m); m.laRalanti(); repeta(3, () => c.pas(PAS, pedalaPentru(m.n))); assert.ok(Math.abs(m.n - MERS) < 150, String(m.n)); c.treapta = treapta; c.deal = deal; repeta(secunde, () => c.pas(PAS, pedalaPentru(m.n))); return { n: m.n, v: c.v, stare: m.stare }; };
test('pe drum drept, aceeași turație dă trei viteze', () => {
  for (const t of [0, 1, 2]) {
    const { n, v } = merge(t, 0);
    assert.ok(Math.abs(n - MERS) < 200, `${t}: ${n}`);
    assert.ok(Math.abs(v - n / raport(t)) < 160, `${t}: ${v}`);
  }
  assert.ok(merge(1, 0).v < IEPURE * 0.85 && merge(2, 0).v > IEPURE * 1.3);
});
test('la deal urcă doar treapta întâi; în celelalte motorul se îneacă', () => {
  const unu = merge(0, 1);
  assert.equal(unu.stare, 'pornit');
  assert.ok(unu.v > 700 && Math.abs(unu.n - MERS) < 350, JSON.stringify(unu));
  for (const t of [1, 2]) { const r = merge(t, 1, 5); assert.equal(r.stare, 'oprit', String(t)); assert.ok(r.v <= 0); }
});
