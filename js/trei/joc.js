// „Desfă motorul”, runda 1: alegi mașina, rotești motorul, găsești locul gol și pui piesa.
import { creeazaLumea } from './lume.js';
import { MASINI, INCLINARE, vedem, spreNoi } from './date.js';
import { motor, PIESE } from './motoare.js';
import { MODELE, LOC_MOTOR } from './masini.js';
import { M, cilindru, grup } from './unelte.js';
import { amesteca } from '../logica.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';

const TAP = 10, MASA_Z = -3, TAVI = [-0.84, 0, 0.84], TAVA_Y = -0.53, MIC = 0.5, STRALUCIRE = '#ffb020';
// Pe tavă, piesele se văd cam la fel de mari și stau pe mijloc.
const MARIME = { ventilator: 0.68, filtru: 0.9, bujie: 0.95, cablu: 0.8 }, MUTA = { cablu: [0.09, 0.08], filtru: [0.05, 0.06], bujie: [0.07, 0.07] };

export function porneste(svg, panza, { voce, gata }) {
  const L = creeazaLumea(svg, panza), { T, scena, masa, ochi, tinta } = L;
  const suport = new T.Group(), rotitor = new T.Group();
  suport.position.set(0, 1.45, 0);
  suport.add(rotitor);
  scena.add(suport);
  let stare = 'asteapta', ales = null, m = null, lista = [], tras = null, stins = null, merge = 0, vazut = 0;
  const rot = { y: 0, x: 0 }, viteza = { y: 0 };

  // ---- mașinile ----
  const masini = amesteca(MASINI).map((d, i) => {
    const g = grup(MODELE[d.id]()), talpa = cilindru(1.12, 0.1, M.tava, [0, 0.05, 0], 'y', 1.08, 64), tot = grup(talpa, g);
    g.position.y = 0.1;
    g.scale.setScalar(0.5);
    tot.position.set((i - 1) * 2.36, 0, 0.4);
    g.rotation.y = -0.6;
    scena.add(tot);
    return Object.assign(tot, { d, g });
  });

  // Ce e sub deget se luminează; pe calculator, și la trecerea cursorului.
  function lumineaza(o) {
    if (o === stins?.o) return;
    stins?.refa();
    stins = null;
    if (!o) return;
    const vechi = [];
    o.traverse((q) => { if (q.material?.emissive) { vechi.push([q, q.material]); q.material = q.material.clone(); q.material.emissive.set(STRALUCIRE); q.material.emissiveIntensity = 0.28; } });
    stins = { o, refa: () => vechi.forEach(([q, mat]) => { q.material.dispose(); q.material = mat; }) };
  }

  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    if (stare === 'alege') masini.forEach((o) => { o.g.rotation.y += s * 0.35; });
    if (m) {
      if (stare === 'cauta' && !tras) { rot.y += viteza.y * s; viteza.y *= Math.exp(-3.5 * s); }
      rotitor.rotation.y = rot.y;
      suport.rotation.x = rot.x;
      m.lumina.material.opacity = 0.55 + 0.4 * Math.sin(timp * 6);
      if (stare === 'cauta') {
        vazut = vedem(ales.d.normala, rot.y, rot.x) > 0.62 && !tras ? vazut + s : 0;
        if (vazut > 0.25) gasit();
      }
      if (merge) {
        m.tot.traverse((o) => { const i = o.userData.invarte; if (i) o.rotation[i.axa] += i.viteza * merge * s; });
        m.tot.position.set(Math.sin(timp * 71) * 0.008 * merge, Math.sin(timp * 83) * 0.012 * merge, 0);
        sunet.bucla(ales.d.electric ? 'electric' : 'motor', merge);
      }
    }
    L.deseneaza();
  }

  function cere(nou, id) { stare = nou; voce.spune(id); indiciu.asteapta(); }

  // ---- 1. alegi mașina ----
  function alege(o) {
    if (stare !== 'alege') return;
    stare = 'asteapta';
    indiciu.opreste();
    lumineaza(null);
    ales = o;
    sunet.prinde();
    if (o.d.electric) sunet.lumina(); else sunet.claxon();
    masini.filter((q) => q !== o).forEach((q) => gsap.to(q.position, { x: q.position.x < o.position.x ? -9 : 9, duration: 0.7, ease: 'power2.in', onComplete: () => { q.visible = false; } }));
    m = motor(o.d);
    rotitor.add(m.tot);
    rot.y = o.d.start;
    m.tot.scale.setScalar(0.01);
    gsap.to(o.g.rotation, { y: -0.35, duration: 0.8 });
    gsap.to(o.position, { x: -2.9, z: -3.2, duration: 0.9, delay: 0.3, ease: 'power2.inOut' });
    gsap.to(m.tot.scale, { x: 1, y: 1, z: 1, duration: 0.7, delay: 0.7, ease: 'back.out(1.5)', onStart: sunet.sus, onComplete: () => cere('cauta', 'desfa-cauta') });
    gsap.to(ochi.position, { z: 8.2, duration: 1, delay: 0.3, ease: 'power2.inOut' });
    gsap.to(tinta, { y: 1.35, duration: 1, delay: 0.3 });
  }

  // ---- 2. rotești până se vede locul gol ----
  function gasit() {
    stare = 'asteapta';
    indiciu.opreste();
    viteza.y = 0;
    sunet.lumina();
    const [x, y] = ales.d.loc;
    gsap.to(rot, { y: spreNoi(ales.d.normala, rot.y) + 0.22, x: 0.1, duration: 0.7, ease: 'power2.inOut' });
    // Camera se apropie singură: copilul nu are nevoie de două degete.
    gsap.to(ochi.position, { x: -x * 0.6, y: 1.9 + y * 0.35, z: ales.d.id === 'sport' ? 8.6 : 7, duration: 0.9, ease: 'power2.inOut' });
    gsap.to(tinta, { x: -x * 0.6, y: (ales.d.id === 'sport' ? 0.55 : 0.85) + y * 0.5, duration: 0.9, ease: 'power2.inOut', onComplete: ofera });
  }
  function ofera() {
    lista = amesteca([ales.d.buna, ...ales.d.altele]).map((fel, i) => {
      const p = grup(PIESE[fel]()), tava = cilindru(0.265, 0.02, M.tava, [TAVI[i] * 1.13, TAVA_Y * 1.13, MASA_Z - 0.4], 'z', 0.265, 48);
      p.rotation.set(0.25, -0.5, 0);
      p.position.set(TAVI[i] + (MUTA[fel]?.[0] ?? 0), TAVA_Y + (MUTA[fel]?.[1] ?? 0), MASA_Z);
      const s = MIC * MARIME[fel];
      for (const o of [tava, p]) o.traverse((q) => { q.castShadow = q.receiveShadow = false; });
      Object.assign(p, { fel, tava, acasa: p.position.clone(), s, unghi: p.quaternion.clone() });
      p.scale.setScalar(0.01);
      masa.add(tava, p);
      gsap.to(p.scale, { x: s, y: s, z: s, duration: 0.4, delay: i * 0.12, ease: 'back.out(1.6)', onStart: sunet.ia });
      return p;
    });
    cere('potriveste', 'desfa-piesa');
  }

  // ---- 3. pui piesa ----
  // Din mână până la mufă, urmărind și felul în care e întors motorul.
  function zboara(p, dupa) {
    m.loc.attach(p);
    const de = p.position.clone(), q0 = p.quaternion.clone(), s0 = p.scale.x, t = { v: 0 }, zero = new T.Quaternion(), fata = new T.Vector3(0, 0, 0.55);
    gsap.to(t, {
      v: 1, duration: 0.5, ease: 'power2.inOut',
      onUpdate() { p.position.lerpVectors(de, fata, t.v); p.quaternion.slerpQuaternions(q0, zero, t.v); p.scale.setScalar(s0 + (1 - s0) * t.v); },
      onComplete: dupa,
    });
  }
  function inapoi(p) {
    masa.attach(p);
    gsap.to(p.position, { x: p.acasa.x, y: p.acasa.y, z: p.acasa.z, duration: 0.5, ease: 'back.out(1.3)' });
    gsap.to(p.scale, { x: p.s, y: p.s, z: p.s, duration: 0.4 });
    const q0 = p.quaternion.clone(), t = { v: 0 };
    gsap.to(t, { v: 1, duration: 0.4, onUpdate: () => p.quaternion.slerpQuaternions(q0, p.unghi, t.v) });
  }
  function incearca(p) {
    if (stare !== 'potriveste') return;
    stare = 'asteapta';
    indiciu.opreste();
    lumineaza(null);
    gsap.killTweensOf(p.position);
    zboara(p, () => {
      if (p.fel !== ales.d.buna) {
        // Împinge, nu intră, sare înapoi.
        sunet.scartie();
        gsap.timeline().to(p.position, { z: 0.3, duration: 0.16, yoyo: true, repeat: 3, ease: 'power1.inOut' })
          .to(p.rotation, { z: 0.5, duration: 0.12, yoyo: true, repeat: 3 }, 0)
          .call(() => { sunet.boing(); inapoi(p); voce.spune('desfa-nu', false); })
          .call(() => { stare = 'potriveste'; indiciu.asteapta(); }, null, '+=0.9');
        return;
      }
      sunet.pistol();
      gsap.to(p.rotation, { z: -Math.PI * 2, duration: 0.7, ease: 'power2.out' });
      gsap.to(p.position, { z: 0, duration: 0.7, ease: 'power2.in', onComplete: porneste3d });
    });
  }

  // ---- 4. motorul pornește și intră în mașină ----
  function porneste3d() {
    sunet.prinde();
    m.lumina.visible = false;
    lista.forEach((p) => { for (const o of p.fel === ales.d.buna ? [p.tava] : [p.tava, p]) gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => { o.visible = false; } }); });
    gsap.to(ochi.position, { x: 0, y: 2.3, z: 8.8, duration: 0.9, delay: 0.3, ease: 'power2.inOut' });
    gsap.to(tinta, { x: 0, y: 1.2, duration: 0.9, delay: 0.3 });
    gsap.delayedCall(0.6, () => { if (!ales.d.electric) sunet.porneste(); voce.spune('desfa-merge', false); });
    const g = { v: 0 };
    gsap.to(g, { v: 1, duration: 1.6, delay: 0.9, ease: 'power1.in', onUpdate: () => { merge = g.v; } });
    gsap.to(rot, { y: rot.y + 2 * Math.PI, x: 0.1, duration: 3, delay: 0.9, ease: 'power1.inOut', onComplete: inMasina });
  }
  function inMasina() {
    const o = ales, sarit = { v: 0 };
    gsap.to(o.position, { x: 0, z: 0, duration: 0.9, ease: 'power2.inOut' });
    gsap.to(o.g.scale, { x: 0.95, y: 0.95, z: 0.95, duration: 0.9 });
    gsap.to(o.children[0].scale, { x: 1.9, z: 1.9, duration: 0.9 });
    gsap.to(suport.position, { y: 3.1, duration: 0.7, ease: 'power2.out' });
    gsap.to(suport.scale, { x: 0.45, y: 0.45, z: 0.45, duration: 0.8 });
    gsap.delayedCall(1, () => {
      const la = o.g.localToWorld(new T.Vector3(...LOC_MOTOR[o.d.id])), de = suport.position.clone();
      gsap.to(suport.scale, { x: 0.05, y: 0.05, z: 0.05, duration: 0.7, ease: 'power2.in' });
      gsap.to(sarit, {
        v: 1, duration: 0.7, ease: 'power2.in',
        onUpdate() { suport.position.lerpVectors(de, la, sarit.v); },
        onComplete() {
          suport.visible = false;
          sunet.buf();
          gsap.fromTo(o.g.scale, { y: 0.78 }, { y: 0.95, duration: 0.8, ease: 'elastic.out(1.1, 0.35)' });
          voce.spune(`desfa-gata-${o.d.id}`, false);
          gsap.delayedCall(1.6, pleaca);
        },
      });
    });
  }
  function pleaca() {
    const o = ales, x0 = o.position.x;
    if (o.d.electric) sunet.sus(); else sunet.vruum();
    gsap.to(o.g.rotation, { y: 0, duration: 0.6, ease: 'power2.inOut' });
    o.children[0].visible = false;
    gsap.to(o.g.position, { y: 0, duration: 0.3 });
    gsap.to(o.position, {
      x: 11, duration: 2, delay: 0.5, ease: 'power2.in',
      onUpdate() { o.g.traverse((q) => { if (q.userData.roata) q.rotation.z = -(o.position.x - x0) / (q.userData.roata * 0.95); }); },
      onComplete: gata,
    });
  }

  // ---- degetul ----
  let start = null;
  const sfertDeTura = () => { indiciu.atins(); sunet.clic(); gsap.to(rot, { y: rot.y + Math.PI / 2, duration: 0.6, ease: 'power2.inOut', overwrite: true }); };
  svg.onpointerdown = (e) => {
    indiciu.atins();
    if (start || !e.isPrimary) return;
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, t: e.timeStamp, miscat: false };
    if (stare === 'alege') lumineaza(L.ceAtinge(e, masini, 150));
    if (stare === 'cauta') { gsap.killTweensOf(rot); viteza.y = 0; tras = 'motor'; }
    if (stare === 'potriveste') {
      const p = L.ceAtinge(e, lista, 110);
      if (p) { tras = p; sunet.ia(); lumineaza(p); gsap.killTweensOf(p.position); }
    }
  };
  svg.onpointermove = (e) => {
    if (!start) { if (e.pointerType === 'mouse') lumineaza(stare === 'alege' ? L.ceAtinge(e, masini) : stare === 'potriveste' ? L.ceAtinge(e, lista) : null); return; }
    if (e.pointerId !== start.id) return;
    start.miscat ||= Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP;
    if (!start.miscat) return;
    if (tras === 'motor' && stare === 'cauta') {
      const dx = (e.clientX - start.px) / innerWidth, dt = Math.max(8, e.timeStamp - start.t);
      rot.y += dx * 7;
      rot.x = Math.max(-INCLINARE, Math.min(INCLINARE, rot.x + ((e.clientY - (start.py ?? start.y)) / innerHeight) * 2));
      viteza.y = Math.max(-5, Math.min(5, (dx * 7000) / dt));
      if (Math.abs(rot.y - (start.auzit ?? rot.y)) > 0.35 || start.auzit === undefined) { start.auzit = rot.y; sunet.cioc(); }
    } else if (tras?.isObject3D) {
      const q = L.peMasa(e, MASA_Z + 0.2);
      tras.position.set(q.x, q.y, MASA_Z + 0.2);
    }
    Object.assign(start, { px: e.clientX, py: e.clientY, t: e.timeStamp });
  };
  const lasa = (e) => {
    if (!start || e.pointerId !== start.id) return;
    const { miscat } = start, p = tras, intrerupt = e.type === 'pointercancel';
    start = tras = null;
    if (stare === 'alege') { const o = L.ceAtinge(e, masini, 150); lumineaza(null); if (o && !intrerupt) alege(o); return; }
    if (p === 'motor') { if (!miscat && !intrerupt && stare === 'cauta') sfertDeTura(); return; }
    if (!p) return;
    lumineaza(null);
    const a = L.peEcran(p), b = L.peEcran(m.loc);
    if (!intrerupt && (!miscat || Math.hypot(a.x - b.x, a.y - b.y) < 190)) incearca(p); else inapoi(p);
  };
  svg.onpointerup = svg.onpointercancel = lasa;

  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      if (stare === 'alege') arataMana(L.peEcran(masini[Math.floor(Math.random() * 3)]));
      else if (stare === 'cauta') arataMana({ x: 380, y: 380 }, { x: 760, y: 380 });
      else if (stare === 'potriveste') arataMana(L.peEcran(lista[Math.floor(Math.random() * lista.length)]), L.peEcran(m.loc));
    },
  });

  gsap.ticker.add(cadru);
  masini.forEach((o, i) => gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: i * 0.12, ease: 'back.out(1.5)' }));
  cere('alege', 'desfa-alege');

  return {
    pas() {
      if (stare === 'alege') alege(masini[1]);
      else if (stare === 'cauta') { gsap.to(rot, { y: spreNoi(ales.d.normala, rot.y), duration: 0.8, overwrite: true }); }
      else if (stare === 'potriveste') incearca(lista.find((p) => p.fel === ales.d.buna));
    },
    opreste() {
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      lumineaza(null);
      svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
      L.inchide();
    },
    // Pentru probe automate.
    stare: () => ({ stare, rot: { ...rot }, masini: masini.map((o) => ({ id: o.d.id, ...L.peEcran(o) })), piese: stare === 'potriveste' ? lista.map((p) => ({ fel: p.fel, buna: p.fel === ales.d.buna, ...L.peEcran(p) })) : [], loc: m && L.peEcran(m.loc) }),
  };
}
