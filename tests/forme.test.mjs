import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TRASE, INVARTITE, PLIATE, PIRAMIDA, RUNDE, varful, inclinata, inainteaza } from '../js/forme.js';
import forme from '../js/scene/forme.js';

const aproape = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('pătratul tras cât latura lui e un cub', () => {
  const [a, b] = TRASE.patrat.puncte;
  aproape(TRASE.patrat.inalt, b[0] - a[0]);
});

test('formele trase stau pe mijlocul lor de greutate și sunt desenate în același sens', () => {
  for (const [id, { puncte }] of Object.entries(TRASE)) {
    let arie = 0, x = 0, y = 0;
    puncte.forEach(([a, b], i) => { const [c, d] = puncte[(i + 1) % puncte.length], k = a * d - c * b; arie += k / 2; x += (a + c) * k; y += (b + d) * k; });
    assert.ok(arie > 0, id);
    aproape(x, 0, 1e-6); aproape(y, 0, 1e-6);
  }
});

test('fețele piramidei se întâlnesc toate în vârf, deasupra mijlocului', () => {
  const [d, h] = varful(PIRAMIDA.latura, inclinata(PIRAMIDA), PLIATE.stea.unghi);
  aproape(d, 0); aproape(h, PIRAMIDA.inalt);
});
test('fețele cubului ajung drepte, cât latura', () => {
  const { latura, unghi, fete } = PLIATE.cruce, [d, h] = varful(latura, latura, unghi);
  aproape(d, latura / 2); aproape(h, latura);
  assert.equal(fete.length + 1, 6);
});

test('ce se învârte pornește și se termină pe axă, de jos în sus', () => {
  for (const [id, { profil }] of Object.entries(INVARTITE)) {
    assert.equal(profil[0][0], 0, id); assert.equal(profil.at(-1)[0], 0, id);
    assert.ok(profil.at(-1)[1] > profil[0][1], id);
  }
  // Semicercul: toate punctele la o rază de mijloc.
  for (const [x, y] of INVARTITE.semicerc.profil) aproape(Math.hypot(x, y - 0.95), 0.95);
});

test('la ghicit, o singură variantă dă obiectul', () => {
  const DIN = { butoi: ['trage', 'cerc'], container: ['trage', 'dreptunghi'], con: ['invarte', 'triunghi'] };
  for (const q of RUNDE.at(-1).intrebari) {
    assert.deepEqual([q.fel, q.buna], DIN[q.obiect]);
    assert.equal(new Set(q.variante).size, 3);
    assert.equal(q.variante.filter((v) => v === q.buna).length, 1);
    for (const v of q.variante) assert.ok((q.fel === 'trage' ? TRASE : INVARTITE)[v], v);
  }
});

test('trasul merge înainte și înapoi, învârtitul doar înainte; niciunul nu trece de capăt', () => {
  aproape(inainteaza('trage', 0, 0, -130), 0.5);
  aproape(inainteaza('trage', 0.5, 0, 130), 0);
  assert.equal(inainteaza('trage', 0.2, 0, 900), 0);
  assert.equal(inainteaza('trage', 0.5, 0, -900), 1);
  aproape(inainteaza('invarte', 0, -90, 0), 0.1);
});

test('jocul rostește exact replicile declarate', () => {
  const cod = ['../js/trei/forme.js'].map((f) => readFileSync(new URL(f, import.meta.url), 'utf8')).join('');
  assert.deepEqual([...new Set([...cod.matchAll(/'(forme-[a-z]+)'/g)].map(([, id]) => id))].sort(), [...forme.replici].sort());
  assert.equal(forme.runde, 9);
});
