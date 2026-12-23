import test from 'node:test';
import assert from 'node:assert/strict';
import { HARTI, stare, cale, celule, deTrecut, inCopaci, loculVacii, treceri, scurteaza, segmente, lungime, punct, aproapeDe, peAxe } from '../js/trasee.js';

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

test('fiecare hartă se poate termina și cere cel puțin o curbă', () => {
  assert.equal(HARTI.length, 14);
  const lungimi = HARTI.map((h) => cale(h, []).length);
  // Primele trei rămân scurte; de la a patra, cu ocoliș, dar cel mult 11 bucăți.
  assert.ok(lungimi.slice(0, 3).every((n) => n <= 8) && lungimi.slice(3, 8).every((n) => n >= 8 && n <= 11), lungimi.join());
  // Hărțile mari: între 10 și 16 bucăți.
  assert.ok(lungimi.slice(8).every((n) => n >= 10 && n <= 16), lungimi.join());
  for (const h of HARTI) {
    const drum = cale(h, []);
    assert.equal(stare(h, drum).fel, 'gata');
    assert.ok(drum.some((b) => b !== 'drept'));
  }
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
  const h = HARTI[7], drum = ['drept', 'drept', 'drept', 'drept', 'dreapta', 'drept', 'dreapta', 'drept', 'drept'];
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
