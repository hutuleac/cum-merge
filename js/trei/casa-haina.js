// Etapa 11: haina casei. Vata, plasa și tencuiala, în ordinea lor, apoi culoarea, întinsă cu rola.
import { T, S, grup, corp, cutie, cilindru, sir, topeste, prinde, mutaPiese, vino, zboara } from './santier.js';
import { stratHaina, interiorul, parchet } from './casa-interior.js';
import { ursul } from './casa-urs.js';
import { CASA, ETAJ, STREASINA, HAINA, CULORI_CASA, urmareHaina, vopseste } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), CERE = ['casa-frig', 'casa-vata', 'casa-tencuiala'];
const PIESE = {
  izolatie: () => topeste(grup(sir(4, (i) => cutie(1.5, 0.2, 0.95, S.vata, [(i % 2) * 0.06, 0.1 + i * 0.22, 0])))),
  plasa: () => { const r = 0.32; return topeste(grup(cilindru(r, 1.5, S.plasaH, [0, r, 0], 'x', r, 24), sir(7, (i) => corp(new T.TorusGeometry(r + 0.005, 0.014, 6, 24), S.albastru, [-0.66 + i * 0.22, r, 0], [0, Math.PI / 2, 0])), sir(8, (i) => { const u = (i * Math.PI) / 4; return cutie(1.5, 0.022, 0.022, S.albastru, [0, r + (r + 0.005) * Math.sin(u), (r + 0.005) * Math.cos(u)]); }))); },
  tencuiala: () => galeata(S.tencuiala),
};
const galeata = (m) => topeste(grup(cilindru(0.36, 0.7, S.tabla, [0, 0.35, 0], 'y', 0.44, 28), cilindru(0.4, 0.05, m, [0, 0.69, 0], 'y', 0.4, 28), corp(new T.TorusGeometry(0.43, 0.02, 8, 30, Math.PI), S.negru, [0, 0.7, 0], [0.5, 0, 0])));
// Culoarea aleasă ține minte până la mutare, și dacă jocul se închide.
const CHEIE = 'casa-culoare';
export const culoareaCasei = () => { try { return localStorage.getItem(CHEIE) ?? CULORI_CASA[0]; } catch { return CULORI_CASA[0]; } };
const tine = (c) => { try { localStorage.setItem(CHEIE, c); } catch { /* fără memorie, rămâne prima culoare */ } };

const W = CASA.l + 0.33, JOS = 0.12, H = STREASINA - 0.12 - JOS;

export function hainaCasei(A) {
  const { L, scena, bucati, voce, facut } = A, urs = ursul(), puse = [], taie = new T.Plane(V(0, -1, 0), JOS);
  let piese = [], tinte = [], pePus = null, cald = 0, ceas = 0, rola = null, stratul = null, desen = null, facute = null, tras = false;
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => tinte, pus: (p) => pePus(p), sus: 0.8, tavan: 6, perete: 3.4, rezerva: 110, aproape: 330 });
  L.cerul.vreme('frig');
  A.priveste([5.6, 5.6, 25], [0, 3.1, 0.6]);
  scena.add(urs, ...interiorul(false), ...interiorul(true), parchet(false), parchet(true));
  // Tencuiala de înăuntru le acoperă, iar becurile stinse ar costa degeaba.
  for (const o of [facut.tevi, facut.fire, facut.robinet, facut.lampi]) o.visible = false;
  urs.position.set(1.15, ETAJ + 0.25, 1.75);
  const fatada = new T.Group();
  fatada.position.set(0, 3, CASA.a / 2);
  scena.add(fatada);

  // Căldura care iese prin ziduri: pete portocalii care urcă.
  function caldura(s) {
    ceas += s;
    if (ceas < 0.09) return;
    ceas = 0;
    const lateral = Math.random() < 0.35, x = lateral ? CASA.l / 2 + 0.1 : (Math.random() - 0.5) * 6.4, z = lateral ? (Math.random() - 0.5) * 4 : CASA.a / 2 + 0.15;
    bucati.praf(V(x, 0.8 + Math.random() * 4.6, z), { cat: 2, raza: 0.25, marime: 1.05, culoare: '#ff5a1c', tare: 0.75, sus: 1.6, iute: 0.5, durata: 1.2 });
  }
  const tremura = () => { if (cald < 1) gsap.to(urs.rotation, { z: 0.05, duration: 0.05, repeat: 13, yoyo: true, onComplete: () => { urs.rotation.z = 0; } }); };

  // ---- a. straturile ----
  function straturile() {
    piese = amesteca(HAINA).map(({ id }, i) => { const o = grup(PIESE[id]()); o.add(prinde(1.8, 1.2, 1.3, [0, 0.45, 0])); return Object.assign(vino(scena, o, (i - 1) * 2.5, 0, 5.6, i, 1.15), { fel: id }); });
    tinte = [fatada];
    pePus = (p) => {
      A.sta();
      const ce = urmareHaina(p.fel, puse.length);
      zboara(p, V(0, 2.6, 3.7), 0.6, 1);
      gsap.delayedCall(0.7, () => {
        if (ce === 'bun') { imbraca(p); return; }
        sunet.poc();
        gsap.to(p.position, { y: 3.4, z: 2.9, duration: 0.25 });
        if (ce === 'cade') { gsap.timeline().to(p.rotation, { z: 0.35, duration: 0.5, delay: 0.3 }).to(p.position, { y: 0.1, z: 3.6, duration: 0.6, ease: 'bounce.out', onStart: sunet.scartie, onComplete: sunet.hihi }, 0.7); } else {
          // Tencuiala singură nu ține căldura: iese la fel de tare.
          gsap.to(p.rotation, { x: 0.7, duration: 0.4, delay: 0.2 });
          for (let i = 0; i < 40; i++) gsap.delayedCall(0.3 + i * 0.03, () => bucati.praf(V((Math.random() - 0.5) * 6, 0.8 + Math.random() * 4.5, CASA.a / 2 + 0.2), { cat: 3, raza: 0.3, marime: 1.3, culoare: '#ff5a1c', tare: 0.8, sus: 1.8, durata: 1.1 }));
          gsap.delayedCall(0.5, tremura);
        }
        gsap.delayedCall(1.9, () => { sunet.boing(); gsap.to(p.rotation, { x: 0, z: 0, duration: 0.3 }); muta.inapoi(p); A.cere('strat', ce === 'cade' ? 'casa-aluneca' : 'casa-iese', false); });
      });
    };
    A.cere('strat', CERE[0]);
  }
  // Stratul se întinde de jos în sus, pe toată casa.
  function imbraca(p) {
    const m = S[{ izolatie: 'vata', plasa: 'plasaH', tencuiala: 'tencuiala' }[p.fel]].clone(), o = stratHaina(p.fel, m), u = { y: JOS };
    m.clippingPlanes = [taie];
    taie.constant = JOS;
    p.pus = true;
    puse.push(p.fel);
    if (p.fel === 'tencuiala') o.fete.forEach((f) => { f.children[0].visible = false; });
    scena.add(o);
    gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.2, onComplete: () => A.sterge(p) });
    sunet.fas();
    gsap.to(u, { y: 8.3, duration: 2.1, ease: 'power1.inOut', onUpdate() {
      taie.constant = u.y;
      if (u.y < 6 && Math.random() < 0.5) bucati.praf(V((Math.random() - 0.5) * 7, u.y, CASA.a / 2 + 0.3), { cat: 2, raza: 0.3, marime: 0.6, tare: 0.35, culoare: p.fel === 'izolatie' ? '#f0dc8a' : '#e9e4d8' });
    }, onComplete() { m.clippingPlanes = null; m.needsUpdate = true; } });
    gsap.delayedCall(0.7, sunet.lemn); gsap.delayedCall(1.4, sunet.lemn);
    if (p.fel === 'izolatie') gsap.to({ k: 0 }, { k: 1, duration: 2, onUpdate() { cald = this.targets()[0].k; }, onComplete: () => urs.saluta() });
    gsap.delayedCall(2.3, () => {
      A.bine(V(0, 3.4, 3.2));
      if (puse.length < 3) { gsap.delayedCall(0.4, () => A.cere('strat', CERE[puse.length])); return; }
      stratul = o;
      o.fete.forEach((f) => { f.children[0].visible = true; });
      gsap.delayedCall(0.6, culorile);
    });
  }

  // ---- b. culoarea, la alegere ----
  function culorile() {
    L.cerul.vreme('zi', 2);
    piese = CULORI_CASA.map((c, i) => { const o = grup(galeata(new T.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0 }))); o.add(prinde(1.5, 1.4, 1.2, [0, 0.4, 0])); return Object.assign(vino(scena, o, (i - 2.5) * 1.75, 0, 5.6, i, 1.15), { fel: c }); });
    pePus = (p) => { A.sta(); sunet.pleosc(); p.pus = true; tine(p.fel); piese.forEach((o) => { if (o !== p) gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) }); }); zboara(p, V(-4.6, 0, 4.2), 0.6, 0.6); gsap.delayedCall(0.6, () => vopsitul(p.fel)); };
    A.cere('culoare', 'casa-culoare');
  }

  // ---- c. rola: culoarea apare unde trece degetul ----
  function vopsitul(culoare) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 200;
    const x = c.getContext('2d'), tex = new T.CanvasTexture(c), m = S.tencuiala.clone();
    x.fillStyle = '#000'; x.fillRect(0, 0, 256, 200);
    m.color.set(culoare); m.alphaMap = tex; m.alphaTest = 0.5;
    const f = stratul.fete[0], g = f.geometry.clone(), p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) uv.set([(p.getX(i) + W / 2) / W, (p.getY(i) - JOS) / H], i * 2);
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    const o = new T.Mesh(g, m);
    o.position.copy(f.position).add(V(0, 0, 0.012));
    o.receiveShadow = true;
    scena.add(o);
    facute = new Set();
    rola = grup(topeste(grup(cilindru(0.17, 1.1, new T.MeshStandardMaterial({ color: culoare, roughness: 0.7, metalness: 0 }), [0, 0, 0], 'x', 0.17, 20), cutie(0.05, 0.05, 0.4, S.tabla, [0.62, 0, 0.2]), cutie(0.66, 0.05, 0.05, S.tabla, [0.31, 0, 0.4]), cilindru(0.05, 0.7, S.rosu, [0, -0.35, 0.4], 'y', 0.05, 12))));
    rola.position.set(-2.8, 1, CASA.a / 2 + 0.4);
    scena.add(rola);
    gsap.from(rola.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, ease: 'back.out(2)' });
    // Pictează în jurul punctului; o atingere simplă face o dungă pe toată înălțimea.
    desen = (q, dunga) => {
      const u = (q.x + W / 2) / W, v = (q.y - JOS) / H, rl = 0.09, rh = dunga ? 1.2 : 0.11;
      x.fillStyle = '#fff';
      x.beginPath(); x.roundRect((u - rl) * 256, (1 - v - rh) * 200, 2 * rl * 256, 2 * rh * 200, 10); x.fill();
      tex.needsUpdate = true;
      const cat = vopseste(facute, u, v, { l: rl, h: rh });
      if (cat > 0.72) termina();
    };
    function termina() {
      A.sta();
      tras = false;
      x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 200); tex.needsUpdate = true;
      gsap.to(rola.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4 });
      // Celelalte trei fețe se colorează singure.
      const m2 = S.tencuiala.clone();
      stratul.fete.slice(1).forEach((q) => { q.material = m2; });
      const cu = new T.Color(culoare);
      gsap.to(m2.color, { r: cu.r, g: cu.g, b: cu.b, duration: 1.2 });
      A.bine(V(0, 3.4, 3.4));
      gsap.delayedCall(0.5, () => { A.priveste([10.5, 6.6, 22], [0, 3.1, 0], 2.6); urs.sare(); voce.spune('casa-colorata', false); });
      gsap.delayedCall(1.6, () => A.bravo('casa-colorata', 2.8));
    }
    A.cere('vopseste', 'casa-vopseste');
  }
  const peZid = (e) => { const q = L.peSol(e, -50, CASA.a / 2 + 0.4); return V(Math.max(-W / 2, Math.min(W / 2, q.x)), Math.max(JOS + 0.3, Math.min(JOS + H - 0.2, q.y)), CASA.a / 2 + 0.4); };

  gsap.delayedCall(0.6, straturile);
  gsap.to({}, { duration: 2.4, repeat: 30, onRepeat: tremura });
  return {
    cadru(s) { if (cald < 0.9) caldura(s); },
    jos(e) {
      if (A.stare !== 'vopseste') { muta.jos(e); return; }
      tras = { x: e.clientX, y: e.clientY, mult: false };
      gsap.killTweensOf(rola.position);
      rola.position.copy(peZid(e));
    },
    misca(e) {
      if (A.stare !== 'vopseste') { muta.misca(e); return; }
      if (!tras) return;
      tras.mult ||= Math.hypot(e.clientX - tras.x, e.clientY - tras.y) > 12;
      if (!tras.mult) return;
      const q = peZid(e), din = rola.position.clone(), n = Math.max(1, Math.ceil(din.distanceTo(q) / 0.4));
      rola.rotation.x += (q.y - din.y) * 2;
      for (let i = 1; i <= n && A.stare === 'vopseste'; i++) desen(din.clone().lerp(q, i / n));
      rola.position.copy(q);
      sunet.bucla('apa', 0.2);
    },
    sus(e) {
      if (A.stare !== 'vopseste') { muta.sus(e); return; }
      if (tras && !tras.mult && e.type !== 'pointercancel') { const q = rola.position; sunet.fas(); gsap.fromTo(q, { y: 0.6 }, { y: 5.4, duration: 0.35 }); desen(q.clone(), true); }
      tras = false;
    },
    arata(stare) {
      if (stare === 'vopseste') { const y = 1 + Math.random() * 3; arataMana(L.peEcran(V(-2.6, y, 2.9)), L.peEcran(V(2.6, y, 2.9))); return; }
      const p = piese.filter((o) => !o.pus), a = L.peEcran(p[Math.floor(Math.random() * p.length)]);
      if (stare === 'culoare') arataMana(a); else arataMana(a, L.peEcran(fatada));
    },
    pas(stare) { if (stare === 'vopseste') { for (let i = 0; i < 6 && A.stare === 'vopseste'; i++) desen(V((-0.5 + (i + 0.5) / 6) * W, 3, 0), true); } else pePus(piese.find((p) => !p.pus && (stare === 'culoare' || p.fel === HAINA[puse.length].id))); },
    proba: () => { const r = Math.random(); return { ...(A.stare === 'vopseste' && { gest: { ...L.peEcran(V(-3.2 + 6.4 * Math.random(), 1 + r * 4, 2.95)), la: L.peEcran(V(r < 0.5 ? 3.2 : -3.2, 1 + r * 4, 2.95)) } }), piese: piese.map((p) => ({ pus: !!p.pus, fel: p.fel, ...L.peEcran(p) })), tinte: tinte.map((t) => L.peEcran(t)) }; },
  };
}
