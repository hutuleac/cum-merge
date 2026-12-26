import test from 'node:test';
import assert from 'node:assert/strict';
import { HARTI, stare, cale, celule, inCopaci, loculObstacolelor, treceri, treceriPe, scurteaza, caleCuLivrare, segmente, lungime, laMijloc, punct, aproapeDe, peAxe } from '../js/trasee.js';

const L = 140;
const HARTA = { col: 4, lin: 2, start: { c: 0, l: 0, dir: 0 }, final: { c: 3, l: 1 }, balta: [[3, 0]], copaci: [] };
const egal = (p, x, y, unghi) => {
  assert.ok(Math.hypot(p.x - x, p.y - y) < 1e-6, `${p.x},${p.y} ≠ ${x},${y}`);
  if (unghi !== undefined) assert.ok(Math.abs(p.unghi - unghi) < 1e-6, `${p.unghi} ≠ ${unghi}`);
};

test('capătul liber și direcția urmează bucățile puse', () => {
  assert.deepEqual(stare(HARTA, []), { fel: 'liber', c: 1, l: 0, dir: 0 });
  assert.deepEqual(stare(HARTA, ['drept']), { fel: 'liber', c: 2, l: 0, dir: 0 });
  assert.deepEqual(stare(HARTA, ['drept', 'dreapta']), { fel: 'liber', c: 2, l: 1, dir: 1 });
  assert.deepEqual(stare(HARTA, ['drept', 'dreapta', 'stanga']), { fel: 'gata', c: 3, l: 1, dir: 0 });
});

test('drumul se închide în baltă, la margine și în garaj', () => {
  assert.equal(stare(HARTA, ['drept', 'drept']).fel, 'balta');
  assert.equal(stare(HARTA, ['stanga']).fel, 'blocat');
  assert.equal(stare(HARTA, ['dreapta', 'dreapta', 'dreapta']).fel, 'blocat'); // înapoi în garaj
});

test('după o fundătură rămân doar bucățile din care se mai poate ajunge', () => {
  assert.deepEqual(scurteaza(HARTA, ['drept', 'drept']), ['drept']);
  assert.deepEqual(scurteaza(HARTA, ['dreapta', 'dreapta']), ['dreapta']);
  assert.deepEqual(scurteaza(HARTA, ['drept', 'dreapta']), ['drept', 'dreapta']);
});

test('hărțile cresc cu fiecare rundă: mai multe căsuțe, mai mici, și drumuri mai lungi', () => {
  // Întâi 21 de hărți cu drum și șine, apoi 3 cu vaporul, care cresc din nou de la un drum mai scurt. La final, 8 la fel de grele, amestecate.
  assert.equal(HARTI.length, 32);
  assert.ok(HARTI.slice(0, 24).every((h, i) => (h.fel === 'apa') === i >= 21));
  assert.deepEqual(HARTI.slice(24).map((h) => h.fel), ['strada', 'sina', 'apa', 'strada', 'sina', 'apa', 'strada', 'apa']);
  const lungimi = HARTI.map((h) => cale(h, []).length), creste = (l) => l.every((n, i) => !i || n >= l[i - 1]);
  assert.ok(creste(lungimi.slice(0, 21)) && creste(lungimi.slice(21, 24)) && lungimi.slice(24).every((n) => n >= 26), lungimi.join());
  assert.ok(lungimi[0] <= 7 && lungimi[6] >= 12 && lungimi[13] >= 20 && lungimi[19] >= 30 && lungimi[19] <= 35 && Math.max(...lungimi) <= 40, lungimi.join());
  assert.ok(creste(HARTI.slice(0, 21).map((h) => h.lin)) && creste(HARTI.slice(21, 24).map((h) => h.lin)) && creste(HARTI.slice(24).map((h) => h.lin)));
  assert.deepEqual([HARTI[0], HARTI[13], HARTI[19], HARTI[20], HARTI[23]].map((h) => [h.col, h.lin]), [[6, 3], [14, 8], [16, 9], [18, 10], [20, 11]]);
  // Fără cameră: harta întreagă stă pe ecran, cu căsuțe de cel puțin 54 de pixeli. Degetul nu le atinge pe ele, ci piesele din bară.
  assert.ok(HARTI.every((h) => 1133 / (h.col + 0.6) >= 54 && 652 / h.lin >= 54));
  for (const h of HARTI) {
    const drum = cale(h, []);
    assert.equal(stare(h, drum).fel, 'gata');
    assert.ok(drum.some((b) => b !== 'drept'));
  }
});

test('de la a treia, fiecare hartă are cel puțin două drumuri bune', () => {
  for (const h of HARTI.slice(2)) {
    const altul = treceriPe(h, cale(h, [])).slice(1).some(({ c, l, peste }) => !peste && !(h.pisica?.c === c && h.pisica?.l === l) && cale({ ...h, balta: [...h.balta, [c, l]] }, []));
    assert.ok(altul, `${HARTI.indexOf(h) + 1}`);
  }
});

test('calea găsită e cea mai scurtă dintre drumurile care nu trec peste ele însele', () => {
  // Bucățile deja puse (`gata`) se pot trece cu un pod; cele noi nu.
  const toate = (h, b, gata = b.length) => {
    const { fel } = stare(h, b);
    if (new Set(celule(h, b).slice(gata).map((p) => `${p.c},${p.l}`)).size < b.length - gata) return Infinity;
    if (fel === 'gata') return b.length;
    return fel === 'liber' ? Math.min(...['stanga', 'drept', 'dreapta'].map((x) => toate(h, [...b, x], gata))) : Infinity;
  };
  // Hărți mici, la întâmplare, dar mereu aceleași.
  let s = 7;
  const zar = (n) => { s = (s * 48271) % 2147483647; return s % n; };
  let bune = 0;
  for (let i = 0; i < 400; i++) {
    const locuri = [];
    while (locuri.length < 6) { const q = [zar(5), zar(4)]; if (!locuri.some((r) => String(r) === String(q)) && String(q) !== '0,1') locuri.push(q); }
    const [f, p, ...balta] = locuri, trecere = i % 3 ? null : 2;
    if (String(f) === '1,1' || (trecere !== null && (f[0] === 2 || p[0] === 2))) continue;
    const h = { col: 5, lin: 4, start: { c: 0, l: 1, dir: 0 }, final: { c: f[0], l: f[1] }, balta: balta.filter(([c]) => c !== trecere), copaci: [], benzi: trecere === null ? [] : [{ fel: 'rau', c: trecere }], ...(i % 2 && { pisica: { c: p[0], l: p[1] } }) };
    const inceput = i % 5 ? [] : ['drept'], scurt = toate(h, inceput), gasit = cale(h, inceput);
    // Fără un drum care nu trece peste el însuși, rămâne cel care se întoarce pe el, la pisică.
    if (scurt === Infinity && gasit) { const pe = celule(h, [...inceput, ...gasit]).map((p) => `${p.c},${p.l}`); assert.ok(h.pisica && new Set(pe).size < pe.length, JSON.stringify(h)); }
    else assert.equal(gasit ? inceput.length + gasit.length : Infinity, scurt, JSON.stringify(h));
    if (gasit) { bune++; assert.equal(stare(h, [...inceput, ...gasit]).fel, 'gata'); }
  }
  assert.ok(bune > 100, `${bune}`);
});

test('peste calea ferată se trece doar drept', () => {
  const h = { ...HARTA, balta: [], benzi: [{ fel: 'sina', c: 2 }] };
  assert.equal(stare(h, ['drept', 'dreapta']).fel, 'blocat');
  assert.ok(cale(h, []).length);
});

test('vehiculul merge pe mijlocul drumului, iar curba e un sfert de cerc', () => {
  const s = segmente(HARTA, ['drept', 'dreapta', 'stanga'], L);
  // 70 din garaj, 140 drept, două sferturi de cerc cu raza 70, 70 până la mijlocul casei.
  assert.ok(Math.abs(lungime(s) - (280 + 70 * Math.PI)) < 1e-6);
  egal(punct(s, 0), 70, 70, 0);
  egal(punct(s, 210), 280, 70, 0);
  egal(punct(s, 210 + 35 * Math.PI), 350, 140, 90);
  egal(punct(s, 210 + 70 * Math.PI), 420, 210, 0);
  egal(punct(s, lungime(s)), 490, 210, 0);
  egal(punct(s, -50), 20, 70, 0); // vagoanele stau în spatele garajului
});

test('degetul trage vehiculul la cel mai apropiat loc de pe drum, fără salturi', () => {
  const s = segmente(HARTA, ['drept', 'dreapta', 'stanga'], L);
  assert.ok(Math.abs(aproapeDe(s, { x: 170, y: 120 }, 80) - 100) <= 3);
  assert.ok(aproapeDe(s, { x: 490, y: 210 }, 0) <= 160);
});

test('hărțile mari se rezolvă repede și nu pun nimic pe garaj, pe final sau pe șine', () => {
  for (const h of HARTI) {
    const pline = [...h.balta, ...h.copaci, ...[...(h.culege ?? []), ...(h.casute ?? [])].map(([c, l]) => [c, l]), ...(h.pisica ? [[h.pisica.c, h.pisica.l]] : [])].map(String), t = performance.now();
    cale(h, []);
    assert.ok(performance.now() - t < 50);
    assert.equal(new Set([...pline, `${h.start.c},${h.start.l}`, `${h.final.c},${h.final.l}`]).size, pline.length + 2);
    assert.ok([...h.balta, ...h.copaci, ...(h.culege ?? []), ...(h.casute ?? []), [h.final.c, h.final.l]].every(([c, l]) => c < h.col && l < h.lin && !(h.benzi ?? []).some((b) => b.c === c || b.l === l)));
  }
});

test('obstacolele stau pe drum, răsfirate, nu pe poduri, pe șine sau la capete', () => {
  let n = 0;
  const rnd = () => (n = (n + 0.37) % 1);
  for (const h of HARTI.filter((q) => q.obstacole)) {
    const drum = cale(h, []), pe = treceriPe(h, drum), alese = new Set();
    for (let k = 0; k < 30; k++) {
      const unde = loculObstacolelor(h, drum, h.obstacole, rnd);
      assert.ok(unde.length >= 1 && unde.length <= h.obstacole);
      unde.forEach((i, j) => {
        alese.add(i);
        assert.ok(i > 1 && i < drum.length - 1 && !pe[i].peste && !pe[i - 1].peste);
        assert.ok(!j || i - unde[j - 1] > 2);
      });
    }
    assert.ok(alese.size > 1, 'de fiecare dată în alt loc');
  }
  // Drum drept de 6 bucăți, cu șina pe a treia (coloana 3): rămân doar a cincea; a doua e la capăt, a patra e imediat după șine.
  const h = { ...HARTA, col: 9, balta: [], final: { c: 7, l: 0 }, benzi: [{ fel: 'sina', c: 3 }] };
  assert.deepEqual(loculObstacolelor(h, Array(6).fill('drept'), 3, () => 0), [4]);
});

test('orice lucru de cules se poate lua, cu un drum care ajunge și acasă', () => {
  for (const h of HARTI) for (const [c, l] of h.culege ?? []) {
    const drum = cale({ ...h, pisica: { c, l } }, []);
    assert.ok(drum, `${HARTI.indexOf(h) + 1}: ${c},${l}`);
    assert.ok(celule(h, drum).some((p) => p.c === c && p.l === l));
  }
});

test('drumul trece peste el însuși cu un pod sau se leagă de el, cel mult de două ori prin aceeași căsuță', () => {
  // Bucla: drept prin (2, 2), apoi trei curbe la stânga aduc drumul înapoi, de sus, peste (2, 2).
  const h = { col: 7, lin: 5, start: { c: 0, l: 2, dir: 0 }, final: { c: 5, l: 4 }, balta: [], copaci: [] };
  const bucla = ['drept', 'drept', 'stanga', 'stanga', 'stanga'];
  assert.deepEqual(stare(h, bucla), { fel: 'liber', c: 2, l: 2, dir: 1, peste: 'drum' });
  // O curbă se leagă de drumul vechi: aici, spre (3, 2), pe unde a mai trecut.
  assert.deepEqual(stare(h, [...bucla, 'stanga']), { fel: 'liber', c: 3, l: 2, dir: 0, peste: 'iar' });
  assert.equal(treceriPe(h, [...bucla, 'stanga'])[5].peste, 'iar');
  // A treia oară prin (2, 2) nu se mai poate.
  assert.equal(stare(h, [...bucla, 'stanga', 'stanga', 'stanga', 'stanga']).fel, 'blocat');
  assert.equal(stare(h, [...bucla, 'drept']).fel, 'liber');
  assert.equal(treceriPe(h, [...bucla, 'drept'])[5].peste, 'drum');
  const rest = cale(h, bucla);
  assert.equal(stare(h, [...bucla, ...rest]).fel, 'gata');
  // Și de o curbă se poate lega: drumul se întoarce în (2, 2), unde a cotit.
  assert.deepEqual(stare(h, ['drept', 'dreapta', 'stanga', 'stanga', 'stanga']), { fel: 'liber', c: 2, l: 2, dir: 2, peste: 'iar' });
});

test('drumul se întoarce pe el însuși, în sens invers, și peste același pod', () => {
  // Râul e pe coloana 2. Dincolo de el, o buclă aduce drumul înapoi la (3, 1), apoi peste pod, până la (1, 1), de unde coboară spre final.
  const h = { fel: 'strada', col: 6, lin: 4, start: { c: 0, l: 1, dir: 0 }, final: { c: 1, l: 3 }, balta: [], copaci: [], benzi: [{ fel: 'rau', c: 2 }], pisica: { c: 5, l: 1 } };
  const drum = ['drept', 'drept', 'stanga', 'dreapta', 'dreapta', 'dreapta', 'drept', 'drept', 'stanga', 'drept'];
  const pe = treceriPe(h, drum);
  assert.deepEqual(pe.map((p) => p.peste).filter(Boolean), ['rau', 'iar', 'rau', 'iar']);
  assert.equal(stare({ ...h, pisica: { c: 4, l: 0 } }, drum).fel, 'gata');
  // O curbă pe pod tot nu se poate, nici a doua oară.
  assert.equal(stare(h, [...drum.slice(0, 7), 'stanga']).fel, 'blocat');
});

test('capătul drumului nu dă înapoi, iar la o pisică dintr-un loc cu o singură intrare se intră și se iese pe același drum', () => {
  // Rândul de sus e coridorul; pisica e în pătratul din dreapta lui, cu o singură intrare.
  const h = { fel: 'strada', col: 6, lin: 4, start: { c: 0, l: 1, dir: 0 }, final: { c: 1, l: 3 }, balta: [[2, 0], [3, 0], [2, 2], [3, 2], [4, 3], [5, 3]], copaci: [], benzi: [], pisica: { c: 5, l: 1 } };
  const drum = cale(h, []);
  assert.equal(stare(h, drum).fel, 'gata');
  const pe = celule(h, drum).map((p) => `${p.c},${p.l}`);
  assert.ok(['1,1', '2,1', '3,1'].every((q) => pe.filter((p) => p === q).length === 2), pe.join(' '));
  // De oriunde de pe el, „?” știe să continue, până la capăt.
  let puse = [];
  for (let n = 0; n < 40 && stare(h, puse).fel !== 'gata'; n++) puse = [...puse, cale(h, puse)[0]];
  assert.equal(stare(h, puse).fel, 'gata');
});

test('un râu pe un rând se trece doar de sus în jos sau invers, iar unde se întâlnesc două nu se trece', () => {
  const h = { col: 5, lin: 4, start: { c: 0, l: 0, dir: 0 }, final: { c: 4, l: 3 }, balta: [], copaci: [], benzi: [{ fel: 'rau', l: 1 }, { fel: 'sina', c: 2 }] };
  assert.deepEqual(stare(h, ['dreapta']), { fel: 'liber', c: 1, l: 1, dir: 1, peste: 'rau' });
  assert.equal(stare(h, ['dreapta', 'stanga']).fel, 'blocat');
  assert.equal(stare(h, ['drept']).peste, 'sina');
  const drum = cale(h, []);
  assert.deepEqual(treceriPe(h, drum).map((p) => p.peste).filter(Boolean).sort(), ['rau', 'sina']);
  assert.ok(celule(h, drum).every((p) => p.c !== 2 || p.l !== 1));
});

test('mijlocul unei bucăți, măsurat pe drum', () => {
  // 70 din garaj, 140 drept, apoi jumătate de curbă: un sfert de cerc cu raza 70.
  assert.ok(Math.abs(laMijloc(segmente(HARTA, ['drept', 'dreapta'], L), 1) - (210 + 17.5 * Math.PI)) < 1e-6);
});

test('blocajul în copaci se deosebește de margine', () => {
  const h = { ...HARTA, balta: [], copaci: [[3, 0]] };
  assert.equal(inCopaci(h, ['drept', 'drept']), true);
  assert.equal(inCopaci(h, ['stanga']), false);
});

test('râul se trece doar drept, ca pe un pod', () => {
  const h = { ...HARTA, balta: [], benzi: [{ fel: 'rau', c: 2 }] };
  assert.equal(stare(h, ['drept', 'drept']).fel, 'liber');
  assert.equal(stare(h, ['drept', 'dreapta']).fel, 'blocat');
});

test('fără pisică drumul nu e gata, iar soluția trece pe la ea', () => {
  // Pisica stă în colțul (1, 1): drumul scurt, pe sus, o ocolește.
  const h = { ...HARTA, pisica: { c: 1, l: 1 } };
  assert.equal(stare(HARTA, ['drept', 'dreapta', 'stanga']).fel, 'gata');
  assert.equal(stare(h, ['drept', 'dreapta', 'stanga']).fel, 'ocolit');
  assert.equal(stare(h, ['dreapta', 'stanga', 'drept']).fel, 'gata');
  assert.deepEqual(cale(h, []), ['dreapta', 'stanga', 'drept']);
});

test('drumul oprește la fiecare trecere peste calea ferată, nu doar la prima', () => {
  const h = { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 0, dir: 0 }, final: { c: 0, l: 2 }, balta: [[1, 1]], copaci: [[0, 1], [4, 1], [2, 1]], benzi: [{ fel: 'sina', c: 3 }] }, drum = ['drept', 'drept', 'drept', 'drept', 'dreapta', 'drept', 'dreapta', 'drept', 'drept'];
  // Pe rândul de sus: jumătate de garaj și două căsuțe. Pe cel de jos: încă două drepte, o curbă, una dreaptă, o curbă, una dreaptă.
  const prima = 2.5 * L, aDoua = 6.5 * L + (Math.PI * L) / 2;
  const d = treceri(h, drum, L);
  assert.equal(d.length, 2);
  assert.ok(Math.abs(d[0] - prima) < 1e-6 && Math.abs(d[1] - aDoua) < 1e-6, d.join());
  assert.equal(treceri(h, drum.slice(0, 5), L).length, 1);
  assert.deepEqual(treceri(HARTI[0], ['drept'], L), []);
});

test('în curbă, ambele osii stau pe drum', () => {
  // Un colț cu raza 70: osiile la 70 de grade-lungime una de alta, pe același cerc.
  const seg = [{ x: 0, y: 0, dir: 0, intoarce: 1, raza: 70, lung: 35 * Math.PI }];
  const p = peAxe(seg, 60, 30), a = punct(seg, 30), b = punct(seg, 90);
  assert.ok(Math.abs(p.x - (a.x + b.x) / 2) < 1e-9 && Math.abs(p.y - (a.y + b.y) / 2) < 1e-9);
  assert.ok(Math.abs(p.unghi - (60 / 70) * (180 / Math.PI)) < 1e-6);   // coarda e paralelă cu tangenta de la mijloc
  assert.ok(Math.abs(p.virare - (30 / 70) * (180 / Math.PI)) < 1e-6); // roțile din față privesc de-a lungul drumului
});
test('vehiculul nu se întoarce brusc nicăieri pe hartă', () => {
  for (const harta of HARTI) {
    const seg = segmente(harta, cale(harta, []), 140);
    let u = peAxe(seg, 0, 34).unghi;
    for (let d = 1; d < lungime(seg); d++) {
      const v = peAxe(seg, d, 34).unghi, dif = ((v - u + 540) % 360) - 180;
      assert.ok(Math.abs(dif) < 1.2, `${d}: ${dif}`); // la un pixel, cel mult 1/70 radiani, plus coarda
      u = v;
    }
  }
});

test('muntele se trece doar drept, printr-un tunel, iar podul mobil se deosebește de cel obișnuit', () => {
  const h = { ...HARTA, balta: [], benzi: [{ fel: 'munte', c: 2 }] };
  assert.equal(stare(h, ['drept']).peste, 'munte');
  assert.equal(stare(h, ['drept', 'dreapta']).fel, 'blocat');
  assert.equal(stare(h, ['drept', 'drept']).fel, 'liber');
  const r = { ...HARTA, balta: [], benzi: [{ fel: 'rau', c: 2, vapor: true }] };
  assert.equal(stare(r, ['drept']).peste, 'vapor');
  // Podul începe după jumătate de garaj și o căsuță.
  assert.deepEqual(treceri(r, ['drept', 'drept'], L, 'vapor'), [1.5 * L]);
  assert.deepEqual(treceri(r, ['drept', 'drept'], L), []);
});

test('munții și râurile cu vapor nu se întâlnesc cu nimic, iar drumul scurt trece pe la ele', () => {
  for (const [i, h] of HARTI.entries()) for (const b of h.benzi.filter((q) => q.vapor || q.fel === 'munte')) {
    assert.ok(h.benzi.every((q) => (q.c === undefined) === (b.c === undefined)), `${i + 1}`);
    if (b.vapor) assert.equal(h.fel, 'strada'); // coada trenului ar putea fi încă pe un pod
    // Lângă un tunel nu e nimic la care vehiculul să oprească: ar sta ascuns sub munte.
    else assert.ok([...h.benzi.filter((q) => q !== b).map((q) => q.c), h.final.c, h.start.c].every((c) => Math.abs(c - b.c) > 1), `${i + 1}`);
    assert.ok(treceriPe(h, cale(h, [])).some((p) => p.peste === (b.vapor ? 'vapor' : 'munte')), `${i + 1}`);
  }
  assert.ok(HARTI.filter((h) => h.benzi.some((b) => b.fel === 'munte')).length >= 5);
});

test('la pisică se intră și se iese pe același drum, iar vaporul trece pe sub fiecare șosea', () => {
  assert.deepEqual(HARTI.flatMap((h, i) => (h.pisica ? [i + 1] : [])), [11, 14, 17, 20, 21, 25, 28, 31]);
  for (const [i, h] of HARTI.entries()) if (h.pisica) {
    const pe = celule(h, cale(h, [])).map((p) => `${p.c},${p.l}`);
    assert.ok(pe.length - new Set(pe).size >= 2, `${i + 1}: ${pe.join(' ')}`);
  }
  for (const h of HARTI.filter((q) => q.fel === 'apa')) {
    assert.deepEqual(h.balta, []);
    const sosele = h.benzi.filter((b) => b.fel === 'sosea').length;
    assert.ok(sosele && h.benzi.every((b) => b.c !== undefined && ['sosea', 'munte'].includes(b.fel)));
    assert.ok(treceri(h, cale(h, []), L, 'sosea').length >= sosele);
  }
  // Canalele se încrucișează la același nivel, fără pod.
  const h = { fel: 'apa', col: 7, lin: 5, start: { c: 0, l: 2, dir: 0 }, final: { c: 5, l: 4 }, balta: [], copaci: [] };
  assert.equal(treceriPe(h, ['drept', 'drept', 'stanga', 'stanga', 'stanga', 'drept'])[5].peste, 'iar');
});

test('fiecare căsuță își poate primi lucrul: întâi pe la el, apoi pe la ea, apoi acasă', () => {
  for (const [i, h] of HARTI.entries()) for (const [c, l, fel] of h.casute ?? []) {
    const de = h.culege.find((q) => q[2] === fel);
    assert.ok(de, `${i + 1}: nimeni nu are ${fel}`);
    const drum = caleCuLivrare({ c: de[0], l: de[1] }, { c, l })(h, []);
    assert.equal(stare(h, drum).fel, 'gata');
    const pe = celule(h, drum), unde = (x, y) => pe.findIndex((p) => p.c === x && p.l === y);
    assert.ok(unde(de[0], de[1]) >= 0 && unde(de[0], de[1]) < unde(c, l), `${i + 1}`);
  }
});

test('un drum care a trecut întâi pe la căsuță se scurtează până dinaintea ei', () => {
  const h = { col: 6, lin: 5, start: { c: 0, l: 2, dir: 0 }, final: { c: 5, l: 4 }, balta: [], copaci: [], benzi: [] };
  const drum = ['drept', 'drept', 'drept', 'drept', 'dreapta', 'drept'];
  assert.equal(stare(h, drum).fel, 'gata');
  // Lucrul în (4, 2), căsuța în (3, 2): după prima bucată se mai poate ocoli pe sus; după a doua, drumul intră deja la căsuță.
  assert.deepEqual(scurteaza(h, drum, caleCuLivrare({ c: 4, l: 2 }, { c: 3, l: 2 })), ['drept']);
});
