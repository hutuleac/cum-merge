// Ce curge prin țevi: bobițe de aer (aproape albe), gaze (portocalii), benzină (aurii), ulei (chihlimbar) și apă (albastre), văzute prin metal.
import * as T from '../../lib/three.min.js';
import { DRUMURI } from './motor-piese.js';

const FELURI = { aer: { culoare: '#e6f4fb', cate: 20, raza: 0.05, iute: 5 }, gaze: { culoare: '#ff8a2e', cate: 12, raza: 0.045, iute: 4.5 }, apa: { culoare: '#2f8dff', cate: 22, raza: 0.045, iute: 2.4 }, benzina: { culoare: '#ffc02e', cate: 14, raza: 0.04, iute: 2.2 }, ulei: { culoare: '#ff9410', cate: 16, raza: 0.027, iute: 1.5 } };
const PASI = 160;

// `culoare(u, punct, c)`: pune în `c` culoarea unei bobițe de apă, după cât a mers (0…1) și unde e; fără ea, toate sunt albastre.
export function creeazaCurgerea(scena, nume, culoare) {
  const m = new T.Matrix4(), c = new T.Color(), feluri = nume.map((fel) => {
    const { culoare: fir, cate, raza, iute } = FELURI[fel], colorata = culoare && fel === 'apa', linii = DRUMURI[fel].map((p) => new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q)))), lungime = linii[0].getLength(), puncte = linii.map((l) => l.getSpacedPoints(PASI));
    // Fără adâncime: țevile sunt de metal, iar altfel nu s-ar vedea nimic înăuntru. Bordul și tava se desenează după ele (`renderOrder` 5).
    const o = new T.InstancedMesh(new T.SphereGeometry(raza, 10, 8), new T.MeshBasicMaterial({ color: colorata ? '#fff' : fir, depthTest: false, depthWrite: false }), cate * linii.length);
    o.frustumCulled = false;
    o.renderOrder = 4;
    scena.add(o);
    return { fel, o, puncte, cate, colorata, iute: iute / lungime, t: 0, tare: 0 };
  });
  return {
    // `cat[fel]`: 0 = nu curge, 1 = curge tare.
    cadru(s, cat) {
      for (const f of feluri) {
        const v = cat[f.fel] ?? 0;
        f.tare += ((v > 0.01 ? 1 : 0) - f.tare) * Math.min(1, s * 5);
        f.o.visible = f.tare > 0.02;
        if (!f.o.visible) continue;
        f.t += s * f.iute * (0.25 + 0.75 * v) * (v > 0.01 ? 1 : 0.2);
        f.puncte.forEach((p, l) => {
          for (let i = 0; i < f.cate; i++) {
            const u = (f.t + (i + l / f.puncte.length) / f.cate) % 1, k = u * PASI, a = p[Math.floor(k)], b = p[Math.min(PASI, Math.floor(k) + 1)], w = k % 1, r = f.tare * Math.min(1, u * 14, (1 - u) * 14);
            m.makeScale(r, r, r).setPosition(a.x + (b.x - a.x) * w, a.y + (b.y - a.y) * w, a.z + (b.z - a.z) * w);
            f.o.setMatrixAt(l * f.cate + i, m);
            if (f.colorata) { culoare(u, a, c); f.o.setColorAt(l * f.cate + i, c); }
          }
        });
        f.o.instanceMatrix.needsUpdate = true;
        if (f.colorata) f.o.instanceColor.needsUpdate = true;
      }
    },
  };
}
