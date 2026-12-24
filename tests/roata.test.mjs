import test from 'node:test';
import assert from 'node:assert/strict';
import { FORME, RUNDE, tura, unghiLa, salt, peDrum, rulat } from '../js/roata.js';
import { ruleaza } from '../js/logica.js';

const aproape = (a, b, e = 0.05) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);

test('o tură înaintează cât perimetrul', () => {
  aproape(tura(FORME.rotunda), 2 * Math.PI * 62);
  // Pătrat cu latura 66√2, rotunjit cu 12.
  aproape(tura(FORME.patrata), 4 * 66 * Math.SQRT2 + 2 * Math.PI * 12);
  // Axul descentrat: tot un cerc cu raza 56.
  aproape(tura(FORME.descentrata), 2 * Math.PI * 56);
});

test('rotirea aflată din drum e aceeași cu rostogolirea poligonului', () => {
  for (const u of [0.4, 2, 7.3]) aproape(unghiLa(FORME.triunghi, ruleaza(FORME.triunghi, u).drum), u, 0.01);
});

// Perimetre socotite de mână, plus rotunjirea: 2π × 10.
test('formele oarecare: o tură e cât perimetrul, iar axul stă la mijlocul de greutate', () => {
  const rotunjire = 2 * Math.PI * 10;
  aproape(tura(FORME.romb), 4 * Math.hypot(66, 42) + rotunjire);
  aproape(tura(FORME.dreptunghi), 4 * (62 + 34) + rotunjire);
  aproape(tura(FORME.paralelogram), 2 * (96 + Math.hypot(36, 64)) + rotunjire);
  aproape(tura(FORME.trapez), 124 + 64 + 2 * Math.hypot(30, 76) + rotunjire, 0.1);
});
test('paralelogramul se rotește ca pe ecran: la un sfert de tură, colțul din dreapta e jos', () => {
  // rotate(+90) din SVG duce punctul (66, -32) în (32, 66): axul stă la 66 + 10 de drum.
  aproape(FORME.paralelogram.inaltime(Math.PI / 2), 76);
  // La 45°: colțul (66, -32) coboară la 34 / √2, iar (30, 32) la 62 / √2.
  aproape(FORME.paralelogram.inaltime(Math.PI / 4), 62 / Math.SQRT2 + 10);
});

test('fiecare rundă are 3 piese diferite și una bună', () => {
  assert.equal(RUNDE.length, 12);
  for (const r of RUNDE) {
    assert.equal(new Set(r.piese.map((p) => p.id)).size, 3);
    assert.ok(r.piese.some((p) => p.id === r.buna));
  }
});

test('piesa bună merge lin și drept; la rundele cu salt sare vizibil mai tare decât celelalte', () => {
  for (const r of RUNDE) {
    const nota = (p) => {
      const s = FORME[p.spate], f = FORME[p.fata];
      return salt(s) + salt(f) + Math.abs(s.inaltime(0) - f.inaltime(0)) * (s === f ? 0 : 1);
    };
    const buna = nota(r.piese.find((p) => p.id === r.buna)), altele = r.piese.filter((p) => p.id !== r.buna).map(nota);
    if (r.salt) assert.ok(buna > 1.3 * Math.max(...altele));
    else { aproape(buna, 0); assert.ok(Math.min(...altele) > 10); }
  }
});

// Panta 3-4-5: coboară 3 la fiecare 4. Centrul roții stă la o rază de pantă, măsurat perpendicular.
const PANTA = (x) => -0.75 * x;
test('pe pantă, roțile ating drumul fără să intre în el', () => {
  const p = peDrum(PANTA, 100, 50, 20);
  assert.ok(Math.abs(p.unghi - Math.atan(-0.75)) < 0.01);
  // Pe verticală, centrul e la raza / cos = 20 / 0,8 = 25 deasupra drumului: −75 + 25.
  assert.ok(Math.abs(p.y - -50) < 0.1, `${p.y}`);
  assert.ok(Math.abs(p.roti[1].x - p.roti[0].x - 80) < 0.5); // 100 × cos
});
test('pe drum drept, mașina stă la o rază de drum', () => {
  const p = peDrum(() => 0, 10, 50, 20);
  assert.ok(Math.abs(p.y - 20) < 0.01 && Math.abs(p.unghi) < 1e-9);
});
test('pe pantă, roata face mai mult drum decât se vede pe orizontală', () => {
  const a = peDrum(PANTA, 100, 50, 20).roti[0], b = peDrum(PANTA, 180, 50, 20).roti[0];
  assert.ok(Math.abs(rulat(a, b) - 100) < 0.5); // 80 / 0,8
  assert.ok(Math.abs(rulat(b, a) + 100) < 0.5);
});
