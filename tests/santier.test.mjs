import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CASA, GROAPA, ZONE, sapat, zonaLibera, BRAT, indoaie, ZIDURI, RANDURI, rand, grinzi, rosturiInLinie, urmare, COLTURI, zguduie, ATINGERE, ZIDURI_ETAJ, LOC_SCARA, subGol, SPRIJINE, cumTine, ordineTigle, tinePloaia, inaltAcoperis, STREASINA, cumIntra, TEVI, SCURGERI, curgeLaVale, CURENT, seAprinde, HAINA, urmareHaina, vopseste, CAMERE, MUTAT, ETAJ } from '../js/santier.js';

const aproape = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('groapa: neatinsă la început, plată la sfârșit, cu pământ întreg pe margine', () => {
  for (const [x, z] of [[0, 0], [2, 1], [-3, -2]]) { aproape(sapat(x, z, [0, 0, 0, 0]), 0); aproape(sapat(x, z, [1, 1, 1, 1]), GROAPA.adanc); }
  aproape(sapat(GROAPA.l / 2, 0, [1, 1, 1, 1]), 0);
});
test('casa încape în groapă, cu loc de cofraj', () => { assert.ok(GROAPA.l - CASA.l >= 0.6 && GROAPA.a - CASA.a >= 0.6); });
test('fiecare cupă golește zona ei și lasă zona din colțul opus', () => {
  ZONE.forEach((z, i) => { const f = [0, 0, 0, 0]; f[i] = 1; assert.ok(sapat(z.x, z.z, f) > 0.89); assert.ok(sapat(-z.x, -z.z, f) < 0.01); });
});
test('cupa sapă cea mai apropiată zonă rămasă', () => {
  assert.equal(zonaLibera(1.5, 1, [0, 0, 0, 0]), 3);
  assert.equal(zonaLibera(1.5, 1, [0, 0, 0, 1]), 2);
  assert.equal(zonaLibera(0, 0, [1, 1, 1, 1]), -1);
});
test('brațul ajunge unde îl trimitem, cu cotul deasupra', () => {
  for (const [x, y] of [[5, 0], [6.6, -0.3], [5.5, 3.2]]) {
    const { ridicat: r, strans: s } = indoaie(x, y), roteste = ([a, b], u) => [a * Math.cos(u) - b * Math.sin(u), a * Math.sin(u) + b * Math.cos(u)];
    const cot = roteste(BRAT.cot, r), cupa = roteste(BRAT.cupa, r + s);
    aproape(BRAT.umar[0] + cot[0] + cupa[0], x); aproape(BRAT.umar[1] + cot[1] + cupa[1], y);
    assert.ok(cot[1] > (y - BRAT.umar[1]) * (cot[0] / (x - BRAT.umar[0])));
  }
});
test('cărămizile umplu exact zidul, fără goluri și grinzi', () => {
  for (const z of [...ZIDURI, ...ZIDURI_ETAJ]) for (let r = 0; r < RANDURI; r++) for (const tesut of [true, false]) {
    const gol = [...z.goluri.filter((g) => r >= g.jos && r < g.sus), ...grinzi(z).filter((g) => g.rand === r)].reduce((s, g) => s + g.pana - g.de, 0), b = rand(z, r, tesut);
    aproape(b.reduce((s, [a, c]) => s + c - a, 0), z.lung - gol);
    for (const [a, c] of b) assert.ok(c - a > 0.24 && c - a < 0.51);
  }
});
test('țesut, niciun rost nu se continuă pe rândul următor; în linie, aproape toate', () => {
  for (const z of [...ZIDURI, ...ZIDURI_ETAJ]) assert.equal(rosturiInLinie(z, 0, 3, true), 0, z.id);
  assert.ok(rosturiInLinie(ZIDURI[0], 0, 3, false) >= 27);
});
test('colțurile rămân goale pentru stâlpi: zidurile se opresc lângă ei', () => {
  assert.equal(new Set(COLTURI.map((c) => `${c.x},${c.z}`)).size, 4);
  for (const { x, z } of COLTURI) { aproape(Math.abs(x) + CASA.zid / 2, CASA.l / 2, 1e-9); aproape(Math.abs(z) + CASA.zid / 2, CASA.a / 2, 1e-9); }
  aproape(ZIDURI[0].lung + 2 * CASA.zid, CASA.l, 1e-9); aproape(ZIDURI[2].lung + 2 * CASA.zid, CASA.a, 1e-9);
});
test('planșeul: un singur sprijin ajunge exact, iar scara încape doar sub gol', () => {
  assert.deepEqual(SPRIJINE.map(cumTine), ['scurt', 'bun', 'lung']);
  assert.deepEqual(LOC_SCARA.map((l) => subGol(l.x)), LOC_SCARA.map((l) => l.bun));
  assert.equal(LOC_SCARA.filter((l) => l.bun).length, 1);
});
test('țiglele: de jos în sus țin ploaia, de sus în jos nu', () => {
  assert.deepEqual(ordineTigle(true), [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(tinePloaia(ordineTigle(true)), true); assert.equal(tinePloaia(ordineTigle(false)), false); assert.equal(tinePloaia([0, 2, 1]), false);
  aproape(inaltAcoperis(CASA.a / 2), STREASINA, 1e-9); aproape(inaltAcoperis(0) - STREASINA, 1.785, 1e-9);
});
test('ușa și geamurile: trei mărimi, fiecare bună doar la golul ei', () => {
  const usa = ZIDURI[0].goluri[0], geam = ZIDURI[0].goluri[1], mic = ZIDURI_ETAJ[0].goluri[0], trei = [usa, geam, mic];
  assert.deepEqual(trei.map((p) => trei.map((g) => cumIntra(p, g))), [['bun', 'mare', 'mare'], ['mare', 'bun', 'mare'], ['mic', 'mic', 'bun']]);
  assert.equal(cumIntra(geam, ZIDURI_ETAJ[0].goluri[1]), 'bun');
});
test('scuturatul: trei atingeri sau un dus-întors cu degetul ajung', () => {
  let c = 0; for (let i = 0; i < 2; i++) c = zguduie(c, ATINGERE);
  assert.ok(c < 1); assert.equal(zguduie(c, ATINGERE), 1);
  c = 0; for (let i = 0; i < 32; i++) c = zguduie(c, i % 2 ? -50 : 50);
  assert.equal(c, 1);
});
test('straturile: piatră, folie, plasă; altfel se vede de ce', () => {
  assert.deepEqual([urmare('piatra', 0), urmare('folie', 1), urmare('plasa', 2)], ['bun', 'bun', 'bun']);
  assert.deepEqual([urmare('folie', 0), urmare('plasa', 0), urmare('plasa', 1)], ['moale', 'moale', 'apa']);
});

// Utilajele: piesele care se mișcă stau pe articulații, iar brațul e un lanț.
const surse = readFileSync(new URL('../modele/SURSE.md', import.meta.url), 'utf8');
const citeste = (id) => { const b = readFileSync(new URL(`../modele/${id}.glb`, import.meta.url)); return { b, j: JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12))) }; };
for (const [id, piese] of [['excavator', ['upper', 'boom', 'arm', 'bucket']], ['basculanta', ['tipper']], ['betoniera', ['drum']]]) test(`utilajul „${id}” are articulațiile, licența și mărimea bune`, () => {
  const { b, j } = citeste(id);
  for (const p of piese) assert.equal(j.nodes.filter((n) => n.extras?.piesa === p).length, 1, p);
  assert.ok(b.length < 300_000);
  assert.equal(j.asset.extras.license, 'CC0-1.0');
  assert.ok(surse.includes(`| ${id}.glb |`));
});
test('brațul din model are măsurile din calcul', () => {
  const { j } = citeste('excavator'), n = (p) => j.nodes.find((q) => q.extras?.piesa === p), copil = (a, b) => n(a).children.includes(j.nodes.indexOf(n(b)));
  assert.ok(copil('upper', 'boom') && copil('boom', 'arm') && copil('arm', 'bucket'));
  aproape(n('boom').translation[2], BRAT.umar[0], 0.01); aproape(n('upper').translation[1] + n('boom').translation[1], BRAT.umar[1], 0.01);
  for (const [p, m] of [['arm', BRAT.cot], ['bucket', BRAT.cupa]]) { aproape(n(p).translation[2], m[0], 0.01); aproape(n(p).translation[1], m[1], 0.01); }
});

test('apa: trei bucăți diferite, pe zid; scurgerea bună coboară, cealaltă urcă', () => {
  assert.equal(new Set(TEVI.lipsuri.map((l) => l.fel)).size, 3);
  assert.ok(TEVI.x > -CASA.l / 2 + CASA.zid && TEVI.lipsuri.every((l) => l.y > CASA.podea && l.y < STREASINA));
  assert.ok(curgeLaVale(SCURGERI.vale));
  assert.ok(!curgeLaVale(SCURGERI.deal));
});

test('curentul: becul se aprinde doar cu metal pe dus și pe întors, și cu tabloul pornit', () => {
  assert.ok(seAprinde({ dus: 'cupru', intors: 'cupru' }, true));
  assert.ok(!seAprinde({ dus: 'cupru', intors: 'cupru' }, false));
  assert.ok(!seAprinde({ dus: 'cupru' }, true));
  assert.ok(!seAprinde({ dus: 'sfoara', intors: 'cupru' }, true));
  for (const g of CURENT.goluri) assert.ok(g.de > CURENT.bec.x && g.pana < CURENT.tablou.x);
});

test('haina casei: izolație, plasă, tencuială, una peste alta, fără goluri', () => {
  assert.deepEqual(HAINA.map((h) => h.id), ['izolatie', 'plasa', 'tencuiala']);
  HAINA.slice(1).forEach((h, i) => aproape(h.de, HAINA[i].de + HAINA[i].gros));
  assert.equal(urmareHaina('izolatie', 0), 'bun');
  assert.equal(urmareHaina('plasa', 0), 'cade');
  assert.equal(urmareHaina('tencuiala', 0), 'frig');
  assert.equal(urmareHaina('tencuiala', 1), 'frig');
  assert.equal(urmareHaina('tencuiala', 2), 'bun');
});

test('vopsitul: o atingere acoperă puțin, șase dungi verticale aproape toată fațada', () => {
  const f = new Set();
  assert.ok(vopseste(f, 0.5, 0.5, { l: 0.09, h: 0.12 }) < 0.1);
  let cat = 0;
  for (let i = 0; i < 6; i++) cat = vopseste(f, (i + 0.5) / 6, 0.5, { l: 0.09, h: 1 });
  assert.equal(cat, 1);
});

test('mobila: fiecare piesă are altă cameră, iar camerele sunt în casă', () => {
  assert.equal(new Set(MUTAT.map((m) => m.unde)).size, MUTAT.length);
  for (const { x, z, jos } of Object.values(CAMERE)) assert.ok(Math.abs(x) < CASA.l / 2 && Math.abs(z) < CASA.a / 2 && (jos === CASA.podea || jos === ETAJ));
});
