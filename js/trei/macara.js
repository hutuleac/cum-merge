// Macaraua turn: tronsoane care se adaugă, braț cu cărucior și cârlig. Cârligul urmărește piesa pe care o duce copilul.
import * as T from '../../lib/three.min.js';
import { S } from './santier.js';
import { cutie, cilindru, grup, sir, topeste, teava } from './unelte.js';
import { MACARA, inaltMacara } from '../bloc.js';
import { arc } from '../dinamica.js';
import * as sunet from '../sunet.js';

const LAT = 0.36, H = MACARA.tronson, SUS = new T.Vector3(0, 1, 0);
// O bară între două puncte.
export function bara(a, b, g, m) {
  const p = new T.Vector3(...a), q = new T.Vector3(...b), o = cutie(g, p.distanceTo(q), g, m, p.clone().add(q).multiplyScalar(0.5).toArray());
  o.quaternion.setFromUnitVectors(SUS, q.sub(p).normalize());
  return o;
}
export function tronson() {
  const c = [[-LAT, -LAT], [LAT, -LAT], [LAT, LAT], [-LAT, LAT]];
  return topeste(grup(c.map(([x, z], i) => {
    const [u, v] = c[(i + 1) % 4];
    return [bara([x, 0, z], [x, H, z], 0.09, S.galben), [0.04, H - 0.04].map((y) => bara([x, y, z], [u, y, v], 0.07, S.galben)), bara([x, 0.04, z], [u, H / 2, v], 0.05, S.galben), bara([u, H / 2, v], [x, H - 0.04, z], 0.05, S.galben)];
  })));
}
export const contragreutate = () => topeste(grup(cutie(0.62, 0.85, 0.85, S.beton, [0, 0, 0]), cutie(0.1, 0.16, 0.3, S.fier, [0, 0.48, 0])));

// Brațul întreg, cu originea pe axa turnului, unde se învârte.
function bratul() {
  const B = MACARA.brat, n = 16, p = (i) => 0.4 + (i * (B - 0.4)) / n, sus = (i) => 0.75 - 0.35 * (i / n);
  return topeste(grup(
    cutie(0.95, 0.3, 0.95, S.negru, [0, -0.1, 0]),
    cutie(0.75, 0.8, 0.6, S.galben, [0.35, 0.45, 0.72]), cutie(0.1, 0.5, 0.5, S.sticla, [0.76, 0.5, 0.72]),
    [-1, 1].map((k) => [bara([0, 0.05, k * 0.25], [B, 0.05, k * 0.2], 0.08, S.galben), bara([0, 0.05, k * 0.3], [-MACARA.contra - 0.7, 0.05, k * 0.3], 0.09, S.galben)]),
    bara([0.3, 0.75, 0], [B, 0.4, 0], 0.07, S.galben),
    sir(n, (i) => [-1, 1].map((k) => bara([p(i), 0.05, k * 0.22], [p(i + 0.5), sus(i + 0.5), 0], 0.045, S.galben)).concat([-1, 1].map((k) => bara([p(i + 0.5), sus(i + 0.5), 0], [p(i + 1), 0.05, k * 0.22], 0.045, S.galben)))),
    sir(5, (i) => bara([-0.6 - i * 0.7, 0.05, -0.3], [-0.6 - i * 0.7, 0.05, 0.3], 0.06, S.galben)),
    bara([-0.3, 0.1, 0], [0, 2, 0], 0.1, S.galben), bara([0.3, 0.1, 0], [0, 2, 0], 0.1, S.galben),
    bara([0, 2, 0], [B * 0.62, 0.55, 0], 0.035, S.negru), bara([0, 2, 0], [-MACARA.contra - 0.4, 0.1, 0], 0.035, S.negru),
  ));
}

// `x`, `z`: unde stă; `tronsoane`: câte are; `cuBrat: false` = doar turnul; `greutati`: contragreutățile puse.
export function macara(tronsoane, { cuBrat = true, greutati = 3, x: X = MACARA.x, z: Z = MACARA.z } = {}) {
  const cap = new T.Group(), turn = new T.Group(), tot = grup(turn), puse = [];
  const cablu = cilindru(0.03, 1, S.negru, [0, -0.5, 0], 'y', 0.03, 6), fir = grup(cablu), carucior = topeste(grup(cutie(0.6, 0.14, 0.5, S.rosu), cilindru(0.09, 0.56, S.negru, [0, -0.08, 0], 'z', 0.09, 10)));
  const carlig = topeste(grup(cutie(0.26, 0.3, 0.18, S.rosu, [0, 0.2, 0]), teava([[0, 0.05, 0], [0.1, -0.04, 0], [0.06, -0.17, 0], [-0.05, -0.17, 0], [-0.09, -0.09, 0]], 0.035, S.negru, 14, 8)));
  topeste(turn.add(cutie(2, 0.24, 2, S.beton, [0, 0.12, 0])));
  tot.position.set(X, 0, Z);
  cap.add(carucior, fir, carlig);
  cap.visible = cuBrat;
  if (cuBrat) cap.add(bratul());
  turn.add(cap);
  let n = 0;
  const bucati = [];
  const M = {
    tot, turn, cap, tronsoane: () => n, varf: () => new T.Vector3(X, inaltMacara(n), Z),
    // Un tronson nou intră sub braț; `o` e piesa adusă de copil, deja la locul ei.
    pune(o = tronson()) { o.removeFromParent(); o.position.set(0, 0.24 + n * H, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); turn.add(o); bucati.push(o); n++; cap.position.y = inaltMacara(n); },
    // La sfârșit coboară cum a crescut: tronson cu tronson, apoi pleacă. Întoarce cât durează.
    coboara() {
      M.odihna.set(-12, 0, -8);
      const t = gsap.timeline({ delay: 1.4 });
      while (n > 1) { const o = bucati.pop(); n--; t.call(sunet.jos).to(cap.position, { y: inaltMacara(n), duration: 0.4 }).to(o.position, { x: -2.5, y: 0, duration: 0.4 }, '<').to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.2 }, '>-0.1'); }
      t.call(sunet.camion).to(tot.position, { x: -34, duration: 1.8, ease: 'power1.in', onComplete() { tot.removeFromParent(); tot.traverse((o) => o.geometry?.dispose()); } });
      return 1.4 + t.duration();
    },
    montezBratul() { cap.add(bratul()); cap.visible = true; },
    locGreutate: (i) => new T.Vector3(-MACARA.contra - 0.55 + i * 0.68, -0.35, 0),
    greutate(o = contragreutate()) { o.removeFromParent(); o.position.copy(M.locGreutate(puse.length)); o.rotation.set(0, 0, 0); cap.add(o); puse.push(o); },
    greutati: () => puse.length,
    tine(o) {
      if (o === duce) return;
      if (duce) gsap.to(duce.rotation, { z: 0, duration: 0.2 }); // lăsată din cârlig, piesa stă dreaptă
      leagan.x = leagan.v = 0;
      if (o) { gsap.killTweensOf(o.rotation, 'z'); sunet.sus(); }
      duce = o;
    },
    odihna: new T.Vector3(1.5, 0, 4.2),
    cadru(s) {
      const la = duce ? tinta.copy(duce.position).setY(duce.position.y + (duce.sus ?? 0.8)) : tinta.copy(M.odihna).setY(cap.position.y - 1.2), k = 1 - Math.exp(-(duce ? 16 : 2.2) * s);
      vechi.copy(h);
      h.lerp(la, k);
      aseaza();
      const v = h.distanceTo(vechi) / Math.max(s, 1e-3);
      if (duce) duce.rotation.z = leagan.pas(s, Math.max(-0.12, Math.min(0.12, -(h.x - vechi.x) / Math.max(s, 1e-3) * 0.012)));
      if (v > 0.6 && duce) sunet.bucla('motor', 0.12 + Math.min(0.3, v * 0.02));
    },
    aseaza: () => aseaza(),
  };
  let duce = null;
  const h = M.carlig = new T.Vector3(), tinta = new T.Vector3(), vechi = new T.Vector3(), leagan = arc(7, 0.35);
  function aseaza() {
    const dx = h.x - X, dz = h.z - Z, r = Math.max(1, Math.min(MACARA.brat - 0.3, Math.hypot(dx, dz))), lung = Math.max(0.3, cap.position.y - h.y - 0.1);
    cap.rotation.y = Math.atan2(-dz, dx);
    carucior.position.set(r, 0, 0);
    fir.position.set(r, 0, 0);
    fir.scale.y = lung;
    carlig.position.set(r, -lung, 0);
  }
  for (let i = 0; i < tronsoane; i++) M.pune();
  if (cuBrat) for (let i = 0; i < greutati; i++) M.greutate();
  h.copy(M.odihna).setY(cap.position.y - 1.2);
  aseaza();
  return M;
}
