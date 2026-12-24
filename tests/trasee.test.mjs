import test from 'node:test';
import assert from 'node:assert/strict';
import { HARTI, stare, cale, celule, deTrecut, inCopaci, loculVacii, treceri, scurteaza, segmente, lungime, punct, aproapeDe, peAxe, incadrare, spreMargine } from '../js/trasee.js';

const L = 140;
const HARTA = { col: 4, lin: 2, start: { c: 0, l: 0, dir: 0 }, final: { c: 3, l: 1 }, balta: [[3, 0]], copaci: [], sina: null };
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

test('drumul se închide în baltă, la margine și în el însuși', () => {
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
  assert.equal(HARTI.length, 20);
  const lungimi = HARTI.map((h) => cale(h, []).length);
  assert.ok(lungimi.every((n, i) => !i || n >= lungimi[i - 1]), lungimi.join());
  assert.ok(lungimi[0] <= 7 && lungimi[6] >= 15 && lungimi[13] >= 25 && lungimi[13] <= 30 && lungimi[19] >= 40, lungimi.join());
  assert.ok(HARTI.every((h, i) => !i || h.lin >= HARTI[i - 1].lin));
  assert.deepEqual([HARTI[0], HARTI[13], HARTI[19]].map((h) => [h.col, h.lin]), [[6, 3], [13, 6], [20, 10]]);
  for (const h of HARTI) {
    const drum = cale(h, []);
    assert.equal(stare(h, drum).fel, 'gata');
    assert.ok(drum.some((b) => b !== 'drept'));
  }
});

test('de la a treia, fiecare hartă are cel puțin două drumuri bune', () => {
  for (const h of HARTI.slice(2)) {
    const altul = celule(h, cale(h, [])).slice(1).some(({ c, l }) => c !== deTrecut(h) && !(h.pisica?.c === c && h.pisica?.l === l) && cale({ ...h, balta: [...h.balta, [c, l]] }, []));
    assert.ok(altul, `${HARTI.indexOf(h) + 1}`);
  }
});

test('calea găsită e cea mai scurtă: la fel ca încercând toate drumurile', () => {
  const toate = (h, b) => {
    const { fel } = stare(h, b);
    if (fel === 'gata') return b.length;
    return fel === 'liber' ? Math.min(...['stanga', 'drept', 'dreapta'].map((x) => toate(h, [...b, x]))) : Infinity;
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
    const h = { col: 5, lin: 4, start: { c: 0, l: 1, dir: 0 }, final: { c: f[0], l: f[1] }, balta: balta.filter(([c]) => c !== trecere), copaci: [], sina: null, rau: trecere, ...(i % 2 && { pisica: { c: p[0], l: p[1] } }) };
    const inceput = i % 5 ? [] : ['drept'], scurt = toate(h, inceput), gasit = cale(h, inceput);
    assert.equal(gasit ? inceput.length + gasit.length : Infinity, scurt, JSON.stringify(h));
    if (gasit) { bune++; assert.equal(stare(h, [...inceput, ...gasit]).fel, 'gata'); }
  }
  assert.ok(bune > 100, `${bune}`);
});

test('peste calea ferată se trece doar drept', () => {
  const h = { ...HARTA, balta: [], sina: 2 };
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
    const pline = [...h.balta, ...h.copaci, ...(h.pisica ? [[h.pisica.c, h.pisica.l]] : [])].map(String), t = performance.now();
    cale(h, []);
    assert.ok(performance.now() - t < 50);
    assert.equal(new Set([...pline, `${h.start.c},${h.start.l}`, `${h.final.c},${h.final.l}`]).size, pline.length + 2);
    assert.ok([...h.balta, ...h.copaci].every(([c, l]) => c < h.col && l < h.lin && c !== deTrecut(h)));
  }
});

test('vaca stă pe la jumătatea drumului, dar nu pe calea ferată', () => {
  for (const h of HARTI.filter((q) => q.vaca)) {
    const drum = cale(h, []), i = loculVacii(h, drum);
    assert.notEqual(celule(h, drum)[i].c, h.sina);
    assert.ok(Math.abs(i - drum.length / 2) <= 1.5);
  }
  // Drum drept de 4 bucăți, cu șina exact la jumătate (coloana 3): vaca trece pe a patra.
  assert.equal(loculVacii({ ...HARTA, col: 6, sina: 3 }, ['drept', 'drept', 'drept', 'drept']), 3);
});

test('blocajul în copaci se deosebește de margine', () => {
  const h = { ...HARTA, balta: [], copaci: [[3, 0]] };
  assert.equal(inCopaci(h, ['drept', 'drept']), true);
  assert.equal(inCopaci(h, ['stanga']), false);
});

test('râul se trece doar drept, ca pe un pod', () => {
  const h = { ...HARTA, balta: [], rau: 2 };
  assert.equal(stare(h, ['drept', 'drept']).fel, 'liber');
  assert.equal(stare(h, ['drept', 'dreapta']).fel, 'blocat');
  assert.equal(deTrecut(h), 2);
  assert.equal(deTrecut({ ...HARTA, sina: 0, rau: 2 }), 0);
  assert.equal(deTrecut(HARTA), null);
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
  const h = { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 0, dir: 0 }, final: { c: 0, l: 2 }, balta: [[1, 1]], copaci: [[0, 1], [4, 1], [2, 1]], sina: 3 }, drum = ['drept', 'drept', 'drept', 'drept', 'dreapta', 'drept', 'dreapta', 'drept', 'drept'];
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

test('camera ține punctul în mijloc, dar nu iese din hartă', () => {
  // Hartă de 2000 × 1000, mărită de 0,5, într-o fereastră de 400 × 300 care începe la (100, 50).
  const harta = { x: 0, y: 0, w: 2000, h: 1000 }, geam = { x: 100, y: 50, w: 400, h: 300 };
  assert.deepEqual(incadrare({ x: 1000, y: 500 }, 0.5, harta, geam), { k: 0.5, x: -200, y: -50 }); // mijlocul: 300 − 500, 200 − 250
  assert.deepEqual(incadrare({ x: 0, y: 0 }, 0.5, harta, geam), { k: 0.5, x: 100, y: 50 }); // colțul de sus
  assert.deepEqual(incadrare({ x: 2000, y: 1000 }, 0.5, harta, geam), { k: 0.5, x: -500, y: -150 }); // 500 − 1000, 350 − 500
});

test('semnul spre casă stă la marginea ecranului, doar cât casa nu se vede', () => {
  const geam = { x: 100, y: 100, w: 800, h: 400 };
  assert.equal(spreMargine({ x: 500, y: 300 }, geam), null);
  assert.deepEqual(spreMargine({ x: 1700, y: 300 }, geam), { x: 900, y: 300, unghi: 0 });
  assert.deepEqual(spreMargine({ x: 500, y: 900 }, geam), { x: 500, y: 500, unghi: 90 });
  // Semnul stă mai înăuntru, dar o casă care se vede lângă margine nu are nevoie de el.
  const margine = { x: 150, y: 150, w: 700, h: 300 };
  assert.equal(spreMargine({ x: 880, y: 300 }, geam, margine), null);
  assert.deepEqual(spreMargine({ x: 1700, y: 300 }, geam, margine), { x: 850, y: 300, unghi: 0 });
});
