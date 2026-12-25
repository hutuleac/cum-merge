import test from 'node:test';
import assert from 'node:assert/strict';
import { creeazaMasina, stergator, sterge, MASINI } from '../js/masina.js';
import { LIMITA } from '../js/turatie.js';

const mers = (m, secunde, gaz = 0, frana = 0, vezi = () => {}) => { for (let t = 0; t < secunde; t += 1 / 60) { m.pas(1 / 60, gaz, frana); vezi(m); } };
const pornita = (date) => { const m = creeazaMasina(date); m.start(); mers(m, 4); assert.equal(m.M.stare, 'pornit'); return m; };

for (const date of MASINI) test(`${date.fel}: la liber ajunge în roșu, dar nu pleacă de pe loc`, () => {
  const m = pornita(date);
  m.schimba('N');
  let sus = 0;
  mers(m, 6, 1, 0, () => { sus = Math.max(sus, m.M.n); });
  assert.ok(sus > LIMITA - 300, `${sus}`);
  assert.equal(m.drum, 0);
});

for (const date of MASINI) test(`${date.fel}: în D merge înainte, în R înapoi și mai încet, iar frâna o oprește`, () => {
  const m = pornita(date);
  m.schimba('D');
  mers(m, 6, 1);
  const iute = m.v, drum = m.drum;
  assert.ok(iute > 1500 && drum > 10, `${iute} ${drum}`);
  mers(m, 4, 0, 1);
  assert.equal(m.v, 0);
  assert.ok(m.cald > 0);
  const de = m.drum;
  m.schimba('R');
  mers(m, 6, 1);
  assert.ok(m.drum < de - 3 && m.v < iute * 0.6, `${m.v}`);
});

test('din mers, marșarierul așteaptă până se oprește mașina', () => {
  const m = pornita();
  m.schimba('D');
  mers(m, 5, 1);
  m.schimba('R');
  mers(m, 0.1);
  assert.equal(m.treapta, 'D');
  mers(m, 5, 0, 0, () => { if (m.treapta === 'R' && m.sens > 0) assert.ok(m.v < 60); });
  assert.equal(m.treapta, 'R');
});

test('pe loc, în D, fără pedală, mașina așteaptă', () => {
  const m = pornita();
  m.schimba('D');
  mers(m, 5);
  assert.ok(m.drum < 0.5, `${m.drum}`);
});

test('fără benzină motorul se oprește și nu pornește; după alimentare, da', () => {
  const m = pornita();
  m.benzina = 0.0001;
  mers(m, 8, 1);
  assert.equal(m.M.stare, 'oprit');
  m.start();
  mers(m, 5);
  assert.equal(m.M.stare, 'oprit');
  m.umple(1);
  m.start();
  mers(m, 4);
  assert.equal(m.M.stare, 'pornit');
});

test('nu atinge niciodată vaca, oricât apasă; după ce pleacă ea, merge mai departe', () => {
  for (const date of MASINI) for (const departe of [12, 30, 60]) {
    const m = pornita(date);
    m.schimba('D');
    if (departe > 20) mers(m, 8, 1);
    m.vaca = departe;
    mers(m, 25, 1, 0, () => assert.ok(m.vaca > 1.5, `${date.fel} ${departe}: ${m.vaca}`));
    assert.ok(m.vaca < 6, `${date.fel} ${departe}: ${m.vaca}`);
    m.vaca = null;
    const de = m.drum;
    mers(m, 4, 1);
    assert.ok(m.drum > de + 3);
  }
});

test('ștergătorul merge dus-întors și șterge doar ce atinge', () => {
  assert.ok(stergator(0) < 0.1 && stergator(Math.PI / 3.6) > 1.7);
  assert.ok(sterge(0.3, 0.3, 0.7, 0.9, 0.6)); // 45° = 0,785
  assert.ok(!sterge(0.3, 0.3, 0.1, 0.3, 0.6));
  assert.ok(!sterge(0.6, 0.6, 0.7, 0.9, 0.6)); // prea departe de ax
});

test('jocul rostește exact replicile declarate', async () => {
  const { readFileSync } = await import('node:fs'), { default: scena } = await import('../js/scene/masina.js');
  const cod = readFileSync(new URL('../js/trei/masina.js', import.meta.url), 'utf8');
  assert.deepEqual([...new Set([...cod.matchAll(/'(masina-[a-z]+)'/g)].map(([, id]) => id))].sort(), [...scena.replici].sort());
});
