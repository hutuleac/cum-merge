// Țevile motorului secționat: fiecare circuit pe drumul lui, fără să pară că intră în curea, volantă sau demaror.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../lib/three.min.js';
import { CONDUCTE, DRUMURI, FERITE } from '../js/trei/motor-piese.js';

const V = (p) => new T.Vector3(...p);
const puncte = ({ p }) => new T.CatmullRomCurve3(p.map(V)).getSpacedPoints(120);
const aproape = (a, b) => Math.min(...a.map((q) => Math.min(...b.map((w) => q.distanceTo(w)))));

test('circuitele nu se ating între ele', () => {
  const t = CONDUCTE.map((c) => ({ ...c, q: puncte(c) }));
  for (const [i, a] of t.entries()) for (const b of t.slice(i + 1)) if (a.circuit !== b.circuit) assert.ok(aproape(a.q, b.q) > a.r + b.r, `${a.circuit} – ${b.circuit}: ${aproape(a.q, b.q).toFixed(3)}`);
});

test('privite din față, țevile nu trec prin dreptul curelei, volantei sau demarorului', () => {
  // Vederea „tot” din motor.js: a, h, d, x, y.
  const ochi = V([0.3 + 9.3 * Math.sin(0.12), 1.35, 9.3 * Math.cos(0.12)]);
  const peEcran = (q) => { const k = ochi.z / (ochi.z - q.z); return { x: ochi.x + (q.x - ochi.x) * k, y: ochi.y + (q.y - ochi.y) * k, k }; }; // pe planul z = 0
  for (const [nume, [c, l]] of Object.entries(FERITE)) {
    const colturi = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((d) => peEcran(V([c[0] + a * l[0], c[1] + b * l[1], c[2] + d * l[2]]))))), xs = colturi.map((q) => q.x), ys = colturi.map((q) => q.y);
    for (const t of CONDUCTE) {
      // Galeria de evacuare trece pe după bloc: din față nu se vede.
      if (t.circuit === 'gaze' && !['curea', 'fulia'].includes(nume)) continue;
      for (const q of puncte(t)) { const e = peEcran(q), r = t.r * e.k; assert.ok(e.x + r < Math.min(...xs) || e.x - r > Math.max(...xs) || e.y + r < Math.min(...ys) || e.y - r > Math.max(...ys), `${t.circuit} în dreptul: ${nume} (${q.toArray().map((n) => n.toFixed(2))})`); }
    }
  }
});

test('apa merge în cerc, în stânga cilindrilor, iar aerul nu trece prin radiator', () => {
  for (const p of DRUMURI.apa) { assert.deepEqual(p[0], p.at(-1)); assert.ok(p.every(([x]) => x < -1.25)); }
  for (const p of DRUMURI.aer) assert.ok(p.every(([x]) => x > -1.4));
});
