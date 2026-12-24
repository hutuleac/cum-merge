// Tava din fața camerei la „Cum merge motorul?”: piesele se trag sau se ating și zboară la locul lor de pe motor.
import * as T from '../../lib/three.min.js';
import { M, rotunjit, cilindru, teava, grup, topeste } from './unelte.js';
import * as sunet from '../sunet.js';

const MASA_Z = -3, TAVA_Y = -0.56, PAS = 0.4;

export const bidonul = () => topeste(grup(
  rotunjit(0.78, 0.86, 0.36, 0.09, M.albastru, [0, 0, 0]), [-1, 1].map((k) => rotunjit(0.05, 0.92, 0.03, 0.012, M.albastru, [0, 0, 0.185], [0, 0, k * 0.72])),
  rotunjit(0.42, 0.06, 0.09, 0.025, M.albastru, [-0.12, 0.56, 0]), [-0.3, 0.06].map((x) => rotunjit(0.06, 0.16, 0.09, 0.02, M.albastru, [x, 0.49, 0])),
  cilindru(0.085, 0.08, M.auriu, [0.27, 0.46, 0]), teava([[0.27, 0.46, 0], [0.3, 0.6, 0], [0.42, 0.72, 0], [0.62, 0.78, 0]], 0.05, M.negru, 20, 14)));
export const CIOC = new T.Vector3(0.62, 0.78, 0); // de unde curge
// O copie a piesei, cu mijlocul ei în origine, ca să se micșoreze și să se rotească pe loc.
export const copia = (o, mijloc) => { const c = o.clone(); c.visible = true; c.position.copy(mijloc).negate(); return grup(c); };

// piese: [{ id, nume, o, marime, rot, loc, rotLoc, marimeLoc }]. `lasata(p, q)`: q = unde a lăsat-o degetul (unități SVG), null la o atingere.
export function creeazaTava(J, piese, { activ, lasata, tine }) {
  const { L } = J, v = new T.Vector3(), q0 = new T.Quaternion(), e = new T.Euler(), q1 = new T.Quaternion();
  piese.forEach((p, i) => {
    p.acasa = new T.Vector3((i - (piese.length - 1) / 2) * PAS + 0.1, TAVA_Y, MASA_Z);
    p.fund = rotunjit(0.35, 0.33, 0.02, 0.05, M.tava, [p.acasa.x * 1.08, p.acasa.y * 1.08, MASA_Z - 0.25]);
    p.fund.receiveShadow = p.fund.castShadow = false;
    L.masa.add(p.fund);
    p.fund.renderOrder = 5;
    p.o.traverse((q) => { q.castShadow = false; q.renderOrder = 5; });
    p.o.scale.setScalar(0.001);
    p.mod = 'acasa'; p.k = 0; p.deget = new T.Vector3();
    L.scena.add(p.o);
    p.loculTavii = J.zona(p.nume, () => L.masa.localToWorld(v.copy(p.acasa)), 180, 164, {
      activ: () => p.tras || (p.mod === 'acasa' && activ(p)),
      incepe() { p.tras = true; p.punct = null; sunet.ia(); J.atins(); },
      misca(q) { if (p.mod === 'dus') return; p.mod = 'deget'; p.punct = q; tine?.(p, q); },
      atinge() { p.tras = false; lasata(p, null); },
      lasa() { if (!p.tras) return; p.tras = false; if (p.mod === 'dus') return; p.mod = 'acasa'; if (p.punct) lasata(p, p.punct); },
    });
  });
  return {
    piese,
    // La locul ei de pe motor; `ajuns` se cheamă o singură dată.
    laLoc(p, ajuns) { p.mod = 'loc'; p.ajuns = ajuns; p.fund.visible = false; },
    acasa(p) { p.mod = 'acasa'; p.fund.visible = true; },
    dispare(p) { p.mod = 'dus'; p.fund.visible = false; p.loculTavii.activa(false); },
    ascunde(da) { for (const p of piese) if (p.mod !== 'dus') { p.o.visible = p.fund.visible = !da; p.loculTavii.activa(!da); } },
    cadru(s) {
      L.ochi.updateMatrixWorld(true);
      L.ochi.getWorldQuaternion(q0);
      for (const p of piese) {
        const laLoc = p.mod === 'loc' || p.mod === 'dus', iute = p.mod === 'deget' ? 26 : laLoc ? 7 : 11, w = 1 - Math.exp(-iute * s);
        if (p.mod === 'deget') { const l = J.peMasa(p.punct, MASA_Z); L.masa.localToWorld(v.set(l.x, l.y, MASA_Z)); } else if (laLoc) v.copy(p.loc); else L.masa.localToWorld(v.copy(p.acasa));
        // Cât stă pe tavă merge odată cu camera, fără să rămână în urmă.
        if (p.mod === 'acasa' && p.lipit) p.o.position.copy(v); else p.o.position.lerp(v, p.k ? w : 1);
        p.k = 1;
        const departe = p.o.position.distanceTo(v);
        p.lipit = p.mod === 'acasa' && departe < 0.02;
        if (laLoc) q1.setFromEuler(e.set(...(p.rotLoc ?? [0, 0, 0]))); else q1.setFromEuler(e.set(...(p.rot ?? [0, 0, 0]))).premultiply(q0);
        p.o.quaternion.slerp(q1, w);
        const m = p.mod === 'dus' ? 0.001 : laLoc ? p.marimeLoc ?? 1 : p.marime;
        p.o.scale.setScalar(p.o.scale.x + (m - p.o.scale.x) * w);
        if (p.mod === 'dus' && p.o.scale.x < 0.03) p.o.visible = false;
        if (p.mod === 'loc' && p.ajuns && departe < 0.04) { const f = p.ajuns; p.ajuns = null; f(); }
      }
    },
  };
}
