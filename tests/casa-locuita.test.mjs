import test from 'node:test';
import assert from 'node:assert/strict';
import { CASA, ACOPERIS, inaltAcoperis } from '../js/santier.js';
import { eUmbra } from '../js/bloc.js';
import { LOC_PANOU, RAZA, umbritDeCopac, departeDeCopac, COPAC, CELULE, APARATE, TELURI, consum, eGata, pasConsum, CALORIFERE, urmareTeava, cotitura, POMPA, POMISORI, STRATURI_FLORI, PLANTE, GARD_CASA, LAT_GARD, POARTA_X, locGard, INCARCARI, areCurent, ZILE_CASA } from '../js/casa-locuita.js';

test('acoperișul: panta din față vede soarele, cea din spate nu; copacul umbrește doar ultimul loc', () => {
  const l = Math.hypot(ACOPERIS.panta, 1), spre = (k) => (RAZA.y + k * ACOPERIS.panta * RAZA.z) / l;
  assert.ok(spre(1) > 0.6 && spre(-1) < 0);
  const p = LOC_PANOU.map((x) => ({ x, y: inaltAcoperis(1.3), z: 1.3 }));
  assert.ok(umbritDeCopac(p.at(-1)));
  // Celelalte sunt la soare cu tot cu jumătatea lor dinspre copac.
  for (const q of p.slice(0, -1)) assert.ok(departeDeCopac({ ...q, x: q.x + 0.4 }) > COPAC.r, `${q.x}: ${departeDeCopac(q)}`);
  LOC_PANOU.forEach((x, i) => { assert.ok(Math.abs(x) + 0.75 < CASA.l / 2 + ACOPERIS.lat); if (i) assert.ok(x - LOC_PANOU[i - 1] > 1.6); });
});

test('bateria: trei lucruri mici merg deodată; cu cuptorul mai încape doar unul', () => {
  assert.equal(consum(['bec', 'frigider', 'televizor']), CELULE);
  assert.ok(eGata(['bec', 'frigider', 'televizor'], TELURI.trei));
  assert.ok(!eGata(['bec', 'frigider', 'cuptor'], TELURI.trei)); // 4 celule din 3
  assert.ok(eGata(['cuptor', 'bec'], TELURI.cuptor));
  assert.ok(!eGata(['cuptor'], TELURI.cuptor));
});
test('bateria: „?” ajunge la capăt din orice stare și nu trece peste ce duce bateria', () => {
  const nume = Object.keys(APARATE);
  for (const tel of Object.values(TELURI)) for (let m = 0; m < 16; m++) {
    let p = nume.filter((_, i) => m & (2 ** i)), n = 0;
    if (consum(p) > CELULE) continue;
    while (!eGata(p, tel)) { assert.ok(++n < 6); const f = pasConsum(p, tel); p = p.includes(f) ? p.filter((x) => x !== f) : [...p, f]; assert.ok(consum(p) <= CELULE); }
  }
});

test('căldura: cercul se închide doar după toate camerele', () => {
  const toate = CALORIFERE.map((c) => c.id);
  assert.equal(urmareTeava([], 'pompa'), 'nimic');
  assert.equal(urmareTeava(toate.slice(1), 'pompa'), 'rece');
  assert.equal(urmareTeava(toate, 'pompa'), 'bun');
  assert.equal(urmareTeava(['baie'], 'baie'), 'nimic');
  for (const a of [...CALORIFERE, POMPA]) for (const b of CALORIFERE) if (a !== b) { const c = cotitura(a, b); assert.deepEqual([c[0], c.at(-1)], [a, b]); }
});

test('plantele: două straturi la umbră, două la soare, exact cât cer ele', () => {
  const umbra = STRATURI_FLORI.map((s) => eUmbra(s, POMISORI));
  assert.deepEqual(umbra, [true, true, false, false]);
  assert.equal(PLANTE.filter((p) => !p.soare).length, 2);
});

test('gardul: panourile și poarta stau între doi stâlpi, iar poarta e în dreptul aleii', () => {
  [...GARD_CASA].forEach((c, i) => { if (c === 'S') return; assert.ok(GARD_CASA[i - 1] === 'S' && GARD_CASA[i + 1] === 'S'); assert.ok(Math.abs(locGard(i + 1) - locGard(i - 1) - LAT_GARD[c]) < 1e-9); assert.ok(Math.abs(locGard(i) * 2 - locGard(i + 1) - locGard(i - 1)) < 1e-9); });
  assert.ok(Math.abs(locGard(GARD_CASA.indexOf('G')) - POARTA_X) < 1e-9);
});

test('mașina electrică: la fiecare încărcare, o singură sursă are curent', () => {
  for (const c of INCARCARI) assert.equal(['panouri', 'baterie'].filter((s) => areCurent(c, s)).length, 1);
  assert.ok(!areCurent({ vreme: 'noapte', plina: true }, 'panouri'));
  for (const z of ZILE_CASA) assert.ok(INCARCARI[z.incarcare].vreme !== 'noapte' && TELURI[z.tel]);
});
