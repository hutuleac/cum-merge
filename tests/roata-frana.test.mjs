import test from 'node:test';
import assert from 'node:assert/strict';
import { creeazaMotorul, creeazaRoata, RALANTI } from '../js/turatie.js';
import { creeazaCalitatea, TREPTE } from '../js/calitate.js';

const S = 1 / 60;
const banc = () => { const m = creeazaMotorul(), r = creeazaRoata(m); m.laRalanti(); return { m, r, mers(t, gaz, frana) { for (let i = 0; i < t / S; i++) r.pas(S, gaz, frana); } }; };

test('accelerezi: motorul învârte roata, iar ea rămâne în urma lui', () => {
  const b = banc();
  b.mers(1, 1, 0);
  assert.ok(b.r.v > 100 && b.r.v < b.m.n, `${b.r.v} ${b.m.n}`);
  b.mers(5, 1, 0);
  assert.ok(b.r.v > 4000, String(b.r.v));
});

test('fără frână roata mai merge mult; cu frână se oprește în câteva secunde', () => {
  const liber = banc(), franat = banc();
  for (const b of [liber, franat]) b.mers(6, 1, 0);
  liber.mers(3, 0, 0); franat.mers(3, 0, 1);
  assert.ok(liber.r.v > 2500, String(liber.r.v));
  assert.equal(franat.r.v, 0);
});

test('frâna oprește roata, nu motorul: el rămâne la ralanti', () => {
  const b = banc();
  b.mers(6, 1, 0); b.mers(8, 0, 1);
  assert.equal(b.m.stare, 'pornit');
  assert.ok(Math.abs(b.m.n - RALANTI) < 120, String(b.m.n));
});

test('discul se încălzește doar cât freacă; pe loc, frâna nu îl încălzește', () => {
  const b = banc();
  b.mers(6, 1, 0);
  assert.equal(b.r.cald, 0);
  b.mers(1.5, 0, 1);
  const varf = b.r.cald;
  assert.ok(varf > 0.4 && varf <= 1, String(varf));
  b.mers(4, 0, 1);
  assert.ok(b.r.cald < varf);
});

test('cu ambele pedale, frâna câștigă', () => {
  const b = banc();
  b.mers(6, 1, 0); b.mers(5, 1, 1);
  assert.equal(b.r.v, 0);
});

test('calitatea scade doar când dispozitivul chiar nu ține pasul', () => {
  const c = creeazaCalitatea(), merge = (ms, t) => { const s = []; for (let i = 0; i < t; i += ms) { const q = c.pas(ms); if (q) s.push(q); } return s; };
  assert.deepEqual(merge(16.7, 20000), []);
  assert.deepEqual(merge(900, 900), []); // o singură pauză lungă nu contează
  assert.deepEqual(merge(33, 40000), TREPTE.slice(1));
  assert.deepEqual(merge(33, 10000), []); // mai jos de atât nu coboară
});
