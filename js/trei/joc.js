// „Desfă motorul”: alegi mașina, rotești motorul și găsești locul. Apoi, după rundă: pui piesele care lipsesc,
// desfaci capacul prins în șuruburi sau scoți piesele una câte una și le pui la loc în ordine inversă.
// Rundele cu `etapa` își au pașii în `interior.js` și `montaj.js`; aici rămân mașina, tava, degetul și plecarea.
import { creeazaLumea } from './lume.js';
import { MASINI, RUNDE, SURUBURI, INCLINARE, peTava, stiva, vedem, spreNoi } from './date.js';
import { motor, bucataDinStiva, pentruCapac, surubMare, PIESE } from './motoare.js';
import { masina, LOC_MOTOR } from './masini.js';
import { M, cilindru, grup } from './unelte.js';
import { interior } from './interior.js';
import { montaj } from './montaj.js';
import { bucataMare } from './stive.js';
import { umbra } from './umbra.js';
import { roata } from './desfa-roata.js';
import { frana } from './desfa-frana.js';
import { baterie } from './baterie.js';
import { intreg } from './intreg.js';
import { amesteca } from '../logica.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const TAP = 10, MASA_Z = -3, TAVA_Y = -0.53, MIC = 0.5, STRALUCIRE = '#ffb020';
// Pe tavă, piesele se văd cam la fel de mari și stau pe mijloc.
const PAS_TAVA = { 3: 0.84, 4: 0.55, 5: 0.44, 6: 0.375 }, K_TAVA = { 3: 1, 4: 0.88, 5: 0.76, 6: 0.66 }, TAVA_X = 0.04, /* tava lasă loc butonului din stânga jos */ MARIME = { ventilator: 0.68, filtru: 0.9, bujie: 0.95, piston: 0.75, bobina: 0.62, cablu: 0.8, buson: 1.1, siguranta: 1.05 }, MUTA = { cablu: [0.09, 0.08], filtru: [0.05, 0.06], bujie: [0.07, 0.07], piston: [-0.03, 0.05] };
const ETAPE = { transparent: (A) => interior(A, {}), defect: (A) => interior(A, { defect: true }), doua: (A) => interior(A, { defect: true, doua: true }), montaj, umbra, roata, frana, baterie, intreg };

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { atelier: true }), { T, scena, masa, ochi, tinta } = L;
  const suport = new T.Group(), rotitor = new T.Group();
  suport.position.set(0, 1.45, 0);
  suport.add(rotitor);
  scena.add(suport);
  // Atelierul rămâne în umbră în spate: pe o fereastră luminoasă motorul de sticlă nu se vede.
  scena.backgroundRotation.y = 1.6;
  scena.backgroundIntensity = 0.4;
  const cer = RUNDE[runda];
  // `loc`: locul la care lucrăm; `rest`: ce mai e de pus din tavă; `ordine`: ce urmează, când contează ordinea.
  let stare = 'asteapta', ales = null, m = null, loc = null, lista = [], rest = [], ordine = null, stivuite = [], suruburi = [], stranse = 0, tras = null, stins = null, merge = 0, vazut = 0;
  const goale = () => m.locuri.filter((l) => l.gol);
  const rot = { y: 0, x: 0 }, viteza = { y: 0 };

  const etapa = ETAPE[cer.etapa]?.({
    svg, L, voce, suport, scena, rot, cere, indiciu: () => indiciu, masina: () => ales,
    get stare() { return stare; }, set stare(s) { stare = s; },
    sta() { stare = 'asteapta'; indiciu.opreste(); },
    // Tava cu piesele pentru locul l; `id` e cerința, iar `fa` desenează piesele care nu sunt în `PIESE`.
    ofera(l, piese, id, fa) { loc = l; m.locuri = [l]; rest = piese; ofera(id, fa); },
    porneste: () => porneste3d(), gataMasina: () => gataMasina(),
  });

  // ---- mașinile ----
  const masini = amesteca(MASINI).map((d, i) => {
    const g = grup(masina(d.id)), talpa = cilindru(1.12, 0.1, M.tava, [0, 0.05, 0], 'y', 1.08, 64), tot = grup(talpa, g);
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
      for (const l of m.locuri) l.lumina.material.opacity = 0.55 + 0.4 * Math.sin(timp * 6);
      if (stare === 'cauta') {
        const fata = goale().find((l) => vedem(l.normala, rot.y, rot.x) > 0.62);
        vazut = fata && !tras ? vazut + s : 0;
        if (vazut > 0.25) gasit(fata);
      }
      etapa?.cadru(s, merge);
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
  const buneDeAles = () => masini.filter((o) => !cer.doar || o.d[cer.doar]);
  function alege(o) {
    if (stare !== 'alege') return;
    if (!buneDeAles().includes(o)) { cuFum(o); return; }
    stare = 'asteapta';
    indiciu.opreste();
    lumineaza(null);
    ales = o;
    sunet.prinde();
    if (o.d.electric) sunet.lumina(); else sunet.claxon();
    masini.filter((q) => q !== o).forEach((q) => gsap.to(q.position, { x: q.position.x < o.position.x ? -9 : 9, duration: 0.7, ease: 'power2.in', onComplete: () => { q.visible = false; } }));
    if (etapa) m = etapa.motor(o.d); else pregateste(o.d);
    rotitor.add(m.tot);
    if (etapa) Object.assign(rot, m.rot); else rot.y = cer.lipsesc > 1 ? o.d.startMulte : cer.lipsesc ? o.d.start : spreNoi(m.locuri[locCapac(o.d)].normala, 0) + Math.PI - 0.4;
    m.tot.scale.setScalar(0.01);
    if (etapa?.aseaza) {
      m.tot.scale.setScalar(1);
      etapa.aseaza();
      gsap.delayedCall(2, etapa.incepe);
      return;
    }
    gsap.to(o.g.rotation, { y: -0.35, duration: 0.8 });
    // Cu multe piese pe tavă, mașina ar sta chiar în spatele lor: iese din cadru.
    gsap.to(o.position, { x: mare ? -7 : -2.9, z: -3.2, duration: 0.9, delay: 0.3, ease: 'power2.inOut', onComplete: () => { o.visible = !mare; } });
    gsap.to(m.tot.scale, { x: 1, y: 1, z: 1, duration: 0.7, delay: 0.7, ease: 'back.out(1.5)', onStart: sunet.sus, onComplete: etapa ? etapa.incepe : cauta });
    gsap.to(ochi.position, { z: 8.2, duration: 1, delay: 0.3, ease: 'power2.inOut' });
    gsap.to(tinta, { y: 1.35, duration: 1, delay: 0.3 });
  }

  // La baterie se caută mașina electrică. Celelalte pornesc, sar și scot fum: merg cu benzină.
  function cuFum(o) {
    lumineaza(null);
    sunet.vruum();
    voce.spune('desfa-benzina', false);
    indiciu.asteapta();
    if (gsap.isTweening(o.position)) return;
    gsap.to(o.position, { y: 0.16, duration: 0.09, repeat: 7, yoyo: true });
    for (let i = 0; i < 6; i++) {
      const f = new T.Mesh(new T.SphereGeometry(0.13, 14, 10), new T.MeshStandardMaterial({ color: '#8d8a86', roughness: 1, transparent: true, opacity: 0.7 }));
      o.g.add(f); // la toba de eșapament, oricum e întoarsă mașina
      f.position.set(-2.1, 0.35, 0.3);
      f.visible = false;
      gsap.to(f.position, { x: -2.9 - i * 0.1, y: 0.7 + i * 0.16, duration: 1, delay: i * 0.1, onStart: () => { f.visible = true; } });
      gsap.to(f.scale, { x: 2.4, y: 2.4, z: 2.4, duration: 1, delay: i * 0.1 });
      gsap.to(f.material, { opacity: 0, duration: 1, delay: i * 0.1, onComplete: () => f.removeFromParent() });
    }
  }

  // Locul cu capacul în șuruburi e adăugat după locurile pieselor; o stivă cu `loc` stă peste o piesă.
  const mare = cer.stiva > 4;
  const locCapac = (d) => (mare ? d.stivaMare.loc : cer.capac || d.stiva.loc === undefined ? d.locuri.length : d.stiva.loc);

  // Motorul rundei: cu locuri goale, cu capac în șuruburi sau cu piesele una peste alta.
  function pregateste(d) {
    if (cer.lipsesc) {
      m = motor(d, Array.from({ length: cer.lipsesc }, (_, i) => i));
      rest = peTava(d, cer);
      return;
    }
    if (mare) {
      const { loc: i, fara, unde, piese } = d.stivaMare;
      m = motor(d, [i], { [i]: 0.95 }, { fara, unde, curea: piese[6].includes('curea') });
      stivuite = stiva(d, cer.stiva).map((fel) => { const p = bucataMare(fel, d); p.position.z = p.z; m.locuri[i].add(p); return p; });
      acopera(false);
      return;
    }
    const c = d.capac, i = locCapac(d), cuCapac = i === d.locuri.length;
    m = motor(d, [i], cuCapac ? {} : { [i]: d.locuri[i].raza + 0.32 },
      { capac: cuCapac && c, curea: cer.stiva && d.stiva.piese.includes('curea'), mufa: cer.stiva && d.stiva.mufa });
    const l = m.locuri[i];
    // cu șuruburi: piesa stricată sub capac; altfel stiva întreagă, de la fund spre afară
    stivuite = (cer.stiva ? stiva(d) : ['veche', 'capac']).map((fel) => {
      const p = fel === 'veche' ? pentruCapac(c.fel, c, true) : bucataDinStiva(fel, c);
      p.position.z = p.z;
      l.add(p);
      return p;
    });
    if (!cer.capac) return;
    rest = peTava(d, cer);
    suruburi = Array.from({ length: SURUBURI }, (_, i) => {
      const s = surubMare();
      s.strans = new T.Vector3((i % 3 ? -1 : 1) * (c.lat / 2 - 0.09), (i < 2 ? 1 : -1) * (c.inalt / 2 - 0.09), 0.11);
      s.position.copy(s.strans);
      l.add(s);
      return s;
    });
  }

  // Sub clopot sau sub capacul motorului electric nu se vede nimic: piesele de acolo nu se mai desenează.
  function acopera(seVad) { const k = stivuite.findIndex((p) => ['clopot', 'capac-motor'].includes(p.fel)); stivuite.slice(0, Math.max(0, k)).forEach((p) => { p.visible = seVad; }); }

  // ---- 2. rotești până se vede locul căutat ----
  function cauta() {
    if (!cer.lipsesc) cere('cauta', cer.capac ? 'desfa-capac' : 'desfa-demontat');
    else if (goale().length < cer.lipsesc) cere('cauta', 'desfa-inca');
    else cere('cauta', 'desfa-cauta');
  }
  function gasit(l) {
    stare = 'asteapta';
    indiciu.opreste();
    viteza.y = vazut = 0;
    loc = l;
    sunet.lumina();
    // Unde ajunge locul, față de mijlocul motorului, după ce se întoarce spre noi.
    const { x, y, z } = l.position, spre = spreNoi(l.normala, rot.y) + (cer.stiva ? 0.3 : cer.capac ? 0.05 : 0.22), lat = x * Math.cos(spre) + z * Math.sin(spre), iesit = z * Math.cos(spre) - x * Math.sin(spre), mare = l.raza > 0.5;
    const adanc = cer.lipsesc ? 0 : 0.5;
    gsap.to(rot, { y: spre, x: 0.1 + l.normala[1] * 0.4, duration: 0.7, ease: 'power2.inOut' });
    // Camera se apropie singură: copilul nu are nevoie de două degete.
    gsap.to(ochi.position, { x: lat * (cer.capac ? 1 : 0.8), y: 1.9 + y * 0.35, z: (mare ? 8.2 : 7) + Math.max(0, iesit - 1) + adanc, duration: 0.9, ease: 'power2.inOut' });
    // Locul rămâne puțin deasupra mijlocului: sub balonul cu cerința și deasupra tăvii.
    gsap.to(tinta, { x: lat * (cer.capac ? 1 : 0.8), y: suport.position.y + y - (cer.capac ? 0 : 0.2), duration: 0.9, ease: 'power2.inOut', onComplete: cer.capac ? laSuruburi : cer.stiva ? laScos : ofera });
  }

  // ---- 3a. capacul prins în șuruburi ----
  function laSuruburi() { cere('desuruba', 'desfa-suruburi'); }
  function desurubeaza(s) {
    if (stare !== 'desuruba') return;
    suruburi = suruburi.filter((q) => q !== s);
    scoase.push(s);
    const n = scoase.length;
    lumineaza(null);
    sunet.pistol();
    voce.spune(`nr-${n}`, false);
    gsap.to(s.rotation, { z: 4 * Math.PI, duration: 0.6, ease: 'none' });
    gsap.to(s.position, { z: s.strans.z + 0.4, duration: 0.6, onComplete() {
      masa.attach(s);
      gsap.to(s.position, { x: -1.02 + (n % 2 ? 0 : 0.12), y: -0.02 - Math.floor((n - 1) / 2) * 0.12, z: MASA_Z, duration: 0.45, ease: 'power2.inOut', onComplete: sunet.cioc });
      gsap.to(s.scale, { x: 0.4, y: 0.4, z: 0.4, duration: 0.45 });
    } });
    if (suruburi.length) { indiciu.asteapta(); return; }
    stare = 'asteapta';
    indiciu.opreste();
    gsap.delayedCall(1.2, () => cere('scoate', 'desfa-ridica'));
  }
  const scoase = [];
  function laStrans() { stranse = 0; suruburi = [...scoase]; suruburi.forEach((s, i) => {
    loc.attach(s);
    gsap.to(s.position, { x: s.strans.x, y: s.strans.y, z: s.strans.z + 0.35, duration: 0.5, delay: i * 0.1, ease: 'power2.inOut' });
    gsap.to(s.rotation, { x: 0, y: 0, z: 0, duration: 0.5, delay: i * 0.1 });
    gsap.to(s.scale, { x: 1, y: 1, z: 1, duration: 0.5, delay: i * 0.1 });
  }); stare = 'asteapta'; gsap.delayedCall(0.95, () => cere('strange', 'desfa-strange')); }
  function strange(s) {
    if (stare !== 'strange') return;
    suruburi = suruburi.filter((q) => q !== s);
    lumineaza(null);
    sunet.pistol();
    voce.spune(`nr-${++stranse}`, false);
    gsap.to(s.rotation, { z: -4 * Math.PI, duration: 0.6, ease: 'none' });
    gsap.to(s.position, { z: s.strans.z, duration: 0.6 });
    if (suruburi.length) { indiciu.asteapta(); return; }
    stare = 'asteapta';
    indiciu.opreste();
    gsap.delayedCall(0.9, porneste3d);
  }

  // ---- 3b. scoți ce e deasupra; restul e prins dedesubt ----
  function laScos() { cere('scoate', 'desfa-scoate'); }
  function scoate() {
    if (mare) acopera(true);
    const p = stivuite.pop();
    lumineaza(null);
    sunet.ia();
    if (p.fel === 'piulita' || p.fel === 'capac-filtru') sunet.pistol();
    if (cer.capac) {
      stare = 'asteapta';
      indiciu.opreste();
      if (p.veche) { // piesa stricată se aruncă, apoi alegem una nouă
        masa.attach(p);
        gsap.to(p.position, { x: -3, y: -0.5, z: MASA_Z, duration: 0.6, ease: 'power1.in', onComplete: () => { sunet.cioc(); p.visible = false; ofera(); } });
        gsap.to(p.scale, { x: 0.2, y: 0.2, z: 0.2, duration: 0.6 });
        return;
      }
      capac = p;
      aseazaPeTava(p, { x: -0.98, y: 0.22 }, 0.62, false);
      gsap.delayedCall(0.6, () => cere('scoate', 'desfa-veche'));
      return;
    }
    // Locurile de pe tavă sunt amestecate: șirul lor nu arată ordinea.
    const n = stiva(ales.d, cer.stiva).length;
    tavi ??= amesteca(Array.from({ length: n }, (_, i) => i));
    aseazaPeTava(p, { x: (tavi.pop() - (n - 1) / 2) * PAS_TAVA[Math.max(4, n)] + TAVA_X * (n > 4 ? 2.4 : 1), y: TAVA_Y }, K_TAVA[Math.max(4, n)]);
    lista.push(p);
    if (stivuite.length) { indiciu.asteapta(); return; }
    stare = 'asteapta';
    indiciu.opreste();
    ordine = stiva(ales.d, cer.stiva);
    gsap.delayedCall(1, () => cere('potriveste', 'desfa-aduna'));
  }
  const INTORS = new T.Group(); // cum stau piesele pe tavă
  INTORS.rotation.set(0.25, -0.5, 0);
  const puse = []; // stiva refăcută, în ordine
  let tavi = null;
  let capac = null;

  // ---- 3c. pui piesele ----
  // Locul unei piese pe tavă: cam la fel de mari toate și pe mijlocul farfuriei. `k` = mai mici, când sunt mai multe.
  function aseazaPeTava(p, { x, y }, k, cuTava = true) {
    const s = (p.mare ? 0.2 / p.mare : MIC * MARIME[p.fel]) * k, [mx, my] = p.mare ? p.muta ?? [0, 0] : MUTA[p.fel] ?? [0, 0];
    if (cuTava) {
      p.tava = cilindru(0.265 * k, 0.02, M.tava, [x * 1.13, y * 1.13, MASA_Z - 0.4], 'z', 0.265 * k, 48);
      masa.add(p.tava);
    }
    Object.assign(p, { s, acasa: new T.Vector3(x + mx * k, y + my * k, MASA_Z), unghi: p.intors ?? INTORS.quaternion });
    for (const o of [p.tava, p]) o?.traverse((q) => { q.castShadow = q.receiveShadow = false; });
    if (p.parent) inapoi(p); // vine de pe motor
  }
  function ofera(id = 'desfa-piesa', fa = (fel) => Object.assign(grup(PIESE[fel]()), { fel })) {
    const n = rest.length, k = K_TAVA[n] ?? 1, pas = PAS_TAVA[n] ?? 0.84;
    lista = amesteca(rest).map((fel, i) => {
      // garnitura și siguranța nouă au forma capacului mașinii alese
      const p = fel === ales.d.capac.fel && cer.capac ? pentruCapac(fel, ales.d.capac, false) : fa(fel);
      aseazaPeTava(p, { x: (i - (n - 1) / 2) * pas + TAVA_X, y: TAVA_Y }, k);
      p.position.copy(p.acasa);
      p.quaternion.copy(p.unghi);
      p.scale.setScalar(0.01);
      masa.add(p);
      gsap.to(p.scale, { x: p.s, y: p.s, z: p.s, duration: 0.4, delay: i * 0.12, ease: 'back.out(1.6)', onStart: sunet.ia });
      return p;
    });
    cere('potriveste', id);
  }
  const ascunde = (o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => { o.visible = false; } });
  function golesteTava() {
    lista.forEach((p) => { ascunde(p.tava); ascunde(p); });
    lista = [];
  }
  const buna = (p) => (ordine ? p.fel === ordine[0] : p === capac || p.fel === loc.fel || loc.bune?.includes(p.fel));

  // Din mână până la mufă, urmărind și felul în care e întors motorul.
  function zboara(p, dupa) {
    loc.attach(p);
    const de = p.position.clone(), q0 = p.quaternion.clone(), s0 = p.scale.x, t = { v: 0 }, zero = new T.Quaternion(), fata = new T.Vector3(0, 0, (p.z ?? 0) + 0.55);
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
    gsap.killTweensOf([p.position, p.scale]);
    zboara(p, () => {
      const zPus = p.z ?? 0;
      if (!buna(p)) {
        // Împinge, nu intră, sare înapoi.
        sunet.scartie();
        gsap.timeline().to(p.position, { z: zPus + 0.3, duration: 0.16, yoyo: true, repeat: 3, ease: 'power1.inOut' })
          .to(p.rotation, { z: 0.5, duration: 0.12, yoyo: true, repeat: 3 }, 0)
          .call(() => { sunet.boing(); inapoi(p); voce.spune(ordine ? 'desfa-ordine' : 'desfa-nu', false); })
          .call(() => { stare = 'potriveste'; indiciu.asteapta(); }, null, '+=0.9');
        return;
      }
      sunet.pistol();
      if (!p.drept) gsap.to(p.rotation, { z: -Math.PI * 2, duration: 0.7, ease: 'power2.out' }); // ce nu se înșurubează intră drept
      gsap.to(p.position, { z: zPus, duration: 0.7, ease: 'power2.in', onComplete: () => pusa(p) });
    });
  }
  function pusa(p) {
    const continua = etapa?.pusa(p); // etapa mai are pași: tava se golește, dar motorul nu pornește încă
    if (p.tava) ascunde(p.tava);
    lista = lista.filter((q) => q !== p);
    sunet.prinde();
    if (ordine) {
      puse.push(p);
      ordine.shift();
      if (ordine.length) { raspunsBun(); stare = 'potriveste'; indiciu.asteapta(); return; }
      if (mare) { stivuite = puse; acopera(false); }
      porneste3d();
      return;
    }
    raspunsBun();
    if (p === capac) { laStrans(); return; }
    golesteTava();
    if (continua) return;
    if (cer.capac) { lista = [capac]; cere('potriveste', 'desfa-inchide'); return; }
    loc.gol = loc.lumina.visible = false;
    rest = rest.filter((fel) => fel !== p.fel);
    if (!goale().length) { porneste3d(); return; }
    gsap.to(ochi.position, { x: 0, y: 2.3, z: 8.2, duration: 0.8, ease: 'power2.inOut' });
    gsap.to(tinta, { x: 0, y: 1.35, duration: 0.8, ease: 'power2.inOut', onComplete: cauta });
  }

  // ---- 4. motorul pornește și intră în mașină ----
  function porneste3d() {
    m.locuri.forEach((l) => { l.lumina.visible = false; });
    gsap.to(ochi.position, { x: 0, y: 2.3, z: 8.8, duration: 0.9, delay: 0.3, ease: 'power2.inOut' });
    gsap.to(tinta, { x: 0, y: 1.2, duration: 0.9, delay: 0.3 });
    gsap.delayedCall(0.6, () => { if (!ales.d.electric) sunet.porneste(); voce.spune('desfa-merge', false); });
    const g = { v: 0 };
    gsap.to(g, { v: 1, duration: 1.6, delay: 0.9, ease: 'power1.in', onUpdate: () => { merge = g.v; } });
    gsap.to(rot, { y: rot.y + 2 * Math.PI, x: 0.1, duration: 3, delay: 0.9, ease: 'power1.inOut', onComplete: inMasina });
  }
  function inMasina() {
    const o = ales, sarit = { v: 0 };
    o.visible = true;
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
          gataMasina();
        },
      });
    });
  }
  function gataMasina() {
    voce.spune(`desfa-gata-${ales.d.id}`, false);
    rundaGata(svg, gata);
    gsap.delayedCall(1.6, pleaca);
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
  const sfertDeTura = () => { indiciu.atins(); sunet.clic(); gsap.to(rot, { x: 0, y: rot.y + Math.PI / 2, duration: 0.6, ease: 'power2.inOut', overwrite: true }); };
  svg.onpointerdown = (e) => {
    indiciu.atins();
    if (start) { if (start.miscat) return; lasa({ type: 'pointercancel', pointerId: start.id }); } // un deget doar sprijinit lasă locul celui nou
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, t: e.timeStamp, miscat: false };
    if (stare === 'alege') lumineaza(L.ceAtinge(e, masini, 150)); else etapa?.jos(e);
    if (stare === 'cauta') { gsap.killTweensOf(rot); viteza.y = 0; tras = 'motor'; }
    if (stare === 'desuruba' || stare === 'strange') { const s = L.ceAtinge(e, suruburi, 110); if (s) { tras = s; lumineaza(s); } }
    if (stare === 'scoate') { const p = L.ceAtinge(e, [stivuite.at(-1)], 230); if (p) { tras = p; lumineaza(p); } }
    if (stare === 'potriveste') {
      const p = L.ceAtinge(e, lista, 110);
      if (p) { tras = p; sunet.ia(); lumineaza(p); gsap.killTweensOf(p.position); }
    }
  };
  svg.onpointermove = (e) => {
    if (!start) { if (e.pointerType === 'mouse') lumineaza(stare === 'alege' ? L.ceAtinge(e, masini) : stare === 'potriveste' ? L.ceAtinge(e, lista) : stare === 'desuruba' || stare === 'strange' ? L.ceAtinge(e, suruburi) : null); return; }
    if (e.pointerId !== start.id) return;
    start.miscat ||= Math.hypot(e.clientX - start.x, e.clientY - start.y) > TAP;
    if (!start.miscat) return;
    etapa?.misca(e, true);
    if (tras === 'motor' && stare === 'cauta') {
      const dx = (e.clientX - start.px) / innerWidth, dt = Math.max(8, e.timeStamp - start.t);
      rot.y += dx * 7;
      rot.x = Math.max(-INCLINARE, Math.min(INCLINARE, rot.x + ((e.clientY - (start.py ?? start.y)) / innerHeight) * 2));
      viteza.y = Math.max(-5, Math.min(5, (dx * 7000) / dt));
      if (Math.abs(rot.y - (start.auzit ?? rot.y)) > 0.35 || start.auzit === undefined) { start.auzit = rot.y; sunet.cioc(); }
    } else if (tras?.isObject3D && (stare === 'potriveste' || stare === 'scoate')) {
      if (tras.parent !== masa) masa.attach(tras);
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
    etapa?.sus(e, miscat, intrerupt);
    if (p === 'motor') { if (!miscat && !intrerupt && stare === 'cauta') sfertDeTura(); return; }
    if (!p) return;
    lumineaza(null);
    // Șuruburile și piesele de scos ies oricum, fie atinse, fie trase.
    if (stare === 'desuruba') { desurubeaza(p); return; }
    if (stare === 'strange') { strange(p); return; }
    if (stare === 'scoate') { scoate(); return; }
    const a = L.peEcran(p), b = L.peEcran(loc);
    if (!intrerupt && (!miscat || Math.hypot(a.x - b.x, a.y - b.y) < 190)) incearca(p); else if (p.acasa) inapoi(p); // șuruburile n-au loc pe masă
  };
  svg.onpointerup = svg.onpointercancel = lasa;

  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      if (stare === 'alege') arataMana(L.peEcran(masini[Math.floor(Math.random() * 3)]));
      else if (stare === 'cauta') arataMana({ x: 380, y: 380 }, { x: 760, y: 380 });
      else if (stare === 'potriveste') arataMana(L.peEcran(lista[Math.floor(Math.random() * lista.length)]), L.peEcran(loc));
      else if (stare === 'desuruba' || stare === 'strange') arataMana(L.peEcran(suruburi[0]));
      else if (stare === 'scoate') arataMana(L.peEcran(stivuite.at(-1)), { x: 566, y: 640 });
      else etapa?.arata();
    },
  });

  gsap.ticker.add(cadru);
  masini.forEach((o, i) => gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: i * 0.12, ease: 'back.out(1.5)' }));
  cere('alege', cer.doar ? 'desfa-electrica' : 'desfa-alege');

  return {
    pas() {
      if (stare === 'alege') alege(cer.doar ? buneDeAles()[0] : masini[1]);
      else if (stare === 'cauta') { const [l] = goale(); gsap.to(rot, { x: 0, y: spreNoi(l.normala, rot.y), duration: 0.8, overwrite: true }); }
      else if (stare === 'potriveste') { if (!tras || tras === 'motor') incearca(lista.find(buna)); } // piesa din mână rămâne a copilului
      else if (stare === 'desuruba') desurubeaza(suruburi[0]);
      else if (stare === 'strange') strange(suruburi[0]);
      else if (stare === 'scoate') scoate();
      else etapa?.pas();
    },
    opreste() {
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      lumineaza(null);
      svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare, rot: { ...rot }, masini: masini.map((o) => ({ id: o.d.id, ...L.peEcran(o) })), piese: stare === 'potriveste' ? lista.map((p) => ({ fel: p.fel, buna: buna(p), ...L.peEcran(p) })) : [], suruburi: suruburi.map((s) => L.peEcran(s)), deScos: stare === 'scoate' ? L.peEcran(stivuite.at(-1)) : null, loc: loc && L.peEcran(loc), ...(m && etapa?.proba()) }),
  };
}
