// Runda 16 din „Desfă motorul”: tot motorul, desfăcut bucată cu bucată până la bloc, apoi pus la loc.
// Se scoate orice bucată liberă, nu doar una anume; ce ține de ce e în `INTREG` (`date.js`).
import { M, cilindru, grup, sir, strunjit, topeste } from './unelte.js';
import { motor, pistonul, FEL, DESCOPERIT } from './motoare.js';
import { bucataMare } from './stive.js';
import { INTREG, INTERIOR, seScot, sePun, deAles, spreNoi } from './date.js';
import { inelul } from './interior.js';
import { arataMana } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import * as sunet from '../sunet.js';
import * as T from '../../lib/three.min.js';

// Motoarele se desenează întregi; bucățile lor se aleg după locul mijlocului lor, x, y, z. Ce nu e aici rămâne pe bloc.
const DIN = {
  sport: (x, y, z) => { const a = Math.abs(x); return z < -1.1 && y > -0.3 && a < 0.5 ? 'ventilator' : y < -0.3 && (a > 0.5 || z < -1.3) ? 'evacuare' : y > 0.5 || (y > 0.34 && a > 0.15) ? 'admisie' : a > 1.395 ? 'capac-supape' : a > 1.1 ? 'chiulasa' : a > 0.56 ? 'cilindri' : null; },
  berlina: (x, y, z) => (Math.abs(z) < 0.385 && y > 0.59 ? 'capac-supape' : z > 0.385 ? (x < -1.05 && y < 0.2 && z < 0.8 ? null : 'admisie') : x > 1.3 || x < -1.3 ? null : z < -0.38 ? 'evacuare' : y >= 0.3 ? 'chiulasa' : y < -0.5 ? 'baie' : null),
  otel: (x, y, z) => (Math.abs(x) > 1.1 ? 'osii' : x > 0.55 && y < 0.7 ? 'reductor' : y > 0.62 || (z > 0.61 && y > 0.2) || (x < -0.9 && y > 0.3) ? 'electronica' : null),
};
// Piesele care se mișcă în jocurile vechi: de care bucată țin.
const LOCURI = { sport: ['ventilator', 'capac-supape', 'admisie'], berlina: [null, null, 'capac-supape'], otel: ['electronica', 'electronica', 'reductor'] };
// Încotro iese fiecare; `x2` = câte una pe fiecare parte, în oglindă.
const IESE = {
  sport: { ventilator: [0, 0.2, -1], admisie: [0, 1, 0], evacuare: [0, -1, -0.3], 'capac-supape': 'x2', chiulasa: 'x2', cilindri: 'x2', pistoane: 'x2' },
  berlina: { admisie: [0, 0, 1], evacuare: [0, 0, -1], 'capac-supape': [0, 1, 0], baie: [0, -1, 0], came: [0, 1, 0], chiulasa: [0, 1, 0], pistoane: [0, 1, 0] },
  otel: { osii: 'x2', electronica: [0, 1, 0], 'capac-motor': [-1, 0, 0], reductor: [1, 0, 0], rotor: [-1, 0, 0], stator: [-1, 0, 0] },
};
const DEPARTE = 1.5;

// Ce apare abia când motorul e deschis: pistoanele, axele cu came, rotorul și statorul, locurile lor goale.
function ascunse(d) {
  const spre = (p, x, y, z, dir) => { const g = grup(p); g.position.set(x, y, z); g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...dir)); return g; };
  if (d.id === 'sport') {
    const { cilindri, raza } = INTERIOR.sport;
    const z = (c) => Math.round(c.z / 0.75) * 0.75;
    // Cămașa cilindrului: fără ea, cilindrul scos e doar o coajă și se vede prin el.
    const camasa = () => strunjit([[0.3, 1.139], [raza + 0.004, 1.139], [raza + 0.004, 0.5]], M.prelucrat, [0, 0, 0], 'z', 40);
    return { cilindri: cilindri.map((c) => spre(camasa(), 0, 0, z(c), [c.parte, 0, 0])), pistoane: cilindri.map((c) => spre(grup(pistonul(raza, 0.42)), c.parte * 0.86, 0, z(c), [c.parte, 0, 0])), bloc: cilindri.map((c) => cilindru(0.262, 0.02, M.lucios, [c.parte * 0.535, 0, z(c)], 'x', 0.262, 40)) };
  }
  if (d.id === 'berlina') {
    const x = sir(6, (i) => -1.12 + i * 0.44);
    return { pistoane: x.map((q) => spre(grup(pistonul(0.175, 0.42)), q, 0.165, 0, [0, 1, 0])), came: [spre(DESCOPERIT.berlina(d.capac), 0, 0.68, 0, [0, 1, 0])], bloc: x.map((q) => cilindru(0.192, 0.012, M.lucios, [q, 0.299, 0], 'y', 0.192, 40)) };
  }
  const piesa = (fel, x, dir = [-1, 0, 0]) => { const p = bucataMare(fel, d); return spre(p, x - p.z, 0, 0, dir); };
  return { stator: [piesa('stator', -0.84)], rotor: [piesa('rotor', -0.84), piesa('rulment', -0.84)], 'capac-motor': [piesa('capac-motor', -0.84), piesa('simering', -0.84)], osii: [piesa('osie', -0.84)], bloc: [cilindru(0.1, 0.03, M.prelucrat, [-0.14, 0, 0], 'x')] };
}

// Locul cu piesa lui, fără inelul galben.
const faraInel = (l) => { const c = l.clone(); c.children.filter((o) => o.material === l.lumina.material).forEach((o) => o.removeFromParent()); return c; };

function bucatile(d, locuri) {
  const lista = grup(FEL[d.id](new Set(d.electric ? ['capat'] : []))), pe = { bloc: [] }, cutie = new T.Box3(), c = new T.Vector3();
  lista.updateMatrixWorld(true);
  for (const o of [...lista.children]) { cutie.setFromObject(o).getCenter(c); (pe[DIN[d.id](c.x, c.y, c.z) ?? 'bloc'] ??= []).push(o); }
  locuri.forEach((l, i) => (pe[LOCURI[d.id][i] ?? 'bloc'] ??= []).push(faraInel(l)));
  for (const [fel, l] of Object.entries(ascunse(d))) (pe[fel] ??= []).push(...l);
  const bucata = (fel, l, dir) => {
    const g = topeste(grup(l)), b = new T.Box3().setFromObject(g), mij = new T.Object3D();
    b.getCenter(mij.position);
    g.add(mij);
    return Object.assign(g, { fel, dir: new T.Vector3(...dir).normalize(), mij, mare: b.getSize(new T.Vector3()).length() / 2 });
  };
  const piese = Object.keys(INTREG[d.id]).flatMap((fel) => {
    const dir = IESE[d.id][fel];
    if (dir !== 'x2') return [bucata(fel, pe[fel], dir)];
    const parte = (o) => (cutie.setFromObject(o).getCenter(c), Math.sign(c.x));
    return [1, -1].map((s) => bucata(fel, pe[fel].filter((o) => parte(o) === s), [s, 0, 0]));
  });
  return { bloc: topeste(grup(pe.bloc)), piese };
}

export function intreg(A) {
  const { L, voce, indiciu, scena, rot } = A;
  let d = null, B = null, tot = null, intregul = null, puse = null, start = null, invarte = 0, scoase = [], loc = null;
  const ale = (fel) => B.piese.filter((p) => p.fel === fel), vizibile = () => B.piese.filter((p) => puse.has(p.fel) && !p.pleaca);
  // Bucata micșorată, cu mijlocul în mijloc, pentru tavă; la perechi ajunge una.
  function mica(fel) {
    const [p] = ale(fel), q = p.clone(), k = 0.5 / p.mare;
    q.visible = true;
    q.scale.setScalar(k);
    q.position.copy(p.mij.position).multiplyScalar(-k);
    q.traverse((o) => { o.castShadow = o.receiveShadow = false; });
    const g = grup(q);
    if (p.dir.z < -0.5 || p.dir.x < -0.5) g.rotation.y = p.dir.z < -0.5 ? Math.PI : Math.PI / 2; // cu fața spre noi
    return Object.assign(grup(g), { fel, mare: 0.52, muta: [0, 0], drept: true });
  }
  // Rândul de jos: ce s-a scos până acum.
  function peRaft(fel) {
    const n = Object.keys(INTREG[d.id]).length, i = scoase.length, m = mica(fel), k = 0.3;
    m.position.set(-0.86 + (i * 1.9) / (n - 1) + 0.03, -0.62, -3);
    m.rotation.set(0.3, -0.5, 0);
    m.scale.setScalar(0.01);
    L.masa.add(m);
    scoase.push(m);
    gsap.to(m.scale, { x: k, y: k, z: k, duration: 0.4, delay: 0.45, ease: 'back.out(1.6)', onStart: sunet.cioc });
  }
  const afara = (p, v) => { p.position.copy(p.dir).multiplyScalar(v * DEPARTE); };
  function scoate(fel) {
    if (A.stare !== 'demonteaza') return;
    const libere = seScot(d.id, puse);
    if (!libere.includes(fel)) {
      // Se zbate, dar o țin altele: acelea tremură, ca să se vadă care sunt deasupra.
      sunet.scartie();
      voce.spune('desfa-tinuta', false);
      const tin = INTREG[d.id][fel].filter((q) => puse.has(q));
      [fel, ...tin].flatMap(ale).forEach((p) => { if (!gsap.isTweening(p.position)) gsap.fromTo(p.position, { x: 0, y: 0, z: 0 }, { x: p.dir.x * 0.07, y: p.dir.y * 0.07, z: p.dir.z * 0.07, duration: 0.09, delay: p.fel === fel ? 0 : 0.35, repeat: 5, yoyo: true }); });
      indiciu().asteapta();
      return;
    }
    puse.delete(fel);
    sunet.pistol();
    ale(fel).forEach((p) => {
      gsap.killTweensOf(p.position);
      p.position.set(0, 0, 0);
      const t = { v: 0 };
      gsap.to(t, { v: 1, duration: 0.65, ease: 'power2.in', onUpdate: () => afara(p, t.v), onComplete: () => { p.visible = false; } });
      gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, delay: 0.42 });
    });
    peRaft(fel);
    if (puse.size) { indiciu().asteapta(); return; }
    A.sta();
    raspunsBun();
    gsap.delayedCall(1.6, () => {
      scoase.forEach((m, i) => gsap.to(m.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: i * 0.05, onComplete: () => m.removeFromParent() }));
      gsap.delayedCall(0.8, alege);
    });
  }
  function alege() {
    if (!loc) {
      loc = Object.assign(new T.Group(), { raza: 0.6, gol: true, lumina: inelul(0.5) });
      loc.position.set(0, 1.5, 1.5);
      scena.add(loc);
      gsap.to(L.tinta, { y: 1.42, duration: 0.8 });
      gsap.to(rot, { y: spreNoi([0, 0, 1], rot.y) + 0.45, duration: 0.8, ease: 'power2.inOut' });
    }
    loc.bune = sePun(d.id, puse);
    A.ofera(loc, deAles(d.id, puse), 'desfa-intreg', mica);
  }

  return {
    motor(q) {
      d = q;
      const m = motor(d, []);
      intregul = m.tot;
      B = bucatile(d, m.locuri);
      puse = new Set(Object.keys(INTREG[d.id]));
      tot = grup(intregul); // dintr-o bucată, cât mai sunt mașinile pe ecran
      return { tot, locuri: [], rot: { y: { sport: 0.6, berlina: 0.35, otel: 0.6 }[d.id], x: 0.32 } };
    },
    incepe() {
      const o = A.masina();
      gsap.to(L.tinta, { y: 1.62, duration: 0.6 }); // ventilatorul boxerului să nu intre sub balon
      gsap.to(o.position, { x: -7, duration: 0.6, onComplete() { o.visible = false; tot.clear(); tot.add(B.bloc, ...B.piese); A.cere('demonteaza', 'desfa-tot'); } });
    },
    // Bucata aleasă intră pe drumul pe care a ieșit; motorul se întoarce cu partea ei spre noi.
    pusa(p) {
      p.visible = false;
      puse.add(p.fel);
      raspunsBun();
      A.stare = 'asteapta';
      const l = ale(p.fel), { x, y, z } = l[0].dir;
      if (Math.abs(y) < 0.9) gsap.to(rot, { y: spreNoi([x, y, z], rot.y) + (l.length > 1 ? 1.1 : 0.5), duration: 0.6, ease: 'power2.inOut' });
      gsap.delayedCall(0.25, () => l.forEach((b) => {
        b.visible = true;
        b.scale.setScalar(1);
        const t = { v: 1 };
        afara(b, 1);
        gsap.to(t, { v: 0, duration: 0.75, ease: 'power2.inOut', onUpdate: () => afara(b, t.v) });
      }));
      gsap.delayedCall(1.05, () => {
        sunet.pistol();
        if (puse.size < Object.keys(INTREG[d.id]).length) { alege(); return; }
        // Întreg: de aici îl desenăm dintr-o bucată, ca la celelalte runde.
        tot.clear();
        tot.add(intregul);
        A.porneste();
      });
      return true;
    },
    cadru(s) {
      // Se întoarce încet singur, ca să se vadă și ce e în spate; sub deget stă.
      if (A.stare === 'demonteaza' && !start) { invarte = Math.min(0.32, invarte + s * 0.3); rot.y += invarte * s; } else invarte = 0;
    },
    jos(e) {
      if (A.stare !== 'demonteaza') return;
      const l = vizibile();
      let p = L.ceAtinge(e, l);
      // O piesă liberă de sub deget trece înaintea celei ținute din fața ei: mâna arată spre mijlocul piesei libere.
      const libere = seScot(d.id, puse), langa = (din) => { const m = L.ceAtinge(e, din.map((q) => q.mij), 90, true); return m && din.find((q) => q.mij === m); };
      if (!p || !libere.includes(p.fel)) p = langa(l.filter((q) => libere.includes(q.fel))) ?? p ?? langa(l);
      start = { p, x: e.clientX };
      if (p) sunet.ia();
    },
    misca(e) {
      if (!start || start.p) return;
      rot.y += ((e.clientX - start.x) / innerWidth) * 7;
      start.x = e.clientX;
    },
    sus(e, miscat, intrerupt) {
      const s = start;
      start = null;
      if (s?.p && !intrerupt) scoate(s.p.fel);
    },
    arata() {
      if (A.stare !== 'demonteaza') return;
      const l = seScot(d.id, puse).flatMap(ale), ochi = L.ochi.position, v = new T.Vector3();
      const [p] = l.sort((a, b) => a.mij.getWorldPosition(v).distanceTo(ochi) - b.mij.getWorldPosition(v).distanceTo(ochi)), de = L.peEcran(p.mij), la = L.peEcran(p.localToWorld(p.mij.position.clone().addScaledVector(p.dir, 0.8)));
      arataMana(de, la);
    },
    pas() { if (A.stare === 'demonteaza') { start = null; scoate(seScot(d.id, puse)[0]); } },
    proba: () => ({ puse: [...puse], libere: seScot(d.id, puse), puncte: vizibile().map((p) => ({ fel: p.fel, ...L.peEcran(p.mij) })) }),
  };
}
