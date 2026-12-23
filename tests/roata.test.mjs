import test from 'node:test';
import assert from 'node:assert/strict';
import { FORME, RUNDE, tura, unghiLa, salt } from '../js/roata.js';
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

test('fiecare rundă are 3 piese diferite și una bună', () => {
  assert.equal(RUNDE.length, 8);
  for (const r of RUNDE) {
    assert.equal(new Set(r.piese.map((p) => p.id)).size, 3);
    assert.ok(r.piese.some((p) => p.id === r.buna));
  }
});

test('piesa bună merge lin și drept; la ultima rundă sare vizibil mai tare decât celelalte', () => {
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
