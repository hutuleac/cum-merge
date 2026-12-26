import test from 'node:test';
import assert from 'node:assert/strict';
import { COL, LIN, L, gol, vecin, spre, brate, eAmestec, leaga, pune, curata, sterge, citita, prin, asaza, legate, reia, misca, eInchisa, PAS_VAGON, MASINI, vagoaneDin, maiIncape, puneGara, locDeGara, schimba } from '../js/liber.js';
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
    const w = { masini: [asaza(h, 'strada', rnd)], tren: asaza(h, 'sina', rnd) };
    let mers = 0;
    for (let k = 0; k < 60 * 90; k++) {
      let mutat = false;
      if (k % 211 === 210) {
        const i = Math.floor(rnd() * COL * LIN);
        if (rnd() < 0.3) sterge(h, i); else { leaga(h, rnd() < 0.5 ? 'strada' : 'sina', i, Math.floor(rnd() * 4)); curata(h); }
        w.masini = [reia(h, w.masini[0], rnd) ?? asaza(h, 'strada', rnd)].filter(Boolean);
        w.tren = reia(h, w.tren, rnd) ?? asaza(h, 'sina', rnd);
        mutat = true;
      }
      const inainte = [w.tren, ...w.masini].map((v) => v && punct(v.seg, v.d));
      misca(h, w, 1 / 60, rnd);
      [w.tren, ...w.masini].forEach((v, n) => {
        if (!v) return;
        const p = punct(v.seg, v.d), i = la(Math.floor(p.x / L), Math.floor(p.y / L)), pas = Math.hypot(p.x - inainte[n].x, p.y - inainte[n].y);
        if (!mutat) assert.ok(pas < 4, `salt de ${pas}`);
        mers += pas;
        // Botul și fiecare vagon, pe o căsuță care are drumul lui.
        for (let q = 0; q < v.vagoane; q++) { const z = punct(v.seg, v.d - q * PAS_VAGON), e = 1e-6; assert.ok([[e, e], [-e, -e], [e, -e], [-e, e]].some(([x, y]) => h[v.tip][la(Math.floor((z.x + x) / L), Math.floor((z.y + y) / L))] != null), `${v.tip} în afara drumului, la ${i}`); }
        assert.ok(v.d - (v.vagoane - 1) * PAS_VAGON - v.jum > -1 || v.tip === 'strada', 'coada trenului');
        assert.ok(v.d + v.jum < lungime(v.seg) + 1);
      });
    }
    assert.ok(mers > 5000, `${mers}`);
  }
});

test('mașina întoarce la capătul străzii, iar trenul se întoarce la capătul liniei', () => {
  const h = linie(linie(gol(), 'strada', la(1, 1), la(4, 1)), 'sina', la(0, 3), la(7, 3)), rnd = zaruri(1);
  const w = { masini: [asaza(h, 'strada', rnd)], tren: asaza(h, 'sina', rnd) }, x = { masina: [], tren: [] };
  let capete = 0;
  for (let k = 0; k < 60 * 30; k++) { capete += misca(h, w, 1 / 60, rnd).filter((q) => q === 'capat').length; for (const [v, u] of [['masina', w.masini[0]], ['tren', w.tren]]) x[v].push(punct(u.seg, u.d).x); }
  // Strada merge de la mijlocul căsuței 1 la mijlocul căsuței 4: mașina ajunge aproape de ambele.
  assert.ok(Math.min(...x.masina) < 1.7 * L && Math.max(...x.masina) > 4.3 * L);
  assert.ok(capete >= 3);
  assert.equal(w.tren.vagoane, 3);
});

test('la trecere, mașina și trenul nu sunt niciodată împreună, iar bariera se și ridică', () => {
  const h = linie(inel(gol(), 'strada', 0, 1, 4, 3), 'sina', la(2, 0), la(2, 4), la(8, 4), la(8, 0)), rnd = zaruri(8);
  assert.ok(eAmestec(h, la(2, 1)) && eAmestec(h, la(2, 3)));
  const w = { masini: [asaza(h, 'strada', rnd)], tren: asaza(h, 'sina', rnd) }, vazut = new Set();
  let asteptari = 0, ture = 0, sus = false;
  for (let k = 0; k < 60 * 120; k++) {
    asteptari += misca(h, w, 1 / 60, rnd).includes('asteapta');
    vazut.add(eInchisa(h, w.tren, la(2, 1)));
    const m = punct(w.masini[0].seg, w.masini[0].d);
    if (m.y < 2 * L !== sus) { sus = !sus; ture++; }
    for (let q = 0; q < w.tren.vagoane; q++) { const t = punct(w.tren.seg, w.tren.d - q * PAS_VAGON); assert.ok(Math.hypot(t.x - m.x, t.y - m.y) > 45, `ciocnire la ${k / 60}s`); }
  }
  assert.ok(asteptari >= 2 && ture >= 6, `${asteptari} ${ture}`);
  assert.deepEqual([...vazut].sort(), [false, true]);
});

test('o bucată pornește de unde s-a terminat cea dinainte', () => {
  for (const a of [0, 1, 2, 3]) for (const b of [0, 1, 2, 3].filter((q) => q !== a)) {
    for (const banda of [0, 20]) {
    const s = prin(la(4, 2), a, b, banda), q = punct([s], s.lung), n = prin(vecin(la(4, 2), b), (b + 2) % 4, b, banda);
    assert.ok(Math.hypot(q.x - n.x, q.y - n.y) < 1e-6);
  }}
});

test('două drumuri nelegate se deosebesc, iar vehiculul se așază pe cel cerut', () => {
  const h = linie(linie(gol(), 'strada', la(0, 0), la(3, 0)), 'strada', la(5, 4), la(8, 4));
  assert.ok(legate(h, 'strada', la(0, 0), la(3, 0)) && !legate(h, 'strada', la(0, 0), la(6, 4)));
  assert.ok(legate(h, 'strada', la(8, 4), asaza(h, 'strada', zaruri(2), la(8, 4)).seg[0].i));
});

// Hărți cu tot ce poate încurca mașinile: fundături, intersecții lipite, treceri la nivel.
const HARTI = {
  inel: () => inel(gol(), 'strada', 0, 0, 8, 4),
  linie: () => linie(gol(), 'strada', la(0, 2), la(8, 2), la(8, 4), la(1, 4)),
  opt: () => linie(linie(inel(gol(), 'strada', 0, 0, 8, 4), 'strada', la(4, 0), la(4, 4)), 'strada', la(0, 2), la(8, 2)),
  lipite: () => linie(linie(inel(gol(), 'strada', 1, 1, 6, 3), 'strada', la(3, 0), la(3, 4)), 'strada', la(4, 0), la(4, 4)),
  plin: () => { const h = gol(); for (let i = 0; i < COL * LIN; i++) for (const d of [0, 1]) leaga(h, 'strada', i, d); return h; },
  tren: () => linie(linie(inel(gol(), 'strada', 0, 1, 6, 3), 'strada', la(3, 1), la(3, 3)), 'sina', la(1, 0), la(1, 4), la(8, 4), la(8, 0), la(5, 0), la(5, 4)),
};
const corp = (m) => [-1, -0.5, 0, 0.5, 1].map((k) => punct(m.seg, m.d + k * m.jum));
for (const [nume, face] of Object.entries(HARTI)) test(`cinci mașini circulă împreună fără să se lovească și fără să se blocheze: ${nume}`, () => {
  let fantome = 0;
  for (const samanta of [2, 41, 777]) {
    const rnd = zaruri(samanta), h = face(), masini = [];
    for (let fel = 0; fel < MASINI.length; fel++) { const m = asaza(h, 'strada', rnd, null, { fel, alte: masini }); if (m) masini.push(m); }
    assert.equal(masini.length, 5);
    const tren = asaza(h, 'sina', rnd), stat = masini.map(() => 0);
    let lovite = 0;
    for (let k = 0; k < 60 * 100; k++) {
      const era = masini.map((m) => m.fantoma > 0);
      misca(h, { masini, tren }, 1 / 60, rnd);
      masini.forEach((m, n) => {
        if (m.fantoma > 0 && !era[n]) fantome++;
        stat[n] = m.v < 12 ? stat[n] + 1 : 0;
        assert.ok(stat[n] < 60 * 25, `mașina ${n} stă de 25 s`);
      });
      if (k % 6) continue;
      const c = masini.map(corp);
      for (let x = 0; x < 5; x++) for (let y = 0; y < x; y++) if (!masini[x].fantoma && !masini[y].fantoma && c[x].some((p) => c[y].some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 24))) lovite++;
    }
    assert.ok(lovite < 10, `${lovite} atingeri din 1000 de clipe, sămânța ${samanta}`);
  }
  console.log(nume, 'treceri prin celelalte:', fantome);
  assert.ok(fantome <= 6, `${fantome} blocaje în 5 minute`);
});

test('pe un drum scurt încape o singură mașină; restul așteaptă unul mai lung', () => {
  const h = linie(gol(), 'strada', la(1, 1), la(4, 1)), rnd = zaruri(4), a = asaza(h, 'strada', rnd);
  assert.equal(asaza(h, 'strada', rnd, null, { fel: 1, alte: [a] }), null);
  linie(h, 'strada', la(4, 1), la(4, 4), la(8, 4));
  assert.ok(asaza(h, 'strada', rnd, null, { fel: 1, alte: [a] }));
});

test('bariera nu ține mașinile la nesfârșit, oricât de scurtă e linia', () => {
  for (const [sus, jos, cuTren] of [[0, 2, false], [0, 3, true], [0, 4, true]]) {
    const h = linie(inel(gol(), 'strada', 0, 1, 6, 3), 'sina', la(3, sus), la(3, jos === 3 ? 4 : jos)), rnd = zaruri(6);
    if (jos === 3) { linie(h, 'sina', la(3, 0), la(5, 0)); }
    const tren = asaza(h, 'sina', rnd), masini = [];
    assert.equal(!!tren, cuTren);
    for (let fel = 0; fel < 4; fel++) masini.push(asaza(h, 'strada', rnd, null, { fel, alte: [...masini] }));
    const stat = masini.map(() => 0);
    for (let k = 0; k < 60 * 180; k++) {
      misca(h, { masini, tren }, 1 / 60, rnd);
      masini.forEach((m, n) => { stat[n] = m.v < 12 ? stat[n] + 1 : 0; assert.ok(stat[n] < 60 * 25, `linia ${sus}-${jos}: mașina ${n} stă de 25 s`); });
    }
  }
});

test('trenul care nu mai are loc lângă o trecere nouă pleacă de pe linie', () => {
  const h = linie(gol(), 'sina', la(3, 0), la(3, 2)), rnd = zaruri(6), tren = asaza(h, 'sina', rnd);
  assert.ok(tren);
  linie(h, 'strada', la(1, 1), la(5, 1));
  assert.equal(reia(h, tren, rnd), null);
});

const VAG = (n) => vagoaneDin(['calatori', 'lemne', 'animale', 'cisterna', 'containere'].slice(0, n));

test('trenul cu cinci vagoane merge fără salturi, nu își calcă niciodată coada și nu iese de pe șină', () => {
  const harti = [inel(gol(), 'sina', 1, 1, 2, 2), inel(gol(), 'sina', 1, 1, 3, 2), inel(gol(), 'sina', 0, 0, 8, 4), linie(gol(), 'sina', la(0, 0), la(8, 0), la(8, 4)), linie(inel(gol(), 'sina', 0, 0, 4, 3), 'sina', la(2, 0), la(2, 4), la(7, 4))];
  const cate = harti.map((h, n) => {
    const rnd = zaruri(n + 5), tren = asaza(h, 'sina', rnd, null, { marfa: VAG(5) });
    let cel = 0;
    for (let k = 0; k < 60 * 60; k++) {
      const a = punct(tren.seg, tren.d);
      misca(h, { masini: [], tren }, 1 / 60, rnd);
      const loc = Array.from({ length: tren.vagoane }, (_, q) => punct(tren.seg, tren.d - q * PAS_VAGON));
      assert.ok(Math.hypot(loc[0].x - a.x, loc[0].y - a.y) < 4, `harta ${n}: salt`);
      loc.forEach((p, i) => { assert.ok(h.sina[la(Math.min(COL - 1, Math.floor(p.x / L)), Math.min(LIN - 1, Math.floor(p.y / L)))] !== null, `harta ${n}: pe iarbă`); for (let j = 0; j < i - 1; j++) assert.ok(Math.hypot(p.x - loc[j].x, p.y - loc[j].y) > 70, `harta ${n}: vagonul ${i} peste ${j}, la ${k / 60}s`); });
      cel = Math.max(cel, tren.vagoane);
    }
    return cel;
  });
  assert.ok(cate[0] < 6 && cate[2] === 6 && cate[3] === 6, `${cate}`);
});

test('vagonul cerut se leagă când linia are loc; pe una scurtă nu se mai poate cere', () => {
  const h = linie(gol(), 'sina', la(1, 1), la(4, 1)), rnd = zaruri(2), tren = asaza(h, 'sina', rnd, null, { marfa: VAG(1) });
  assert.equal(tren.vagoane, 2);
  assert.ok(maiIncape(h, tren) === (3 * L >= 2 * PAS_VAGON + 90 + 60));
  tren.marfa.push(...vagoaneDin(['animale', 'cisterna', 'lemne']));
  for (let k = 0; k < 60 * 20; k++) misca(h, { masini: [], tren }, 1 / 60, rnd);
  assert.ok(tren.vagoane < 5);
  assert.equal(maiIncape(h, tren), false);
  linie(h, 'sina', la(4, 1), la(8, 1), la(8, 4));
  const lung = reia(h, tren, rnd);
  for (let k = 0; k < 60 * 30; k++) misca(h, { masini: [], tren: lung }, 1 / 60, rnd);
  assert.equal(lung.vagoane, 5);
});

test('gara stă doar lângă o șină dreaptă și pleacă odată cu ea; se salvează cu harta', () => {
  const h = linie(gol(), 'sina', la(1, 1), la(5, 1), la(5, 3));
  assert.equal(puneGara(h, la(5, 1), 'gara'), false, 'nu la curbă');
  assert.equal(puneGara(h, la(1, 1), 'gara'), false, 'nu la capăt');
  assert.equal(puneGara(h, la(7, 4), 'gara'), false, 'nu pe iarbă');
  assert.ok(puneGara(h, la(3, 1), 'gara') && puneGara(h, locDeGara(h), 'depozit'));
  assert.deepEqual(citita(JSON.parse(JSON.stringify(h))), h);
  linie(h, 'strada', la(3, 0), la(3, 2));
  curata(h);
  assert.equal(h.gari[la(3, 1)], null, 'trecerea la nivel ia locul gării');
  const { gari, ...vechi } = linie(gol(), 'sina', la(1, 1), la(5, 1));
  assert.ok(citita(vechi).gari.every((g) => g === null), 'o hartă salvată înainte de gări');
});

test('trenul oprește la gară, lasă oamenii și îi ia înapoi; marfa, la depozit', () => {
  const h = inel(gol(), 'sina', 0, 0, 8, 4), rnd = zaruri(3), tren = asaza(h, 'sina', rnd, null, { marfa: VAG(3) }), stoc = new Set(), jurnal = [];
  puneGara(h, la(4, 0), 'gara');
  puneGara(h, la(4, 4), 'depozit');
  for (let k = 0; k < 60 * 90; k++) for (const ce of misca(h, { masini: [], tren }, 1 / 60, rnd)) if (ce === 'gara') {
    const potrivite = h.gari[tren.gara] === 'gara' ? [1] : [2, 3], p = punct(tren.seg, tren.d - potrivite[0] * PAS_VAGON);
    if (jurnal.length) assert.ok(potrivite.some((q) => Math.abs(punct(tren.seg, tren.d - q * PAS_VAGON).x - 4.5 * L) < 3), `vagonul e în dreptul gării, nu la ${p.x}`);
    jurnal.push(`${h.gari[tren.gara]}-${schimba(h, tren, stoc)}`);
  }
  for (const fel of ['gara', 'depozit']) assert.deepEqual(jurnal.filter((q) => q.startsWith(fel)).slice(0, 3), [`${fel}-coboara`, `${fel}-urca`, `${fel}-coboara`]);
});

test('gara lângă o trecere nu ține mașinile la barieră', () => {
  const h = linie(inel(gol(), 'strada', 0, 1, 4, 3), 'sina', la(2, 0), la(2, 4), la(8, 4), la(8, 0)), rnd = zaruri(8);
  assert.ok(puneGara(h, la(2, 2), 'gara') && puneGara(h, la(4, 4), 'depozit'));
  const tren = asaza(h, 'sina', rnd, null, { marfa: VAG(5) }), masini = [];
  for (let fel = 0; fel < 3; fel++) { const m = asaza(h, 'strada', rnd, null, { fel, alte: [...masini] }); if (m) masini.push(m); }
  const stat = masini.map(() => 0);
  let opriri = 0;
  for (let k = 0; k < 60 * 240; k++) {
    opriri += misca(h, { masini, tren }, 1 / 60, rnd).includes('gara');
    masini.forEach((m, n) => { stat[n] = m.v < 12 ? stat[n] + 1 : 0; assert.ok(stat[n] < 60 * 30, `mașina ${n} stă de 30 s`); });
    for (const m of masini) for (let q = 0; q < tren.vagoane; q++) { const t = punct(tren.seg, tren.d - q * PAS_VAGON), p = punct(m.seg, m.d); assert.ok(Math.hypot(t.x - p.x, t.y - p.y) > 40, `ciocnire la ${k / 60}s`); }
  }
  assert.ok(opriri >= 4, `${opriri} opriri`);
});

test('pe o linie cu două capete, trenul oprește la gară la fiecare trecere, oricât de lung e', () => {
  for (const [pana, gara, n] of [[8, 4, 5], [4, 2, 2], [8, 1, 3], [8, 7, 5]]) {
    const h = linie(gol(), 'sina', la(0, 2), la(pana, 2)), rnd = zaruri(4), tren = asaza(h, 'sina', rnd, null, { marfa: VAG(n) }), stoc = new Set(), jurnal = [];
    assert.ok(puneGara(h, la(gara, 2), 'gara'));
    let loc = null;
    for (let k = 0; k < 60 * 120; k++) for (const ce of misca(h, { masini: [], tren }, 1 / 60, rnd)) if (ce === 'gara') {
      jurnal.push(schimba(h, tren, stoc));
      loc = tren.d;
    }
    assert.ok(jurnal.length >= 3 && loc !== null, `linia de ${pana + 1}, gara la ${gara}: ${jurnal.length} opriri`);
    jurnal.forEach((ce, i) => assert.equal(ce, i % 2 ? 'urca' : 'coboara'));
  }
});

test('o hartă salvată pe câmpul vechi, de 9 pe 5, se vede întreagă pe cel nou', () => {
  const vechi = { strada: Array(45).fill(null), sina: Array(45).fill(null), gari: Array(45).fill(null) };
  vechi.strada[0] = 1; vechi.strada[1] = 4; // două căsuțe legate, în colțul din stânga sus
  vechi.sina[42] = 1; vechi.sina[43] = 5; vechi.sina[44] = 4; vechi.gari[43] = 'gara'; // rândul de jos, la dreapta
  const h = citita(vechi);
  assert.deepEqual([h.strada[1], h.strada[2]], [1, 4]);
  assert.deepEqual([h.sina[la(7, 4)], h.sina[la(8, 4)], h.sina[la(9, 4)], h.gari[la(8, 4)]], [1, 5, 4, 'gara']);
});
