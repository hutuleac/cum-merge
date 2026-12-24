import test from 'node:test';
import assert from 'node:assert/strict';
import { COL, LIN, L, gol, vecin, spre, brate, eAmestec, leaga, pune, curata, sterge, citita, prin, asaza, legate, reia, misca, eInchisa, PAS_VAGON, JUMATE } from '../js/liber.js';
import { lungime, punct } from '../js/trasee.js';

const zaruri = (s) => () => (s = (s * 48271) % 2147483647) / 2147483647;
const la = (c, l) => l * COL + c;
// Desenează trecând prin căsuțele date.
const linie = (h, tip, ...puncte) => { for (let k = 1; k < puncte.length; k++) { let i = puncte[k - 1]; while (i !== puncte[k]) { const [dc, dl] = [Math.sign((puncte[k] % COL) - (i % COL)), Math.sign(Math.floor(puncte[k] / COL) - Math.floor(i / COL))], j = i + (dc || dl * COL); assert.ok(leaga(h, tip, i, spre(i, j))); i = j; } } return h; };
const inel = (h, tip, c, l, C, M) => linie(h, tip, la(c, l), la(C, l), la(C, M), la(c, M), la(c, l));

function verifica(h) {
  for (const tip of ['strada', 'sina']) h[tip].forEach((m, i) => { if (m !== null) for (const d of brate(m)) { const j = vecin(i, d); assert.ok(j !== null && h[tip][j] !== null && h[tip][j] & (1 << ((d + 2) % 4)), `${tip} ${i} spre ${d}`); } });
}
const treceri = (h) => h.strada.forEach((m, i) => { if (eAmestec(h, i)) assert.deepEqual([m, h.sina[i]].sort((a, b) => a - b), [5, 10]); });

test('brațele au mereu pereche, iar strada și șina se întâlnesc doar ca trecere la nivel', () => {
  const rnd = zaruri(5), h = gol();
  for (let k = 0; k < 6000; k++) {
    const i = Math.floor(rnd() * COL * LIN), tip = rnd() < 0.5 ? 'strada' : 'sina', ce = rnd();
    if (ce < 0.6) leaga(h, tip, i, Math.floor(rnd() * 4)); else if (ce < 0.8) pune(h, tip, i, Math.floor(rnd() * COL * LIN)); else sterge(h, i);
    verifica(h);
    if (k % 7 === 0) { curata(h); verifica(h); treceri(h); }
  }
});

test('atingerile una lângă alta fac un drum; una mai departe începe altul', () => {
  const h = gol();
  pune(h, 'strada', la(1, 1));
  pune(h, 'strada', la(2, 1), la(1, 1));
  pune(h, 'strada', la(2, 2), la(2, 1));
  assert.deepEqual([h.strada[la(1, 1)], h.strada[la(2, 1)], h.strada[la(2, 2)]], [1, 2 + 4, 8]);
  pune(h, 'strada', la(7, 3), la(2, 2));
  assert.equal(h.strada[la(7, 3)], 0);
});

test('o șină atinsă peste o stradă dreaptă face o trecere întreagă; peste o curbă, nimic', () => {
  const h = linie(gol(), 'strada', la(1, 1), la(4, 1), la(4, 3));
  assert.ok(pune(h, 'sina', la(2, 1)));
  assert.deepEqual([h.sina[la(2, 0)], h.sina[la(2, 1)], h.sina[la(2, 2)]], [2, 10, 8]);
  assert.equal(pune(h, 'sina', la(4, 1)), false);
  // Dacă dispare strada de lângă trecere, rămâne doar șina.
  sterge(h, la(3, 1));
  assert.equal(h.strada[la(2, 1)], null);
  assert.equal(h.sina[la(2, 1)], 10);
  verifica(h);
});

test('ce s-a salvat se citește la fel; ce e stricat nu încurcă jocul', () => {
  const h = inel(inel(gol(), 'strada', 0, 0, 4, 2), 'sina', 2, 1, 6, 4);
  curata(h);
  assert.deepEqual(citita(JSON.parse(JSON.stringify(h))), h);
  for (const rau of [null, {}, { strada: 'x' }, { strada: Array(45).fill(15), sina: Array(45).fill(99) }, { strada: [1] }]) { const c = citita(rau); verifica(c); treceri(c); }
});

test('vehiculul stă mereu pe rețea și merge fără salturi, oricum s-ar schimba harta', () => {
  for (const samanta of [3, 17, 99, 1234]) {
    const rnd = zaruri(samanta), h = inel(gol(), 'strada', 1, 1, 5, 3);
    linie(h, 'sina', la(3, 0), la(3, 4), la(8, 4), la(8, 0));
    linie(h, 'strada', la(5, 2), la(7, 2));
    const w = { masina: asaza(h, 'strada', rnd), tren: asaza(h, 'sina', rnd) };
    let mers = 0;
    for (let k = 0; k < 60 * 90; k++) {
      let mutat = false;
      if (k % 211 === 210) {
        const i = Math.floor(rnd() * COL * LIN);
        if (rnd() < 0.3) sterge(h, i); else { leaga(h, rnd() < 0.5 ? 'strada' : 'sina', i, Math.floor(rnd() * 4)); curata(h); }
        for (const [cine, tip] of [['masina', 'strada'], ['tren', 'sina']]) { w[cine] = reia(h, w[cine], rnd) ?? asaza(h, tip, rnd); }
        mutat = true;
      }
      const inainte = Object.values(w).map((v) => v && punct(v.seg, v.d));
      misca(h, w, 1 / 60, rnd);
      Object.values(w).forEach((v, n) => {
        if (!v) return;
        const p = punct(v.seg, v.d), i = la(Math.floor(p.x / L), Math.floor(p.y / L)), pas = Math.hypot(p.x - inainte[n].x, p.y - inainte[n].y);
        if (!mutat) assert.ok(pas < 4, `salt de ${pas}`);
        mers += pas;
        // Botul și fiecare vagon, pe o căsuță care are drumul lui.
        for (let q = 0; q < v.vagoane; q++) { const z = punct(v.seg, v.d - q * PAS_VAGON), e = 1e-6; assert.ok([[e, e], [-e, -e], [e, -e], [-e, e]].some(([x, y]) => h[v.tip][la(Math.floor((z.x + x) / L), Math.floor((z.y + y) / L))] != null), `${v.tip} în afara drumului, la ${i}`); }
        assert.ok(v.d - (v.vagoane - 1) * PAS_VAGON - JUMATE > -1 || v.tip === 'strada', 'coada trenului');
        assert.ok(v.d + JUMATE < lungime(v.seg) + 1);
      });
    }
    assert.ok(mers > 5000, `${mers}`);
  }
});

test('mașina întoarce la capătul străzii, iar trenul se întoarce la capătul liniei', () => {
  const h = linie(linie(gol(), 'strada', la(1, 1), la(4, 1)), 'sina', la(0, 3), la(7, 3)), rnd = zaruri(1);
  const w = { masina: asaza(h, 'strada', rnd), tren: asaza(h, 'sina', rnd) }, x = { masina: [], tren: [] };
  let capete = 0;
  for (let k = 0; k < 60 * 30; k++) { capete += misca(h, w, 1 / 60, rnd).filter((q) => q === 'capat').length; for (const v of ['masina', 'tren']) x[v].push(punct(w[v].seg, w[v].d).x); }
  // Strada merge de la mijlocul căsuței 1 la mijlocul căsuței 4: mașina ajunge aproape de ambele.
  assert.ok(Math.min(...x.masina) < 1.7 * L && Math.max(...x.masina) > 4.3 * L);
  assert.ok(capete >= 3);
  assert.equal(w.tren.vagoane, 3);
});

test('la trecere, mașina și trenul nu sunt niciodată împreună, iar bariera se și ridică', () => {
  const h = linie(inel(gol(), 'strada', 0, 1, 4, 3), 'sina', la(2, 0), la(2, 4), la(8, 4), la(8, 0)), rnd = zaruri(8);
  assert.ok(eAmestec(h, la(2, 1)) && eAmestec(h, la(2, 3)));
  const w = { masina: asaza(h, 'strada', rnd), tren: asaza(h, 'sina', rnd) }, vazut = new Set();
  let asteptari = 0, ture = 0, sus = false;
  for (let k = 0; k < 60 * 120; k++) {
    asteptari += misca(h, w, 1 / 60, rnd).includes('asteapta');
    vazut.add(eInchisa(h, w.tren, la(2, 1)));
    const m = punct(w.masina.seg, w.masina.d);
    if (m.y < 2 * L !== sus) { sus = !sus; ture++; }
    for (let q = 0; q < w.tren.vagoane; q++) { const t = punct(w.tren.seg, w.tren.d - q * PAS_VAGON); assert.ok(Math.hypot(t.x - m.x, t.y - m.y) > 45, `ciocnire la ${k / 60}s`); }
  }
  assert.ok(asteptari >= 2 && ture >= 6, `${asteptari} ${ture}`);
  assert.deepEqual([...vazut].sort(), [false, true]);
});

test('o bucată pornește de unde s-a terminat cea dinainte', () => {
  for (const a of [0, 1, 2, 3]) for (const b of [0, 1, 2, 3].filter((q) => q !== a)) {
    const s = prin(la(4, 2), a, b), q = punct([s], s.lung), n = prin(vecin(la(4, 2), b), (b + 2) % 4, b);
    assert.ok(Math.hypot(q.x - n.x, q.y - n.y) < 1e-6);
  }
});

test('două drumuri nelegate se deosebesc, iar vehiculul se așază pe cel cerut', () => {
  const h = linie(linie(gol(), 'strada', la(0, 0), la(3, 0)), 'strada', la(5, 4), la(8, 4));
  assert.ok(legate(h, 'strada', la(0, 0), la(3, 0)) && !legate(h, 'strada', la(0, 0), la(6, 4)));
  assert.ok(legate(h, 'strada', la(8, 4), asaza(h, 'strada', zaruri(2), la(8, 4)).seg[0].i));
});
