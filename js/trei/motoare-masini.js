// Motoarele celorlalte mașini, din aceleași piese ca boxerul: șase în linie (BMW și autopompa) și V8 (Bronco). Tăiate în față, ca să se vadă pistoanele.
// Un rând de cilindri înclinat cu `b` se rotește întreg în jurul arborelui (x); manetonul lui stă la `b` + decalaj.
import * as T from '../../lib/three.min.js';
import { M, cutie, rotunjit, cilindru, inel, strunjit, teava, grup, sir, deJur, topeste } from './unelte.js';
import { jumatate, chiulasa, axulCuCame, cilindrul, miscaCilindrul, TAIAT } from './motor-piese.js';
import { M4 } from '../turatie.js';
import { DECALAJE } from '../cilindru.js';

const RAD = Math.PI / 180, P = Math.PI / 2, CAME = 1.62;
const vopsit = (m, plus) => Object.assign(m.clone(), plus);
// `randuri`: înclinarea fiecăruia, în grade. `decal`: cât e un rând mai în față, ca două biele să încapă pe același maneton.
const FELURI = {
  sase: { dec: DECALAJE.linie6, randuri: [0], decal: 0, culoare: '#aab4ba' },
  camion: { dec: DECALAJE.linie6, randuri: [0], decal: 0, culoare: '#c9a227', diesel: true },
  v8: { dec: DECALAJE.v8, randuri: [-45, 45], decal: 0.07, culoare: '#2f6fb0' },
};

export function motorulMasinii(fel) {
  const { dec, randuri, decal, culoare, diesel } = FELURI[fel], n = dec.length / randuri.length, xs = sir(n, (i) => ((n - 1) / 2 - i) * M4.pas); // cilindrul 1 e la bot (+x)
  const lat = n * M4.pas + 0.1, dr = lat / 2, g = new T.Group(), lumina = new T.PointLight('#ff9a3c', 0, 2.2, 1.6);
  const vopsea = vopsit(M.portocaliu, { color: new T.Color(culoare), roughness: 0.45, side: 2 }), cald = vopsit(M.rugina, { side: 2, emissive: new T.Color('#ff2402'), emissiveIntensity: 0 });
  const lagare = sir(n + 1, (i) => (i - n / 2) * M4.pas), v = randuri.length > 1;
  const banci = randuri.map((grade, q) => {
    const o = new T.Group(), d = dec.slice(q * n, (q + 1) * n), semn = grade > 0 ? 1 : -1;
    const fix = topeste(grup(chiulasa(false, xs, lat, lagare, !diesel),
      xs.map((x) => [jumatate([[0.25, 0.4], [0.3, 0.4], [0.3, 0.94], [0.25, 0.94]], vopsea, [x, 0, 0], 'y'), [-1, 1].map((k) => cutie(0.045, 0.54, 0.008, TAIAT, [x + k * 0.275, 0.67, 0.002]))]),
      cutie(lat, 0.54, 0.03, vopsea, [0, 0.67, -0.31]),
      semn > 0 ? [] : xs.map((x) => teava([[x + 0.115, 1.1, -0.22], [x + 0.1, 1.08, -0.42], [x - 0.05, 0.92, -0.55]], 0.056, cald, 14, 10)), semn > 0 ? [] : teava([[dr - 0.2, 0.92, -0.56], [-dr + 0.2, 0.92, -0.56], [-dr - 0.15, 0.7, -0.56], [-dr - 0.45, 0.35, -0.5]], 0.085, cald, 26, 12))), came = axulCuCame(xs, d, -dr - 0.05, dr + 0.05);
    came.position.y = CAME;
    o.add(fix, came);
    const cil = xs.map((x, i) => cilindrul(o, x, d[i]));
    o.rotation.x = grade * RAD;
    o.position.x = v ? semn * decal : 0;
    return { o, came, cil, d, b: grade * RAD, dx: o.position.x };
  });
  // Arborele, cu volanta în spate și fulia ventilatorului în față.
  const maneton = (x, unghi, l) => { const q = grup(cilindru(0.058, l, M.prelucrat, [x, M4.r, 0], 'x'), [-1, 1].map((k) => { const b = cilindru(0.115, 0.035, M.otelInchis, [x + k * (l / 2 + 0.02), 0.1, 0], 'x'); return b; }), [-1, 1].map((k) => cilindru(0.2, 0.035, M.otelInchis, [x + k * (l / 2 + 0.02), -0.06, 0], 'x'))); q.rotation.x = unghi; return q; };
  const ax = topeste(grup(lagare.map((x) => cilindru(0.075, 0.22, M.prelucrat, [x, 0, 0], 'x')), cilindru(0.075, 0.5, M.prelucrat, [dr + 0.2, 0, 0], 'x'), cilindru(0.075, 0.4, M.prelucrat, [-dr - 0.15, 0, 0], 'x'),
    xs.map((x, i) => maneton(x, banci[0].b + dec[i] * RAD, v ? 0.27 : 0.16)),
    strunjit([[0, -dr - 0.33], [0.445, -dr - 0.33], [0.445, -dr - 0.23], [0.4, -dr - 0.23], [0.2, -dr - 0.25], [0, -dr - 0.25]], M.prelucrat, [0, 0, 0], 'x', 56), deJur(56, 0.452, (a, b, q) => cutie(0.06, 0.026, 0.02, M.fier, [-dr - 0.28, a, b], [q, 0, 0])),
    cilindru(0.17, 0.08, M.negru, [dr + 0.36, 0, 0], 'x')));
  // Carterul și baia de ulei.
  const carter = grup(jumatate([[0.36, -dr], [0.4, -dr], [0.4, dr], [0.36, dr]], vopsea, [0, 0, 0], 'x'));
  if (v) carter.rotation.x = -0.6;
  const vent = { x: dr + 0.4, y: v ? 0.62 : 0.66, r: 0.42 };
  const pale = topeste(grup(cilindru(0.12, 0.12, M.negru, [0, 0, 0], 'x'), sir(7, (i) => { const q = grup(cutie(0.02, 0.27, 0.15, M.auriu, [0, 0.25, 0], [0, 0.6, 0])); q.rotation.x = (i / 7) * 2 * Math.PI; return q; })));
  pale.position.set(vent.x, vent.y, 0);
  const fix = topeste(grup(carter, rotunjit(lat - 0.1, 0.16, 0.5, 0.05, M.negru, [0, -0.46, -0.16]), [-1, 1].map((k) => cutie(0.03, vent.y, 0.02, M.cauciuc, [vent.x - 0.04, vent.y / 2, k * 0.13])), inel(vent.r, 0.02, M.otelInchis, [vent.x, vent.y, 0], [0, P, 0]),
    // La V8, filtrul rotund de aer stă deasupra, între rânduri.
    v ? [cilindru(0.42, 0.16, M.negru, [-0.1, 1.5, -0.05], 'y'), cilindru(0.44, 0.03, M.prelucrat, [-0.1, 1.6, -0.05], 'y'), cilindru(0.14, 0.7, M.aluminiu, [-0.1, 1.1, -0.05], 'y')] : []));
  const bloc = grup(fix, ax, banci.map((q) => q.o), pale, lumina);
  g.add(bloc);
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return {
    g, bloc, lumina, demaror() {}, turbina() {},
    incalzeste(q) { cald.emissiveIntensity = 0.62 * q * q; },
    pune(u, arde) {
      ax.rotation.x = u * RAD; pale.rotation.x = 1.4 * u * RAD;
      lumina.intensity = 0;
      for (const { came, cil, b, dx } of banci) {
        came.rotation.x = (u * RAD) / 2;
        for (const c of cil) { const foc = miscaCilindrul(c, u + c.d, arde); if (foc && foc.tare > lumina.intensity) { lumina.position.set(c.x + dx, foc.y * Math.cos(b) - 0.3 * Math.sin(b), foc.y * Math.sin(b) + 0.3 * Math.cos(b)); lumina.intensity = foc.tare; } }
      }
    },
  };
}
