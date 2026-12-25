// Runda 11 din „Desfă motorul”: lampa face pe perete umbra piesei care lipsește. Alegi piesa, o ții în lumină și îi vezi umbra ei adevărată.
import { M, cilindru, rotunjit, teava, grup, corp, topeste } from './unelte.js';
import { motor, PIESE } from './motoare.js';
import { umbre, spreNoi } from './date.js';
import { inelul } from './interior.js';
import { raspunsBun } from '../sarbatoare.js';
import * as sunet from '../sunet.js';
import * as T from '../../lib/three.min.js';

const PERETE = { x: -1.5, y: 1.95, z: -0.35 }, IN_LUMINA = [-0.62, 1.3, 1.1], MARE = 0.72, LUMINA = 1.45; // lampa e aproape de piesă: umbra iese mai mare decât ea
// Cum stă piesa în lumină: din profil, nu din față, altfel toate umbrele ar fi rotunde.
const STA = { ventilator: [0.15, 1.02, 0.1], bujie: [0, Math.PI / 2, 0.45], filtru: [0, 1.3, 0.3], cablu: [0.1, -0.35, 0], buson: [0, Math.PI / 2 - 0.1, 0.5], siguranta: [0.05, 1.25, 0.35] };
const TINTA = new T.MeshBasicMaterial({ color: '#a59a86' }), UMBRA = new T.MeshBasicMaterial({ color: '#2f2b26' });

// Toate piesele au cam aceeași mărime și mijlocul la mijloc: umbra se deosebește prin formă.
function piesa(fel) {
  const forma = grup(PIESE[fel]()), b = new T.Box3().setFromObject(forma), c = b.getCenter(new T.Vector3()), s = 1.05 / b.getSize(new T.Vector3()).length() * 1.35;
  forma.scale.setScalar(s);
  forma.position.copy(c).multiplyScalar(-s);
  return Object.assign(grup(forma), { fel, mare: 0.7, c, marit: s });
}
// Piesa turtită pe perete, într-o singură culoare. `aici` o așază după piesa adevărată.
function turtita(p, m, z) {
  const q = p.clone(), tot = grup(q);
  q.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } });
  q.position.set(0, 0, 0);
  tot.scale.z = 0.002;
  tot.position.set(0, 0, z);
  return Object.assign(tot, { aici(quat, x, y, k) { q.quaternion.copy(quat); q.scale.setScalar(k * LUMINA); tot.position.set(x * LUMINA, y * LUMINA, z); } });
}

export function umbra(A) {
  const { L, voce, suport, scena, rot } = A;
  let d = null, m = null, k = 0, tinta = null, vie = null, aVie = null;
  // Panoul alb, pe picioare, cu cercul de lumină, și lampa de atelier, jos, în dreapta lui.
  const pata = corp(new T.CircleGeometry(0.98, 64), new T.MeshBasicMaterial({ color: '#fff3d0' }), [0, 0, 0.034]), umbrele = new T.Group();
  pata.castShadow = pata.receiveShadow = false;
  const panou = grup(topeste(grup(rotunjit(2.3, 2.02, 0.06, 0.02, M.alb), [-1, 1].map((s) => [rotunjit(0.07, 2.14, 0.09, 0.02, M.otelInchis, [s * 1.16, 0, 0]), rotunjit(2.38, 0.07, 0.09, 0.02, M.otelInchis, [0, s * 1.04, 0]), cilindru(0.035, 1.1, M.otelInchis, [s * 0.9, -1.4, -0.05]), rotunjit(0.08, 0.06, 0.8, 0.02, M.otelInchis, [s * 0.9, -1.92, 0])]))), pata, umbrele);
  panou.position.set(PERETE.x, PERETE.y, PERETE.z);
  const cap = topeste(grup(cilindru(0.2, 0.26, M.galben, [0, 0, 0], 'z', 0.13), cilindru(0.18, 0.02, M.lumina, [0, 0, -0.13], 'z'), cilindru(0.1, 0.12, M.otelInchis, [0, 0, 0.17], 'z')));
  cap.position.set(0.16, 1.02, 1.35);
  const lampa = grup(cap, topeste(grup(cilindru(0.03, 1.0, M.otelInchis, [0.2, 0.5, 1.4]), [0, 1, 2].map((i) => teava([[0.2, 0.22, 1.4], [0.2 + 0.26 * Math.cos(i * 2.1), 0.02, 1.4 + 0.26 * Math.sin(i * 2.1)]], 0.02, M.otelInchis, 3, 8)))));
  // Locul din lumină: aici se aduce piesa.
  const loc = Object.assign(new T.Group(), { raza: 0.4, gol: true }), lumina = inelul(0.42);
  loc.position.set(...IN_LUMINA);
  lumina.visible = true;
  loc.lumina = lumina;
  const inel = grup(lumina);
  inel.position.set(...IN_LUMINA);
  cap.lookAt(IN_LUMINA[0] * 2 - 0.2, 2.1, 0.8);
  cap.rotateY(Math.PI);

  function urmeaza() {
    const { fel } = d.locuri[k], p = piesa(fel);
    loc.fel = fel;
    loc.rotation.set(...STA[fel]);
    tinta = turtita(p, TINTA, 0.04);
    tinta.aici(loc.quaternion, 0, 0, 0.01);
    umbrele.add(tinta);
    const t = { v: 0.01 };
    sunet.lumina();
    gsap.to(t, { v: 1, duration: 0.6, ease: 'back.out(1.4)', onUpdate: () => tinta.aici(loc.quaternion, 0, 0, t.v) });
    lumina.visible = true;
    gsap.delayedCall(0.6, () => A.ofera(loc, umbre(d, k), 'desfa-umbra', piesa));
  }
  // Umbra se potrivește: piesa pleacă din lumină și intră la locul ei, în motor.
  function laMotor(p) {
    const l = m.locuri[k];
    lumina.visible = false;
    gsap.to(rot, { y: spreNoi(l.normala, rot.y) - 0.25, x: 0.1 + l.normala[1] * 0.4, duration: 0.9, delay: 0.5, ease: 'power2.inOut' });
    gsap.delayedCall(1.4, () => {
      umbrele.clear();
      tinta = vie = aVie = null;
      l.attach(p);
      const de = p.position.clone(), q0 = p.quaternion.clone(), s0 = p.scale.x, la = new T.Vector3(p.c.x, p.c.y, p.c.z + 0.5), zero = new T.Quaternion(), t = { v: 0 };
      sunet.ia();
      gsap.timeline().to(t, { v: 1, duration: 0.6, ease: 'power2.inOut', onUpdate() { p.position.lerpVectors(de, la, t.v); p.quaternion.slerpQuaternions(q0, zero, t.v); p.scale.setScalar(s0 + (1 / p.marit - s0) * t.v); } })
        .call(() => sunet.pistol()).to(p.position, { z: p.c.z, duration: 0.45, ease: 'power2.in' }).call(() => {
          l.gol = l.lumina.visible = false;
          sunet.prinde();
          if (++k < d.locuri.length) { gsap.delayedCall(0.3, urmeaza); return; }
          // Panoul și lampa pleacă, motorul vine la mijloc.
          gsap.to(panou.position, { x: -7, duration: 0.8, ease: 'power2.in' });
          gsap.to(lampa.position, { x: -7, duration: 0.8, ease: 'power2.in', onComplete: () => { panou.visible = lampa.visible = false; } });
          gsap.to(suport.position, { x: 0, y: 1.45, duration: 0.9, ease: 'power2.inOut' });
          gsap.to(suport.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'power2.inOut' });
          A.porneste();
        });
    });
  }

  return {
    motor(o) { d = o; m = motor(d, [0, 1, 2]); return { tot: m.tot, locuri: [], rot: { y: spreNoi(d.locuri[0].normala, 0) - 0.5, x: 0.12 } }; },
    aseaza() {
      const o = A.masina();
      scena.add(panou, lampa, loc, inel);
      panou.position.x = -7;
      lampa.position.x = -6;
      lumina.visible = false;
      suport.position.set(1.62, 1.75, 0);
      suport.scale.setScalar(0.01);
      gsap.to(o.position, { x: 8, z: -3.2, duration: 0.8, ease: 'power2.in', onComplete: () => { o.visible = false; } });
      gsap.to(suport.scale, { x: MARE, y: MARE, z: MARE, duration: 0.7, delay: 0.7, ease: 'back.out(1.5)', onStart: sunet.sus });
      gsap.to([panou.position], { x: PERETE.x, duration: 0.9, delay: 0.7, ease: 'power2.out' });
      gsap.to(lampa.position, { x: 0, duration: 0.9, delay: 0.8, ease: 'power2.out' });
      gsap.to(L.ochi.position, { z: 8.2, duration: 1, delay: 0.3, ease: 'power2.inOut' });
      gsap.to(L.tinta, { y: 1.35, duration: 1, delay: 0.3 });
    },
    incepe: urmeaza,
    pusa(p) { raspunsBun(); laMotor(p); return true; },
    // Umbra piesei din lumină urmează piesa: unde e, cum e întoarsă, cât e de mare.
    cadru() {
      const p = loc.children.find((o) => o.fel);
      lumina.quaternion.copy(L.ochi.quaternion);
      if (p !== aVie) { if (vie) umbrele.remove(vie); aVie = p; vie = p ? turtita(p, UMBRA, 0.044) : null; if (vie) umbrele.add(vie); }
      if (!p) return;
      const w = p.getWorldPosition(new T.Vector3()).sub(loc.position), r = Math.hypot(w.x, w.y);
      vie.visible = r < 0.75;
      vie.aici(p.getWorldQuaternion(new T.Quaternion()), w.x, w.y, p.scale.x);
    },
    jos() {}, misca() {}, sus() {}, arata() {}, pas() {},
    proba: () => ({ k, fel: loc.fel }),
  };
}
