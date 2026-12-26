import test from 'node:test';
import assert from 'node:assert/strict';
import { creeazaMasina, stergator, sterge, MASINI, OBSTACOLE, BANDA, creeazaObstacolele, creeazaVremea, ocolire } from '../js/masina.js';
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

test('obstacolele: vaca întâi, apoi toate, amestecate, niciodată două de același fel la rând', () => {
  const ordini = new Set();
  for (let j = 0; j < 40; j++) {
    const urmatorul = creeazaObstacolele(), l = Array.from({ length: 40 }, urmatorul);
    assert.equal(l[0].fel, 'vaca');
    assert.equal(new Set(l.slice(0, OBSTACOLE.length).map((o) => o.fel)).size, OBSTACOLE.length);
    l.forEach((o, i) => { assert.ok(o.dupa >= 45 && o.dupa <= 115); if (i) assert.notEqual(o.fel, l[i - 1].fel); });
    ordini.add(l.slice(0, 5).map((o) => o.fel).join());
  }
  assert.ok(ordini.size > 25);
});

test('se oprește și mai departe, cât să aibă loc să ocolească', () => {
  const m = pornita();
  m.schimba('D');
  mers(m, 8, 1);
  Object.assign(m, { vaca: 45, loc: 12 });
  mers(m, 25, 1);
  assert.ok(m.vaca > 11.5 && m.vaca < 12.4, `${m.vaca}`);
});

test('ocolirea nu atinge obstacolul și nici nu iese de pe drum', () => {
  // mașina e un dreptunghi care se rotește după cum virează; obstacolul stă în banda ei, lat de 2 m
  for (const [lungime, lat] of [[4.4, 0.98], [6.8, 1.25]]) for (const { lung } of OBSTACOLE.filter((o) => o.cum === 'ocoleste')) {
    assert.ok(Math.abs(ocolire(12, lung, lungime)) < 1e-9 && Math.abs(ocolire(-lung - lungime - 12, lung, lungime)) < 1e-9);
    for (let x = 12; x > -lung - lungime - 12; x -= 0.05) {
      const z = ocolire(x, lung, lungime), u = Math.atan((ocolire(x + 0.01, lung, lungime) - ocolire(x - 0.01, lung, lungime)) / 0.02);
      assert.ok(z <= 1e-9 && z >= -BANDA - 1e-9 && Math.abs(u) < 0.5);
      const xo = x + lungime / 2; // obstacolul, față de mijlocul mașinii
      for (let i = -1; i <= 1; i += 0.05) for (const j of [-1, 1]) {
        const a = i * lungime / 2, b = j * lat, px = a * Math.cos(u) + b * Math.sin(u), pz = z - a * Math.sin(u) + b * Math.cos(u);
        assert.ok(!(px > xo && px < xo + lung && pz > -1), `atinge la ${x}`);
        assert.ok(pz > -5.6, `iese la ${x}: ${pz}`);
      }
    }
  }
});

test('vremea: vine doar cu motorul pornit; cu ștergătoarele sau farurile pornite trece repede, altfel trece și singură', () => {
  const trece = (w, s, st) => { for (let i = 0; i < s * 20; i++) w.pas(0.05, st); return w.fel; };
  assert.equal(trece(creeazaVremea(), 300, {}), 'zi');
  for (const [zar, fel] of [[0.1, 'ploaie'], [0.9, 'noapte']]) {
    const w = creeazaVremea(() => zar);
    for (let i = 0; i < 20 * 40 && w.fel === 'zi'; i++) w.pas(0.05, { merge: true });
    assert.equal(w.fel, fel);
    assert.equal(trece(w, 14, { sterg: true, far: true }), fel);
    assert.equal(trece(w, 4, { sterg: true, far: true }), 'zi');
  }
  const w = creeazaVremea(() => 0.1);
  trece(w, 30, { merge: true });
  assert.notEqual(w.fel, 'zi');
  trece(w, 70, {}); // 75 s de la început
  assert.equal(w.fel, 'zi');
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

test('din R în D, cu pedala ținută, mașina pornește înainte', () => {
  const m = pornita();
  m.schimba('R');
  mers(m, 4, 1);
  assert.ok(m.sens < 0 && m.v > 100);
  m.schimba('D');
  mers(m, 3, 1);
  const de = m.drum;
  mers(m, 3, 1);
  assert.ok(m.treapta === 'D' && m.sens > 0 && m.drum > de + 3, `${m.sens} ${m.drum - de}`);
});
