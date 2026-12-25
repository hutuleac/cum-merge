// Rundele 6 și 7 din „Desfă motorul”: motorul adevărat, făcut din sticlă, cu ce se mișcă înăuntru.
// 6: învârți manivela, apoi dai scânteia (sau curentul) și pornește. 7: un piston stă pe loc sau o bobină nu se aprinde; o găsești și o schimbi.
import { M, cilindru, rotunjit, inel, strunjit, grup, corp, sir, deJur, topeste } from './unelte.js';
import { motor, deSticla, pistonul, biela, bobinaj, PIESE } from './motoare.js';
import { INTERIOR, decalaje, spreNoi } from './date.js';
import * as T from '../../lib/three.min.js';
import { inaltimePiston, timp, rotit, unghiDeget } from '../cilindru.js';
import { arataMana, arataRotire } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import * as sunet from '../sunet.js';

const RAD = Math.PI / 180, GAZ = ['#8fd0ee', '#2f8fd0', '#ff8a2b', '#a9b3b6']; // trage, strânge, arde, scoate fum
const MANIVELA = { x: 566, y: 632 }, SCANTEI = 4, AUR = '#ffd23c';
const luminos = (culoare, plus) => new T.MeshBasicMaterial({ color: culoare, ...plus });
export const inelul = (r) => { const o = corp(new T.TorusGeometry(r, 0.03, 12, 40), luminos(AUR, { transparent: true, depthTest: false })); o.renderOrder = 5; o.castShadow = o.receiveShadow = o.visible = false; return o; };

// Arborele, bielele, pistoanele și gazul din cilindri. `pune(u)` așază totul pentru unghiul u al arborelui, în grade.
function cuPistoane({ cilindri, r, l, raza, gura, z, ...d }, stricat) {
  const tot = new T.Group(), dec = decalaje(d), baza = (c) => (c.parte > 0 ? 0 : 180);
  const pini = cilindri.map((c, i) => ({ z: c.z, a: (baza(c) + dec[i]) * RAD })).sort((a, b) => a.z - b.z);
  const capete = [z[0] - 0.4, ...pini.flatMap((p) => [p.z - 0.05, p.z + 0.05]), z[1] + 0.4];
  const arbore = topeste(grup(
    sir(capete.length / 2, (i) => { const a = capete[2 * i], b = capete[2 * i + 1]; return b - a > 0.03 ? cilindru(0.065, b - a, M.prelucrat, [0, 0, (a + b) / 2], 'z') : []; }),
    pini.map((p) => [cilindru(0.05, 0.12, M.prelucrat, [r * Math.cos(p.a), r * Math.sin(p.a), p.z], 'z'),
      [-0.055, 0.055].map((k) => rotunjit(r + 0.24, 0.15, 0.03, 0.012, M.otelInchis, [0.35 * r * Math.cos(p.a), 0.35 * r * Math.sin(p.a), p.z + k], [0, 0, p.a]))])));
  tot.add(arbore);
  const piese = cilindri.map((c, i) => {
    const g = new T.Group(), rau = i === stricat; // +z al grupului = încotro împinge pistonul
    g.position.z = c.z;
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(c.parte, 0, 0));
    const piston = topeste(grup(pistonul(raza, l, true))), tija = topeste(grup(biela(l)));
    const gaz = corp(new T.CylinderGeometry(raza * 0.93, raza * 0.93, 1, 32), new T.MeshStandardMaterial({ roughness: 0.6, transparent: true, opacity: 0.8 }), [0, 0, 0], [Math.PI / 2, 0, 0]);
    gaz.castShadow = false;
    gaz.renderOrder = 1;
    const bujie = topeste(grup(strunjit([[0, 0], [0.03, 0], [0.03, 0.09], [0.065, 0.09], [0.065, 0.16], [0.042, 0.17], [0.042, 0.32], [0, 0.33]], M.portelan, [0, 0, gura[1] - 0.05], 'z', 20)));
    const scanteie = corp(new T.SphereGeometry(0.09, 12, 8), luminos('#fff27a'), [0, 0, gura[1] - 0.07]);
    scanteie.visible = scanteie.castShadow = false;
    const lumina = inelul(0.15);
    lumina.position.z = gura[1] + 0.2;
    g.add(piston, tija, gaz, bujie, scanteie, lumina);
    tot.add(g);
    return { g, piston, tija, gaz, bujie, scanteie, lumina, d: dec[i], rau, semn: c.parte };
  });
  const loc = new T.Group(); // unde se prinde pistonul nou
  return {
    tot, piese, loc,
    pas: 120,
    tinta: (u) => piese.findIndex((p) => (((Math.round(u + p.d) - 360) % 720) + 720) % 720 === 0),
    pune(u) {
      arbore.rotation.z = u * RAD;
      for (const p of piese) {
        // Cu biela ruptă, pistonul rămâne înțepenit sus, iar ciotul se învârte cu arborele.
        const f = p.rau ? 0 : u + p.d, sus = inaltimePiston(f, r, l), a = (u + p.d) * RAD, lateral = p.semn * r * Math.sin(a), k = p.rau ? 0.5 : 1;
        p.piston.position.z = sus;
        p.tija.rotation.x = Math.asin(lateral / l);
        p.tija.scale.z = k;
        p.tija.position.set(0, lateral * (1 - k), r * Math.cos(a) + k * Math.sqrt(l * l - lateral * lateral));
        const sub = sus + 0.15, h = Math.max(0.01, gura[1] - sub);
        p.gaz.visible = !p.rau;
        p.gaz.scale.y = h;
        p.gaz.position.z = sub + h / 2;
        // `mut`: cilindrul fără scânteie; benzina lui nu arde, deci gazul rămâne albastru.
        p.gaz.material.color.set(GAZ[p.mut ? Math.min(1, timp(f)) : timp(f)]);
      }
    },
    fulgera(i) { const s = piese[i].scanteie; s.visible = true; gsap.delayedCall(0.13, () => { s.visible = false; }); },
  };
}

// Rotorul cu magneți, bobinele din jur și roțile dințate care duc mișcarea la roți.
// `rupta`: roata dințată din mijloc și-a pierdut dinții, deci nu mai duce mișcarea mai departe.
function cuBobine({ bobine }, stricat, mut = -1) {
  const tot = new T.Group(), MIJ = -0.28;
  let rupta = mut >= 0;
  const dintata = (r, lat, x, y, z) => { const g = topeste(grup(cilindru(r - 0.02, lat, M.otelInchis, [0, 0, 0], 'x', r - 0.02, 40), deJur(Math.round(r * 90), r, (a, b, t) => rotunjit(lat, 0.04, 0.026, 0.006, M.prelucrat, [0, a, b], [t, 0, 0])), cilindru(0.05, 0.16, M.prelucrat, [0, 0, 0], 'x'))); g.position.set(x, y, z); return g; };
  const rotor = topeste(grup(cilindru(0.33, 0.9, M.otelInchis, [MIJ, 0, 0], 'x', 0.33, 48), cilindru(0.09, 1.7, M.prelucrat, [-0.1, 0, 0], 'x'),
    sir(4, (i) => { const a = (i * Math.PI) / 2; return rotunjit(0.94, 0.09, 0.3, 0.03, i % 2 ? M.albastru : M.rosu, [MIJ, 0.29 * Math.cos(a), 0.29 * Math.sin(a)], [a, 0, 0]); })));
  // 0,13 + 0,26 și 0,12 + 0,27 dau aceeași distanță între axe: 0,39.
  const mica = dintata(0.13, 0.1, 0.5, 0, 0), a = Math.atan2(0.38, 0.1), my = 0.39 * Math.cos(a), mz = 0.39 * Math.sin(a), mare = dintata(0.26, 0.1, 0.5, my, mz), mica2 = dintata(0.12, 0.1, 0.68, my, mz), osie = dintata(0.27, 0.1, 0.68, 0, 0);
  tot.add(rotor, mica, mare, mica2, osie);
  // Cea ruptă: aceeași roată, cu câțiva dinți rămași și o bucată lipsă.
  const stricata = topeste(grup(strunjit([[0.05, -0.05], [0.2, -0.05], [0.2, 0.05], [0.05, 0.05], [0.05, -0.05]], M.rugina, [0, 0, 0], 'x', 40), sir(7, (i) => { const t = 0.4 + i * 0.27; return rotunjit(0.1, 0.05 + (i % 3) * 0.02, 0.03, 0.006, M.rugina, [0, 0.21 * Math.cos(t), 0.21 * Math.sin(t)], [t, 0, 0]); }), cilindru(0.05, 0.16, M.prelucrat, [0, 0, 0], 'x')));
  stricata.position.copy(mare.position);
  stricata.visible = rupta;
  mare.visible = !rupta;
  tot.add(stricata);
  const lumina2 = inelul(0.34);
  lumina2.position.copy(mare.position).x += 0.1;
  tot.add(lumina2);
  const piese = sir(bobine, (i) => {
    const t = (i * 2 * Math.PI) / bobine, g = new T.Group(), cupru = M.cupru.clone(), b = topeste(grup(bobinaj(0.95, cupru)));
    // +z al grupului privește spre afară, iar bobina stă de-a lungul motorului.
    g.position.set(MIJ, 0, 0);
    const spre = new T.Vector3(0, Math.cos(t), Math.sin(t));
    g.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), spre);
    b.position.z = 0.47;
    // Bobina are lungimea pe y; o întoarcem de-a lungul arborelui.
    const x = new T.Vector3(1, 0, 0).applyQuaternion(g.quaternion.clone().invert());
    b.rotation.z = Math.atan2(-x.x, x.y);
    const lumina = inelul(0.2);
    lumina.position.set(x.x * -0.56, x.y * -0.56, 0.47);
    lumina.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), x);
    if (i === stricat) cupru.color.set('#4b3a30');
    g.add(b, lumina);
    tot.add(g);
    return { g, piston: b, lumina, cupru, rau: i === stricat, mijloc: 0.47, unghi: b.rotation.z };
  });
  return {
    tot, piese, loc: new T.Group(), roti: [osie, mare, mica], stricata, lumina2, mare,
    get rupta() { return rupta; }, repara() { rupta = false; mare.visible = true; stricata.visible = false; },
    pas: 360 / bobine,
    tinta: (u) => ((Math.round(u / (360 / bobine)) + 1) % bobine),
    pune(u) {
      rotor.rotation.x = mica.rotation.x = u * RAD;
      if (rupta) return;
      mare.rotation.x = mica2.rotation.x = -(u * RAD) / 2;
      osie.rotation.x = (u * RAD) / 4.5;
    },
    // Curentul trece prin bobina i; -1 = prin niciuna.
    aprinde(i) { piese.forEach((p, k) => { const da = k === i && !p.rau; p.cupru.emissive.set(da ? '#ffb020' : '#000000'); p.cupru.emissiveIntensity = da ? 1.3 : 0; }); },
  };
}

// A: ce primește de la joc (vezi `joc.js`).
// `doua` (runda 15): după primul defect vine al doilea, de alt fel: o bujie fără scânteie sau o roată dințată ruptă.
export function interior(A, { defect, doua }) {
  const { svg, L, voce, indiciu } = A;
  let I = null, d = null, electric = false, u = 0, stricat = -1, gresite = 0, date = 0, tinta = -1, ultim = 0, singur = 0, tuse = 0, mut = -1, alDoilea = false;
  const roti = []; // ce se învârte la motorul de sticlă

  function pune() {
    I.pune(u);
    for (const o of roti) if (!I.rupta || o.userData.invarte.axa !== 'x') o.rotation[o.userData.invarte.axa] = u * RAD * (electric ? Math.sign(o.userData.invarte.viteza) / 4.5 : o.userData.invarte.viteza / 9);
    const k = Math.floor(u / I.pas);
    if (k === ultim) return;
    ultim = k;
    if (electric) { if (tinta < 0) I.aprinde((((k + 1) % 6) + 6) % 6); return; }
    // Scânteile vin la timpul lor, când motorul merge singur.
    const i = singur ? I.tinta(k * I.pas) : -1;
    if (i >= 0 && !I.piese[i].rau && !I.piese[i].mut) I.fulgera(i);
  }

  // ---- runda 6 ----
  const roata = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  function arataManivela() {
    roata.setAttribute('transform', `translate(${MANIVELA.x} ${MANIVELA.y})`);
    roata.innerHTML = `<g data-m><circle r="70" fill="#e2402f" stroke="#b7c0c4" stroke-width="14"/><circle r="20" fill="#6d787d"/><circle cy="-42" r="19" fill="#ffd23c" stroke="#23404a" stroke-width="5"/></g>`;
    svg.querySelector('#mana').before(roata);
    gsap.from(roata.firstChild, { scale: 0, svgOrigin: '0 0', duration: 0.4, ease: 'back.out(1.6)' });
  }
  const intoarce = () => roata.firstChild.setAttribute('transform', `rotate(${u})`);
  function invartit(du) {
    if (A.stare !== 'invarte') return;
    const inainte = Math.floor(u / 90);
    u += du;
    pune();
    intoarce();
    if (Math.floor(u / 90) !== inainte) sunet.cioc();
    if (u < 720) return;
    A.sta();
    u = 720;
    pune();
    gsap.to(roata, { autoAlpha: 0, duration: 0.3, onComplete: () => roata.remove() });
    gsap.delayedCall(0.7, laScanteie);
  }
  let seInvarte = null;
  const jumatate = () => {
    if (A.stare !== 'invarte' || seInvarte?.isActive()) return;
    const t = { v: 0 };
    let v = 0;
    seInvarte = gsap.to(t, { v: 180, duration: 0.8, ease: 'power1.inOut', onUpdate() { const pas = t.v - v; v = t.v; invartit(pas); } });
  };
  function arataTinta(i) {
    tinta = i;
    I.piese.forEach((p, k) => { p.lumina.visible = k === i; });
    if (electric && i >= 0) I.aprinde(i);
  }
  function laScanteie() {
    arataTinta(I.tinta(u));
    A.cere('scanteie', electric ? 'desfa-curent' : 'desfa-scanteie');
  }
  function daScanteie(i) {
    if (A.stare !== 'scanteie' || i < 0) return;
    if (i !== tinta) { sunet.fas(); salta(i); indiciu().asteapta(); return; }
    A.stare = 'asteapta';
    indiciu().opreste();
    if (electric) sunet.zap(); else { sunet.poc(); I.fulgera(i); }
    date++;
    I.piese[i].lumina.visible = false;
    const t = { u };
    // Un pic peste punctul mort, ca benzina să ardă în cilindrul lovit.
    gsap.to(t, { u: u + I.pas, duration: 0.8, ease: 'power2.out', onUpdate() { u = t.u; pune(); }, onComplete() {
      if (date < SCANTEI) { arataTinta(I.tinta(u)); A.stare = 'scanteie'; indiciu().asteapta(); return; }
      arataTinta(-1);
      raspunsBun();
      A.porneste();
    } });
  }
  function salta(i) {
    const o = I.piese[i].g, s = { v: 1 };
    gsap.to(s, { v: 1.12, duration: 0.1, repeat: 3, yoyo: true, onUpdate: () => o.scale.setScalar(s.v) });
  }

  // ---- runda 7 ----
  const cerere = () => (electric ? 'desfa-care-bobina' : 'desfa-care-piston');
  // Al doilea defect: motorul merge mai încet, ca să se vadă cilindrul care nu se aprinde.
  function maiCauta() {
    alDoilea = true;
    gresite = 0;
    singur = 0.3;
    if (!electric) { const p = I.piese[mut]; p.mut = true; p.bujie.traverse((q) => { if (q.isMesh) q.material = M.cauciuc; }); }
    else gsap.to(A.rot, { y: spreNoi([1, 0, 0], A.rot.y) + 0.45, x: 0.25, duration: 1, ease: 'power2.inOut' });
    gsap.delayedCall(electric ? 1.1 : 0.7, () => A.cere('gaseste', electric ? 'desfa-care-dinti' : 'desfa-care-bujie'));
  }
  const bun = (i) => (alDoilea ? (electric ? i === 1 : i === mut) : i === stricat);
  const luminaBuna = () => (alDoilea ? (electric ? I.lumina2 : I.piese[mut].lumina) : I.piese[stricat].lumina);
  // Piesa stricată iese, iar pe tavă vin trei. `din` = părintele locului, cu locul la poziția și mărimea piesei.
  function schimba(scoase, din, asaza, fel, altele, fa) {
    A.sta();
    singur = 0;
    luminaBuna().visible = false;
    sunet.lumina();
    raspunsBun();
    gsap.delayedCall(0.5, () => { sunet.pistol(); gsap.to(scoase.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.5, onComplete: () => { scoase.visible = false; } }); gsap.to(scoase.position, { ...(electric ? { x: '+=1.1' } : { z: '+=1.1' }), duration: 0.6, ease: 'power2.in' }); });
    gsap.delayedCall(1.3, () => {
      const l = new T.Group(), lumina = inelul(electric ? 0.36 : 0.42);
      asaza(l);
      lumina.visible = true;
      lumina.position.z = 0.1;
      l.add(lumina);
      din.add(l);
      I.loc = Object.assign(l, { fel, lumina, gol: true, raza: 0.3, normala: [0, 0, 1] });
      A.ofera(l, [fel, ...altele], 'desfa-piesa', fa);
    });
  }
  function alDoileaGasit() {
    if (electric) {
      schimba(I.stricata, I.tot, (l) => { l.position.copy(I.mare.position); l.rotation.y = Math.PI / 2; }, 'dintata', ['siguranta', 'cablu'], (fel) => {
        if (fel !== 'dintata') return Object.assign(grup(PIESE[fel]()), { fel });
        const g = I.mare.clone();
        g.visible = true;
        g.position.set(0, 0, 0);
        g.rotation.set(0, -Math.PI / 2, 0);
        return Object.assign(grup(g), { fel, mare: 0.3 });
      });
      return;
    }
    const p = I.piese[mut], { gura } = INTERIOR[d.id];
    schimba(p.bujie, p.g, (l) => { l.position.z = gura[1] - 0.02; l.scale.setScalar(0.5); }, 'bujie', ['filtru', d.id === 'sport' ? 'ventilator' : 'buson']);
  }
  function gasit(i) {
    if (A.stare !== 'gaseste' || i < 0) return;
    if (alDoilea) {
      if (bun(i)) { alDoileaGasit(); return; }
      gresite++;
      sunet.hihi();
      if (!electric) salta(i);
      voce.spune('desfa-asta-merge', false);
      luminaBuna().visible = true;
      indiciu().asteapta();
      return;
    }
    const p = I.piese[i];
    if (!p.rau) {
      // Cea atinsă sare veselă și merge mai departe; abia acum locul stricat clipește.
      gresite++;
      sunet.hihi();
      salta(i);
      voce.spune('desfa-asta-merge', false);
      I.piese[stricat].lumina.visible = true;
      indiciu().asteapta();
      return;
    }
    A.sta();
    singur = 0;
    // Arborele se oprește cu manivela sus: acolo intră biela nouă.
    if (!electric) { const t = { u }; gsap.to(t, { u: Math.ceil((u + p.d) / 360) * 360 - p.d, duration: 0.45, onUpdate() { u = t.u; pune(); } }); }
    sunet.lumina();
    p.lumina.visible = false;
    raspunsBun();
    // Piesa stricată iese și cade; în locul ei rămâne cercul galben.
    const scoase = [p.piston, p.tija].filter(Boolean);
    gsap.delayedCall(0.5, () => { sunet.pistol(); scoase.forEach((o) => gsap.to(o.position, { z: '+=1.1', duration: 0.6, ease: 'power2.in' })); scoase.forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.5, onComplete: () => { o.visible = false; } })); });
    gsap.delayedCall(1.3, () => {
      const l = I.loc, fel = electric ? 'bobina' : 'piston', lumina = inelul(electric ? 0.3 : 0.36);
      p.g.add(l);
      l.position.z = electric ? p.mijloc : inaltimePiston(0, INTERIOR[d.id].r, INTERIOR[d.id].l);
      if (electric) l.rotation.z = p.unghi; else l.scale.setScalar(INTERIOR[d.id].raza / 0.235);
      lumina.visible = true;
      lumina.position.z = 0.2;
      l.add(lumina);
      Object.assign(l, { fel, lumina, gol: true, raza: 0.3, normala: [0, 0, 1] });
      A.ofera(l, [fel, ...INTERIOR[d.id].altele]);
    });
  }
  // Piesa nouă e la locul ei: o înlocuim cu cea care se mișcă și motorul merge întreg.
  function pusa(noua) {
    if (alDoilea) {
      noua.visible = false;
      if (electric) I.repara(); else { const p = I.piese[mut], [nou] = [topeste(grup(PIESE.bujie()))]; p.mut = false; nou.position.z = INTERIOR[d.id].gura[1] - 0.02; nou.scale.setScalar(0.5); p.g.add(nou); }
      pune();
      return false;
    }
    const p = I.piese[stricat];
    p.rau = false;
    noua.visible = false;
    for (const o of [p.piston, p.tija]) if (o) { gsap.killTweensOf([o.position, o.scale]); o.visible = true; o.scale.setScalar(1); }
    if (electric) { p.piston.position.z = p.mijloc; p.cupru.color.copy(M.cupru.color); }
    pune();
    if (doua) { I.loc.lumina.visible = false; maiCauta(); }
    return doua;
  }

  const zone = () => (alDoilea && electric ? [I.roti[0], I.rupta ? I.stricata : I.roti[1], I.roti[2]] : I.piese).map((p) => (p.isObject3D ? p : A.stare === 'scanteie' ? p.lumina : p.piston));
  const atinsa = (e) => { const l = zone(), o = L.ceAtinge(e, l, 95); return o ? l.indexOf(o) : -1; };
  let unghi = null;
  const deget = (e) => { const m = svg.getScreenCTM(); return { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d }; };

  return {
    // Motorul de sticlă, în poziția din care se vede cel mai bine: boxerul de sus, cel electric dinspre capăt.
    motor(o) {
      d = o; electric = !!d.electric;
      if (defect) stricat = Math.floor(Math.random() * 6);
      if (doua) mut = (stricat + 1 + Math.floor(Math.random() * 5)) % 6;
      I = (electric ? cuBobine : cuPistoane)(INTERIOR[d.id], stricat, mut);
      if (d.id === 'berlina') { I.tot.quaternion.set(0.5, 0.5, 0.5, 0.5); I.tot.position.y = -0.34; }
      const { tot, locuri } = motor(d, []);
      locuri.forEach((l) => l.lumina.removeFromParent());
      deSticla(topeste(tot));
      tot.traverse((q) => { if (q.userData.invarte) roti.push(q); });
      const toate = new T.Group();
      toate.add(tot, I.tot);
      pune();
      return { tot: toate, locuri: [], rot: { sport: { y: 0.35, x: 0.95 }, berlina: { y: 0.3, x: 0.2 }, otel: { y: Math.PI / 2 - 0.5, x: 0.3 } }[d.id] };
    },
    incepe() {
      if (!defect) { arataManivela(); A.cere('invarte', 'desfa-invarte'); return; }
      singur = 0.3;
      A.cere('gaseste', cerere());
    },
    pusa,
    cadru(s, merge) {
      if (!I) return;
      if (merge) singur = Math.max(singur, 0.01);
      const viteza = merge ? merge * 9 : A.stare === 'gaseste' ? (electric ? 2.2 : alDoilea ? 1.9 : 2.6 + Math.sin((tuse += s) * 9) * 0.9) : 0;
      if (viteza) { u += (viteza * s) / RAD; pune(); }
      if (A.stare === 'gaseste') sunet.bucla(electric ? 'electric' : 'motor', 0.25);
      const o = 0.6 + 0.4 * Math.sin(performance.now() / 160);
      // Cercurile privesc mereu spre copil, oricum ar sta motorul.
      for (const l of [...I.piese.map((p) => p.lumina), I.loc.lumina, I.lumina2]) if (l?.visible) { l.material.opacity = o; l.quaternion.copy(l.parent.getWorldQuaternion(new T.Quaternion()).invert()).multiply(L.ochi.quaternion); }
    },
    jos(e) {
      if (A.stare === 'invarte') { const p = deget(e); if (Math.hypot(p.x - MANIVELA.x, p.y - MANIVELA.y) < 130) unghi = unghiDeget(p, MANIVELA); }
      else if (A.stare === 'scanteie') daScanteie(atinsa(e));
      else if (A.stare === 'gaseste') gasit(atinsa(e));
    },
    misca(e, miscat) {
      if (unghi === null || !miscat || seInvarte?.isActive()) return;
      const p = deget(e), acum = unghiDeget(p, MANIVELA), du = rotit(unghi, acum);
      unghi = acum;
      // Lângă mijloc unghiul sare. În ambele sensuri merge înainte: un motor nu se învârte invers.
      if (Math.hypot(p.x - MANIVELA.x, p.y - MANIVELA.y) > 18 && Math.abs(du) < 90) invartit(Math.abs(du));
    },
    sus(e, miscat) { if (unghi !== null && !miscat) jumatate(); unghi = null; },
    arata() {
      if (A.stare === 'invarte') arataRotire(MANIVELA, 48);
      else if (A.stare === 'scanteie') arataMana(L.peEcran(I.piese[tinta].lumina));
      // La început arată doar că se poate atinge, nu care e stricată.
      else if (A.stare === 'gaseste') { const l = zone(); arataMana(L.peEcran(l[gresite ? l.findIndex((o, i) => bun(i)) : Math.floor(Math.random() * l.length)])); }
    },
    pas() {
      if (A.stare === 'invarte') jumatate();
      else if (A.stare === 'scanteie') daScanteie(tinta);
      else if (A.stare === 'gaseste') gasit(zone().findIndex((o, i) => bun(i)));
    },
    proba: () => ({ u, tinta, stricat, alDoilea, bun: I && zone().findIndex((o, i) => bun(i)), puncte: I && zone().map((o) => L.peEcran(o)) }),
  };
}
