import test from 'node:test';
import assert from 'node:assert/strict';
import { RUNDE, VECHI, TOATE, LOCURI, NOI_DE_LA, merg, posibile, stricate, pieseLa, loculLui, locLa, unghiLama, alaltCapat, strans, conturCurea } from '../js/defecte.js';

test('primele opt runde sunt cele vechi, cu cele patru piese de atunci', () => {
  assert.equal(RUNDE.length, 16);
  assert.deepEqual(RUNDE.slice(0, 8), [['roata'], ['apa'], ['bec'], ['baterie'], ['roata', 'bec'], ['apa', 'baterie'], ['roata', 'apa'], ['roata', 'apa', 'bec', 'baterie']]);
  for (let i = 0; i < 8; i++) assert.deepEqual(pieseLa(i), ['roata', 'apa', 'bec', 'baterie']);
  assert.equal(pieseLa(NOI_DE_LA).length, 8);
});

test('defectele noi vin pe rând, câte unul', () => {
  assert.deepEqual(RUNDE.slice(8, 12).flat().sort(), TOATE.filter((d) => !VECHI.includes(d)).sort());
});

test('cu bateria goală, cureaua nu scârțâie și toba nu face zgomot', () => {
  assert.equal(merg(['baterie', 'curea']), false);
  assert.equal(merg(['toba', 'bec', 'baterie']), false);
  assert.equal(merg(['curea', 'toba']), true);
  // 8 luate câte 3 = 56; cu bateria și (curea sau toba): C(7,2) − C(5,2) = 21 − 10 = 11.
  assert.equal(posibile({ cate: 3 }).length, 45);
});

test('la căutat: un singur defect într-un loc, niciodată pana, farul sau bateria', () => {
  assert.deepEqual(posibile({ cauta: 1 }).flat().sort(), ['apa', 'curea', 'stergator', 'toba', 'ulei']);
  // Perechi din 5 = 10; fără apa cu cureaua, sub aceeași capotă = 9.
  assert.equal(posibile({ cauta: 2 }).length, 9);
  for (const r of [{ cauta: 2 }, { revizie: 3 }]) for (const c of posibile(r)) assert.equal(new Set(c.map((d) => loculLui(d).id)).size, c.length);
});

test('la revizie rămân și locuri bune: jumătate din ele', () => {
  // Trei din ștergător, ulei, toba, bec = 4; plus două din ele și unul de sub capotă: 6 × 2. Bateria nu intră.
  assert.equal(posibile({ revizie: 3 }).length, 4 + 12);
  assert.ok(!posibile({ revizie: 3 }).flat().includes('baterie'));
  assert.equal(LOCURI.length, 6);
});

test('alegerea folosește toată lista', () => {
  const p = posibile({ cate: 3 });
  assert.deepEqual(stricate({ cate: 3 }, () => 0), p[0]);
  assert.deepEqual(stricate({ cate: 3 }, () => 0.9999), p.at(-1));
  assert.deepEqual(stricate(['ulei']), ['ulei']);
});

test('orice defect are un loc, iar locurile sunt la cel puțin 128 px unul de altul', () => {
  assert.deepEqual(LOCURI.flatMap((l) => l.parti).sort(), [...TOATE].sort());
  LOCURI.forEach((a, i) => LOCURI.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 128, `${a.id} ${b.id}`)));
  assert.equal(locLa({ x: 660, y: 450 }).id, 'roata');
  assert.equal(locLa({ x: 566, y: 660 }), null);
});

test('ștergătorul se oprește la capete, iar o trecere înseamnă capătul celălalt', () => {
  assert.equal(unghiLama(90), 58);
  assert.equal(unghiLama(-90), -58);
  assert.equal(alaltCapat(55, -1), true);
  assert.equal(alaltCapat(55, 1), false);
  assert.equal(alaltCapat(0, -1), false);
});

test('cheia strânge doar în jos', () => {
  assert.equal(strans(-20, 10), 30);
  assert.equal(strans(10, -20), 0);
});

test('cureaua cuprinde toate roțile, fără să intre în ele', () => {
  const roti = [{ x: 0, y: 0, r: 10 }, { x: 100, y: 0, r: 20 }, { x: 50, y: 0, r: 5 }];
  const c = conturCurea(roti), xs = c.map(([x]) => x), ys = c.map(([, y]) => y);
  assert.ok(Math.abs(Math.min(...xs) + 10) < 0.1 && Math.abs(Math.max(...xs) - 120) < 0.1);
  assert.ok(Math.abs(Math.min(...ys) + 20) < 0.1 && Math.abs(Math.max(...ys) - 20) < 0.1);
  // Roata mică din mijloc nu atinge cureaua: rămâne înăuntru.
  for (const [x, y] of c) assert.ok(Math.hypot(x - 50, y) > 5);
});
