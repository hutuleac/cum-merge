import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { aseaza, LAT, INALT, PE_RAND } from '../js/poze.js';

const dosar = new URL('../js/scene/', import.meta.url);
const scene = await Promise.all(readdirSync(dosar).map(async (f) => (await import(new URL(f, dosar))).default));
const { remorca, perechi } = await import('../js/aduna.js');
const jocuri = [...scene, remorca, perechi].filter((s) => s.runde > 1).flatMap((s) => (s.parti ? s.parti.map((p) => [`${s.id}-${p.id}`, p.runde]) : [[s.id, s.runde]]));

// Mărimea unui WebP simplu (VP8) sau extins (VP8X).
function marime(f) {
  const b = readFileSync(f), fel = b.toString('latin1', 12, 16);
  return fel === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}

test('fiecare joc cu runde are planșa lui, cu loc pentru toate rundele', () => {
  for (const [id, runde] of jocuri) assert.deepEqual(marime(new URL(`../poze/${id}.webp`, import.meta.url)), [LAT * PE_RAND, INALT * Math.ceil(runde / PE_RAND)], id);
});

test('imaginile rundelor încap pe ecran, nu se ating și sunt destul de mari pentru deget', () => {
  for (const [id, n] of jocuri) {
    // La patru rânduri desenul jocului e mai mic, deci rundele încep mai sus, dar tot sub el (72 + 0,44 × 140 = 133,6).
    const { l, h, pas, rand, randuri, loc } = aseaza(n), sub = randuri === 4 ? 134 : 240;
    assert.ok(pas >= 128 && rand >= 128 && l < pas && h < rand, id);
    for (let i = 0; i < n; i++) { const { x, y } = loc(i); assert.ok(x - l / 2 > 10 && x + l / 2 < 1123 && y + h / 2 <= 650 && y - h / 2 > sub, `${id} ${i}: ${x} ${y}`); }
  }
});
