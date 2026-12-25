import test from 'node:test';
import assert from 'node:assert/strict';
import { VEHICULE, RUNDE_CATE, REMORCI, DUBLE, RIDICABILE, TINE_SCANDURA, peOsie, cateOsii, indoire, locuri, puse, deCompletat, total, celMaiAproape, virare, CATE_GRELE, SCADERI_GRELE, SINGURE, perechea, rezultatul, subPrelata } from '../js/vehicule.js';
import { variante } from '../js/logica.js';

const dupa = Object.fromEntries(VEHICULE.map((v) => [v.id, v]));

test('numărul de roți e cel al vehiculului real', () => {
  const asteptat = {
    masina: 4, 'camion-1-1': 4, autobuz: 4, 'platforma-2': 4,
    'camion-1-2': 6, 'platforma-3': 6,
    'camion-1-3': 8, 'camion-2-2': 8, 'platforma-4': 8, 'platforma-joasa': 10,
    'autobuz-3': 6, 'camion-2-3': 10, 'platforma-6': 12, 'camion-2-4': 12,
  };
  assert.deepEqual(Object.fromEntries(VEHICULE.map((v) => [v.id, locuri(v).length])), asteptat);
});

test('virează doar osiile din față; la camionul 2+2, două odată', () => {
  const vireaza = (id) => dupa[id].osii.filter((o) => o.vireaza).length;
  assert.equal(vireaza('camion-2-2'), 2);
  assert.equal(vireaza('camion-1-3'), 1);
  assert.equal(vireaza('platforma-joasa'), 0);
});

test('locurile sunt destul de depărtate pentru degete (128 px) și încap pe ecran', () => {
  for (const v of VEHICULE) {
    const x = v.osii.map((o) => o.x).sort((a, b) => a - b);
    for (let i = 1; i < x.length; i++) assert.ok(x[i] - x[i - 1] >= 128, v.id);
    assert.ok(v.lung <= 1000 && x[0] - 46 >= -v.lung / 2, v.id);
  }
});

test('în fiecare rundă de numărat vehiculele au toate același număr de roți, din ce în ce mai mare', () => {
  assert.deepEqual(RUNDE_CATE.map((r) => [...new Set(r.map((v) => locuri(v).length))]), [[4], [4], [6], [6], [8], [8], [10], [12]]);
  for (const r of RUNDE_CATE) assert.ok(new Set(r).size === r.length && r.length >= 2);
});

test('roata trasă merge la cel mai apropiat loc liber', () => {
  const l = [{ x: 0, y: -105 }, { x: 135, y: -105, facut: 1 }, { x: 270, y: -105 }];
  assert.equal(celMaiAproape(l, { x: 140, y: -60 }), l[2]); // 135 e ocupat; 270 e la 130, 0 e la 140
  assert.equal(celMaiAproape(l, { x: 20, y: -100 }), l[0]);
});

const peRunda = (runde, f) => runde.map((r) => { const v = [...new Set(r.vehicule.map((w) => JSON.stringify(f(w))))]; assert.equal(v.length, 1); return JSON.parse(v[0]); });

test('remorcile: câte roți are camionul, câte lipsesc și totalul', () => {
  const pe = [[4, 2, 6], [4, 4, 8], [4, 6, 10], [6, 6, 12]];
  assert.deepEqual(peRunda(REMORCI, (v) => [puse(v).length, deCompletat(v).length, total(v)]), [...pe, ...pe]);
  assert.deepEqual(REMORCI.map((r) => !!r.invers), [false, false, false, false, true, true, true, true]);
});

test('roțile duble se pun câte două, iar mai târziu amestecate cu cele simple', () => {
  assert.deepEqual(peRunda(DUBLE, (v) => [puse(v).length, deCompletat(v).map((l) => l.cate).sort().join(''), total(v)]), [
    [2, '22', 6], [0, '2222', 8], [2, '2222', 10], [0, '222222', 12],
    [2, '1122', 8], [0, '112222', 10], [2, '112222', 12], [0, '11112222', 12],
  ]);
});

test('osia ridicată: câte roți se văd, câte rămân pe drum', () => {
  assert.deepEqual(RIDICABILE.slice(0, 8).map((v) => [v.roti.length, v.roti.filter((r) => !r.ridicabila).length]), [[3, 2], [4, 3], [5, 4], [6, 5], [4, 2], [5, 3], [6, 4], [5, 4]]);
});

const NOI = RIDICABILE.slice(8), suse = (v) => v.roti.filter((r) => r.ridicabila).length;
test('rundele 9–16: câte roți sunt și câte se ridică', () => {
  assert.deepEqual(NOI.map((r) => r.vehicule.map((v) => [v.roti.length, suse(v)].join('-'))), [
    ['5-3', '5-3', '5-3'], ['6-3', '6-3', '6-3'],
    ['5-2', '5-2', '5-2'], ['6-2', '6-2', '6-2'],
    ['5-3', '5-3', '5-3'], ['6-3', '6-3', '6-3'],
    ['5-2', '5-3', '5-1'], ['6-3', '6-2', '6-4'],
  ]);
});

test('osia din față și una motoare, din spate, rămân mereu jos, ca marfa să stea între ele', () => {
  for (const v of NOI.flatMap((r) => r.vehicule)) {
    const jos = v.roti.filter((r) => !r.ridicabila).map((r) => r.x);
    assert.equal(Math.max(...jos), 330);
    assert.ok(Math.min(...jos) < -105, jos.join()); // mijlocul platformei
  }
});

test('marfa grea coboară una dintre cele două osii ridicate', () => {
  for (const r of NOI.slice(2, 4)) for (const v of r.vehicule) assert.ok(v.roti[v.revine].ridicabila && v.grea);
});

test('podul: greutatea se împarte la osiile de pe drum, iar scândura ține 10 tone', () => {
  assert.equal(TINE_SCANDURA, 10);
  assert.equal(peOsie(48, 4), 12);
  assert.deepEqual([28, 38, 48, 58, 40].map(cateOsii), [3, 4, 5, 6, 4]);
  // Lipsesc 2, 1, 3, apoi 2, 3, 1: răspunsul nu e mereu același.
  assert.deepEqual(NOI.slice(4, 6).map((r) => r.vehicule.map((v) => cateOsii(v.tone) - (v.roti.length - suse(v)))), [[2, 1, 3], [2, 3, 1]]);
  for (const v of NOI.slice(4, 6).flatMap((r) => r.vehicule)) {
    const n = cateOsii(v.tone);
    assert.ok(indoire(peOsie(v.tone, n)) <= 4);          // ține
    assert.ok(indoire(peOsie(v.tone, n - 1)) >= 10, v.tone); // cu una mai puțin, se vede cum se lasă
  }
});

test('scândura podului se lasă sub roată, dar nu și pe stâlpi sau pe mal', async () => {
  const { lasat } = await import('../js/ridica-pod.js'); // stâlpi la 600, 684, 768…
  assert.equal(lasat(642, [642], 10), 10);                 // la mijloc, sub roată
  for (const x of [600, 684, 700, 1020, 300]) assert.ok(Math.abs(lasat(x, [642], 10)) < 1e-9, String(x));
  assert.ok(lasat(621, [642], 10) > 0 && lasat(621, [642], 10) < 10);
  assert.equal(lasat(642, [300], 10), 0);                  // roata e încă pe drum
});

test('roțile nu se ating între ele și încap pe vehicul', () => {
  const vehicule = [...REMORCI, ...DUBLE].flatMap((r) => r.vehicule);
  for (const v of [...RIDICABILE.flatMap((r) => r.vehicule ?? [r]).map((w) => w.roti), ...vehicule.map((w) => w.osii)]) {
    const x = v.map((r) => r.x).sort((a, b) => a - b);
    for (let i = 1; i < x.length; i++) assert.ok(x[i] - x[i - 1] >= 128, x.join());
  }
  for (const v of vehicule) assert.ok(v.lung <= 1000 && Math.min(...v.osii.map((o) => o.x)) - 46 >= -v.lung / 2, v.id);
});

test('scăderile: vehiculul are exact roțile din socoteală, iar replica spune rezultatul', async () => {
  const { SCADERI } = await import('../js/vehicule.js');
  const replici = JSON.parse((await import('node:fs')).readFileSync(new URL('../audio/replici.json', import.meta.url), 'utf8'));
  assert.deepEqual(SCADERI.map((r) => [r.din, r.scoate, r.invers]), [[4, 1, false], [4, 2, false], [6, 1, false], [6, 2, false], [6, 4, false], [8, 2, false], [8, 4, false], [6, 2, true]]);
  const cuvinte = { 1: 'una', 2: 'două', 3: 'trei', 4: 'patru', 5: 'cinci', 6: 'șase', 8: 'opt' };
  for (const r of SCADERI) {
    assert.ok(r.vehicule.length >= 2);
    for (const v of r.vehicule) assert.equal(locuri(v).length, r.din, v.id);
    assert.equal(replici[r.fac].toLowerCase(), `${cuvinte[r.din]} fără ${cuvinte[r.scoate]} fac ${cuvinte[r.din - r.scoate]}!`);
  }
});

test('la viraj, fiecare roată se întoarce cât îi trebuie, în jurul aceluiași punct', () => {
  // Centrul virajului: în dreptul osiei din spate, la 400 în lateral.
  const c = { x: 0, r: 400 };
  const aprox = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
  aprox(virare({ x: 300, y: 100 }, c), 45);   // 300 / (400 − 100)
  aprox(virare({ x: 0, y: 100 }, c), 0);      // osia din spate rămâne dreaptă
  assert.ok(virare({ x: 300, y: 100 }, c) > virare({ x: 300, y: -100 }, c)); // roata dinăuntru mai mult
  assert.ok(virare({ x: 165, y: 0 }, c) < virare({ x: 300, y: 0 }, c));      // a doua osie mai puțin
});

// ---- „Câte roți?”, rundele 9–16 ----
const nrRoti = (v) => locuri(v).length;
const grele = (fel) => CATE_GRELE.filter((r) => r.fel === fel);

test('câte roți, 9–16: opt runde, câte două de fel, cu mai multe întrebări în fiecare', () => {
  assert.deepEqual(CATE_GRELE.map((r) => r.fel), ['ia', 'ia', 'cine', 'cine', 'doua', 'doua', 'amandoua', 'amandoua']);
  for (const r of CATE_GRELE) assert.ok(r.variante.length >= 3, r.fel);
  for (const [n, lista] of Object.entries(SINGURE)) for (const v of lista) assert.ok(nrRoti(v) === +n && v.osii.some((o) => o.vireaza), v.id);
});

test('iei exact atâtea roți câte locuri are vehiculul: 6, apoi 8', () => {
  assert.deepEqual(grele('ia').map((r) => [...new Set(r.variante.map((c) => nrRoti(c.v)))]), [[6], [8]]);
});

test('cifra dată: trei vehicule, exact unul are atâtea roți, iar fiecare cifră vine la rând', () => {
  for (const [r, cifre] of grele('cine').map((r, i) => [r, [[4, 6, 8], [8, 10, 12]][i]])) {
    for (const c of r.variante) assert.ok(c.vehicule.length === 3 && c.vehicule.filter((v) => nrRoti(v) === c.n).length === 1);
    assert.deepEqual([...new Set(r.variante.map((c) => c.n))], cifre);
  }
});

test('două lăzi: niciuna nu ajunge singură și o singură pereche e bună', () => {
  assert.deepEqual(perechea([2, 3, 4], 6), [[0, 2]]);
  assert.deepEqual(perechea([3, 3, 5], 6), [[0, 1]]);
  assert.deepEqual(perechea([1, 2, 3], 6), []);
  // Pentru 6: 1+5 sau 2+4, cu a treia din celelalte trei cifre, care nu face altă pereche: 1,5 + 2|3|4 și 2,4 + 1|3|5.
  assert.deepEqual([...new Set(grele('doua')[0].variante.map((c) => c.lazi.join('')))].sort(), ['124', '125', '135', '145', '234', '245']);
  grele('doua').forEach((r, i) => {
    assert.equal(r.n, [6, 8][i]);
    for (const c of r.variante) assert.ok(c.lazi.length === 3 && c.lazi.every((l) => l < r.n) && perechea(c.lazi, r.n).length === 1 && nrRoti(c.v) === r.n);
  });
});

test('două vehicule deodată: 4 + 6, apoi 6 + 6, mereu diferite; încap pe rândul lor', () => {
  assert.deepEqual(grele('amandoua').map((r) => [...new Set(r.variante.map((c) => c.vehicule.map(nrRoti).join('+')))]), [['4+6'], ['6+6']]);
  assert.deepEqual(grele('amandoua').map((r) => r.n), [10, 12]);
  for (const r of grele('amandoua')) for (const c of r.variante) assert.notEqual(c.vehicule[0], c.vehicule[1]);
});

// ---- „Câte rămân?”, rundele 9–16 ----
test('scăderile grele: socotelile din plan sunt primele, iar răspunsul e altul la rejucare', () => {
  assert.deepEqual(SCADERI_GRELE.map((r) => r.variante.map((c) => rezultatul(r.fel, c))), [[5, 6, 4], [5, 6, 7], [5, 4, 3], [7, 6, 5], [3, 2, 4], [4, 3, 5], [6, 4, 8], [8, 10, 6]]);
  for (const r of SCADERI_GRELE) for (const c of r.variante) {
    assert.ok(c.vehicule.length >= 2);
    for (const v of c.vehicule) assert.equal(nrRoti(v), c.din, v.id);
    assert.ok(c.scoate + (c.apoi ?? 0) <= 5 && (c.pune ?? 0) < c.scoate);
  }
});

test('orice întrebare cu cifre are trei variante diferite, dintre care una bună', () => {
  const raspunsuri = [...SCADERI_GRELE.flatMap((r) => r.variante.map((c) => [rezultatul(r.fel, c), 1])), [10, 4], [12, 4]];
  for (const [n, min] of raspunsuri) for (const s of [0, 0.35, 0.7, 0.999]) {
    const o = variante(n, () => s, min, Math.max(6, n + 2));
    assert.ok(new Set(o).size === 3 && o.filter((x) => x === n).length === 1 && Math.min(...o) >= 1, `${n}: ${o}`);
  }
});

test('prelata ascunde exact locurile goale; pe celelalte nici nu le atinge, și nici cifra din mijloc', () => {
  for (const r of SCADERI_GRELE.filter((q) => q.fel === 'ascuns')) for (const c of r.variante) for (const v of c.vehicule) {
    const p = subPrelata(v, c.scoate), marginea = (y) => p.sus + (p.jos - p.sus) * Math.min(1, Math.max(0, (y + 70) / 140)); // dreaptă în dreptul roților, oblică între ele
    assert.equal(p.locuri.length, c.scoate, v.id);
    for (const l of locuri(v)) {
      const ascuns = p.locuri.some((q) => q.x === l.x && q.y === l.y);
      for (const y of [l.y - 23, l.y + 23]) assert.ok(ascuns ? l.x + 46 < marginea(y) : l.x - 46 > marginea(y), `${v.id} ${c.scoate} ${l.x},${l.y}`);
    }
    for (const y of [-50, 0, 50]) assert.ok(marginea(y) < -Math.sqrt(2500 - y * y), `${v.id} ${c.scoate}: cifra`);
  }
});
