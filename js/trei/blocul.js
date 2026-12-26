// „Blocul meu”: jocul. Un etaj ales pleacă în cârligul macaralei și se așază sus; unul tras afară lasă blocul să coboare.
// Orice etaj se aprinde la atingere, liftul vine unde e chemat, iar lucrurile stau în curte sau pe acoperiș.
import { creeazaLumea } from './lume.js';
import { S, T, grup, cutie, bila, sir, topeste, teren, pamant, smocuri, creeazaBucati, ceas, camp } from './santier.js';
import { macara } from './macara.js';
import { fatada, placa, CULORI as VOPSELE } from './bloc-straturi.js';
import { FACE, VECINI, vecin, asezat } from './bloc-curte.js';
import { copac } from './bloc-parc.js';
import { panou } from './bloc-soare.js';
import { BLOC, nivel } from '../bloc.js';
import { GROAPA } from '../santier.js';
import { CULORI, CEL_MULT, LUCRURI_MULT, etajulLa, locIntre, insereaza, tronsoanePentru, potrivit, locNou, citit } from '../blocul.js';
import { SEMNE_BLOC } from '../desen-blocul.js';
import { punctSvg } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { ascundeMana, arataMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const STANGA = CULORI, DREAPTA = ['copac', 'tobogan', 'leagan', 'panou'];
const LOC = Object.fromEntries([...STANGA.map((f, i) => [f, { x: 72, y: 78 + i * 140 }]), ...DREAPTA.map((f, i) => [f, { x: 1061, y: 78 + i * 140 }])]), COS = { x: 1061, y: 654 }, CER = { x: 921, y: 78 };
const patrat = '<rect class="atins" x="-68" y="-68" width="136" height="136"/><rect x="-60" y="-60" width="120" height="120" rx="24" fill="#fff" fill-opacity=".88"/>';
const NUME = { caramiziu: 'Etaj cărămiziu', crem: 'Etaj galben', albastru: 'Etaj albastru', verde: 'Etaj verde', copac: 'Copac', tobogan: 'Tobogan', leagan: 'Leagăn', panou: 'Panou solar' };
const TAVA = `<g id="tava">${Object.entries(LOC).map(([f, { x, y }]) => `<g transform="translate(${x} ${y})"><g class="piesa" role="button" aria-label="${NUME[f]}" data-f="${f}">${patrat}${SEMNE_BLOC[f]}</g></g>`).join('')}
  <g transform="translate(${CER.x} ${CER.y})"><g class="piesa" role="button" aria-label="Zi sau noapte" data-cer="1">${patrat}<g id="cer-luna">${SEMNE_BLOC.luna}</g><g id="cer-soare">${SEMNE_BLOC.soare}</g></g></g>
  <g transform="translate(${COS.x} ${COS.y})"><g id="cos">${SEMNE_BLOC.cos}</g></g></g><g id="duce" pointer-events="none"></g>`;

const MATERIAL = { ...VOPSELE, verde: VOPSELE.crem.clone() };
MATERIAL.verde.color.set('#8cc47a');
const HS = BLOC.h, FERESTRE = [-2.2, -0.52], PUT = 1.7; // de la x = PUT spre dreapta e liftul
const sticla = S.sticla.clone();
sticla.opacity = 0.16;

// Un etaj întreg, cu originea pe podeaua lui. Are și fața cu ușă: se vede doar la cel de jos.
function faEtaj(c, i) {
  const m = MATERIAL[c], fete = [fatada(0, c, m), fatada(1, c, m)], h = VECINI[i % VECINI.length], blana = new T.MeshStandardMaterial({ color: h.blana, roughness: 0.9 });
  fete.forEach((f) => { f.position.y = 0; });
  const cap = topeste(grup(bila(0.26, blana, [0, 0, 0]), [-1, 1].map((k) => [bila(0.09, blana, [k * 0.19, 0.2, 0]), bila(0.034, S.negru, [k * 0.1, 0.06, 0.235])]), bila(0.11, S.toc, [0, -0.07, 0.2], [1.1, 0.8, 0.8]), bila(0.04, S.negru, [0, -0.03, 0.295])));
  cap.position.set(FERESTRE[i % 2], 0.62, 2.42);
  cap.visible = false;
  const g = grup(fete, cap, topeste(grup(placa(S.beton), cutie(0.14, HS, BLOC.a, m, [-3.13, HS / 2, 0]), cutie(0.14, HS, BLOC.a, m, [3.13, HS / 2, 0]), cutie(BLOC.l, HS, 0.14, m, [0, HS / 2, -2.13]),
    cutie(1.3, HS, 0.05, S.tencuiala, [2.5, HS / 2, 0.7]), cutie(0.1, HS, 1.6, S.tencuiala, [1.88, HS / 2, 1.45]), cutie(1.34, 0.08, 0.08, S.toc, [2.5, HS - 0.04, 2.26]))), cutie(1.2, HS - 0.08, 0.03, sticla, [2.5, HS / 2 - 0.04, 2.24]));
  g.sus = HS + 0.25;
  return Object.assign(g, {
    parter(da) { fete[0].visible = da; fete[1].visible = !da; },
    aprinde(da, repede) {
      fete.forEach((f) => f.aprinde(da ? 1 : 0));
      gsap.killTweensOf([cap.scale, cap.rotation]);
      if (repede) { cap.visible = da; cap.scale.setScalar(1); return; }
      if (da) { cap.visible = true; gsap.fromTo(cap.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.35, ease: 'back.out(2)' }); gsap.fromTo(cap.rotation, { z: -0.25 }, { z: 0.25, duration: 0.2, repeat: 5, yoyo: true, delay: 0.25, onComplete() { cap.rotation.z = 0; } }); }
      else gsap.to(cap.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.2, onComplete() { cap.visible = false; } });
    },
  });
}
// Lucrurile: fiecare are `joaca()`, ce face când e atins.
const LUCRU = {
  copac() { const g = grup(copac({ x: 0, z: 0 })); g.scale.setScalar(0.85); return { g, joaca() { sunet.ciripit(); gsap.fromTo(g.rotation, { z: -0.07 }, { z: 0.07, duration: 0.14, repeat: 5, yoyo: true, onComplete() { g.rotation.z = 0; } }); } }; },
  tobogan() {
    const u = asezat(vecin(3), 'sus'), g = grup(FACE.tobogan(), u);
    u.rotation.y = Math.PI / 2;
    const sus = () => u.position.set(-0.62, 1.12, 0);
    sus();
    return { g, joaca() {
      gsap.killTweensOf(u.position);
      sus();
      sunet.aer();
      gsap.timeline().to(u.position, { x: 0.95, y: 0.17, duration: 0.75, ease: 'power2.in', onComplete: sunet.hihi }).to(u.position, { x: 1.35, y: 0.1, duration: 0.2 })
        .to(u.position, { keyframes: [{ x: 0.2, y: 2, duration: 0.3 }, { x: -0.62, y: 1.12, duration: 0.3 }], delay: 0.7 });
    } };
  },
  leagan() {
    const f = FACE.leagan(), u = asezat(vecin(1), 'sus'), g = grup(f), b = { a: 0.12 };
    f.misca.add(u);
    u.position.set(0, -1.32, 0);
    return { g, cadru(t) { f.misca.rotation.x = b.a * Math.sin(t * 2.6); }, joaca() { sunet.hihi(); gsap.timeline().to(b, { a: 0.75, duration: 0.8 }).to(b, { a: 0.12, duration: 3, delay: 1.5 }); } };
  },
  panou() { const p = panou(), g = grup(p); p.spre(0); return { g, toate: true, joaca() { sunet.zap(); gsap.timeline().to({ t: 0 }, { t: 1, duration: 0.8, onUpdate() { p.spre(Math.sin(this.progress() * Math.PI * 2) * 40); } }); } }; },
};

export function porneste(svg, panza, { voce }) {
  const L = creeazaLumea(svg, panza, { departe: 260, umbre: 12, afara: true, podeaGoala: false }), { scena, ochi, tinta } = L;
  const sol = pamant(), bucati = creeazaBucati(scena), departeDeBloc = (z, x) => Math.abs(x) > 8 || z < -3.5 || z > 7.5;
  sol.pune([1, 1, 1, 1]);
  camp.iarba.value = 1;
  camp.casa.value = 0;
  scena.add(teren(), smocuri(220, departeDeBloc), sol.o, cutie(GROAPA.l + 0.8, 0.06, GROAPA.a + 0.8, S.teren, [0, 0.01, 0]), cutie(BLOC.l + 0.5, 0.15, BLOC.a + 0.6, S.beton, [0, 0.075, 0]));
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', TAVA);
  const $ = (s) => svg.querySelector(s), cos = $('#cos'), tava = [...svg.querySelectorAll('[data-f]')];

  // ---- ce e construit ---- `etaje`: de jos în sus; `coada`: cele care așteaptă macaraua; `dus`: ce e în mână.
  const salvat = citit(progres.tinut('blocul'));
  let etaje = [], lucruri = [], coada = [], inAer = null, noapte = salvat.noapte, gest = null, dus = null, cabinaLa = 0, rand = 0, urm = 0, inchis = false;
  const tot = () => etaje.length + coada.length + (inAer ? 1 : 0) + (dus?.etaj ? 1 : 0), varfY = () => nivel(etaje.length);
  // Acoperișul: marginea lui, căsuța liftului și ce s-a pus pe el urcă și coboară împreună.
  const varf = grup(topeste(grup([-1, 1].map((k) => [cutie(BLOC.l + 0.1, 0.28, 0.1, S.toc, [0, 0.14, k * 2.2]), cutie(0.1, 0.28, BLOC.a, S.toc, [k * 3.2, 0.14, 0])]), cutie(1.5, 0.75, 1.7, S.tencuiala, [2.5, 0.38, 1.4]), cutie(1.65, 0.1, 1.85, S.rosu, [2.5, 0.8, 1.4]))));
  const urs = vecin(0), cabina = grup(topeste(grup(cutie(1.05, 0.07, 1.1, S.negru, [0, 0.035, 0]), cutie(1.05, 0.07, 1.1, S.galben, [0, 1.25, 0]), cutie(1.05, 1.2, 0.05, S.galben, [0, 0.63, -0.52]))), urs);
  urs.scale.setScalar(0.72);
  urs.position.set(0, 0.07, 0.1);
  cabina.position.set(2.5, nivel(0), 1.5);
  const tinteste = cutie(BLOC.l + 0.3, 1, BLOC.a + 0.5, S.loc, [0, 0, 0]);
  tinteste.visible = tinteste.castShadow = false;
  const luna = new T.DirectionalLight('#b9cdff', 0); // noaptea, blocul și curtea trebuie să se vadă
  luna.position.set(5, 9, 14);
  scena.add(varf, cabina, tinteste, luna);

  const M = macara(tronsoanePentru(Math.max(1, salvat.etaje.length)));
  scena.add(M.tot);
  const creste = () => { while (M.tronsoane() < tronsoanePentru(Math.min(CEL_MULT, etaje.length + 1))) { M.pune(); sunet.prinde(); } };

  const cere = (id) => { voce.spune(id); indiciu.asteapta(); };
  // Se salvează și etajele care încă așteaptă macaraua sau sunt în mână: copilul poate ieși oricând.
  const salveaza = () => progres.tine('blocul', { etaje: [...etaje, dus?.etaj, inAer, ...coada.map((c) => ({ c }))].filter(Boolean).map(({ c, aprins }) => ({ c, aprins: !!aprins })), lucruri: lucruri.map(({ f, x, z, sus }) => ({ f, x, z, sus })), noapte });
  const arunca = (o) => { o.removeFromParent(); o.traverse((q) => { if (q.isMesh) q.geometry.dispose(); }); };
  const peTava = () => tava.forEach((el) => { el.style.opacity = (CULORI.includes(el.dataset.f) ? tot() >= CEL_MULT : lucruri.length >= LUCRURI_MULT) ? 0.45 : 1; });
  function nuMaiIncape() {
    sunet.boing();
    if (tot() >= CEL_MULT) voce.spune('blocul-plin', false);
    gsap.fromTo(cos, { rotation: -9 }, { rotation: 9, duration: 0.09, repeat: 5, yoyo: true, transformOrigin: '50% 100%', onComplete: () => gsap.set(cos, { rotation: 0 }) });
  }

  // Fiecare etaj cade la locul lui, cu tot ce are deasupra.
  function asaza(repede) {
    const cade = (o, y, suna) => {
      gsap.killTweensOf(o.position, 'y');
      if (repede) { o.position.y = y; return; }
      const d = Math.abs(o.position.y - y);
      if (d > 0.01) gsap.to(o.position, { y, duration: 0.15 + Math.min(0.4, d * 0.16), ease: 'power2.in', onComplete: suna });
    };
    etaje.forEach((e, i) => {
      e.g.parter(i === 0);
      gsap.killTweensOf(e.g.position);
      if (!repede) gsap.to(e.g.position, { x: 0, z: 0, duration: 0.15 }); else e.g.position.set(0, 0, 0);
      cade(e.g, nivel(i), sunet.buf);
    });
    cade(varf, varfY());
    varf.visible = cabina.visible = etaje.length > 0;
    if (cabinaLa >= etaje.length) cabinaLa = Math.max(0, etaje.length - 1);
    if (!repede) gsap.to(cabina.position, { y: nivel(cabinaLa), duration: 0.4, overwrite: true }); else cabina.position.y = nivel(cabinaLa);
    // Fără bloc nu există acoperiș: ce era pe el sare în curte.
    if (!etaje.length && !inAer && !coada.length && !dus) for (const q of lucruri.filter((l) => l.sus)) { lucruri = lucruri.filter((l) => l !== q); muta(q, locNou('copac', lucruri, 0)); lucruri.push(q); }
    peTava();
    salveaza();
  }

  // ---- macaraua aduce etajele, unul după altul ----
  function comanda(c) {
    if (tot() >= CEL_MULT) { nuMaiIncape(); return; }
    coada.push(c);
    salveaza();
    sunet.ia();
    peTava();
    urmatorul();
  }
  function urmatorul() {
    if (inAer || dus?.etaj || !coada.length) return;
    const c = coada.shift(), g = faEtaj(c, rand++), e = inAer = { c, g, aprins: false };
    creste();
    g.parter(!etaje.length);
    g.position.set(3, 0.05, 4.6);
    scena.add(g);
    gsap.from(g.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, ease: 'back.out(1.4)' });
    e.mers = gsap.timeline()
      .call(() => M.tine(g), null, 0.3)
      .to(varf.position, { y: varfY() + (lucruri.some((q) => q.sus) ? BLOC.h + 0.9 : 0), duration: 0.5 }, 0.5)
      .to(g.position, { y: varfY() + 0.45, duration: 0.65, ease: 'power2.inOut' }, 0.4)
      .to(g.position, { x: 0, z: 0, duration: 0.6, ease: 'power2.inOut' }, 0.85)
      .to(g.position, { y: varfY(), duration: 0.25, ease: 'power2.in' })
      .call(() => {
        M.tine(null);
        g.rotation.z = 0;
        inAer = null;
        etaje.push(e);
        sunet.ton(262 * 2 ** ((etaje.length - 1) / 7));
        bucati.praf(new T.Vector3(0, varfY() - BLOC.h, 2.4), { cat: 8, raza: 2, tare: 0.4 });
        asaza();
        numar(etaje.length - 1);
        indiciu.asteapta();
        urmatorul();
      });
  }
  // Al câtelea etaj e: se aude, unde există voce, și se vede o clipă lângă el.
  function numar(i) {
    voce.spune(`nr-${i + 1}`, false);
    $('#al-catelea')?.remove();
    const p = L.peEcran(new T.Vector3(3.9, nivel(i) + 0.75, 2.2));
    $('#duce').insertAdjacentHTML('beforebegin', `<g id="al-catelea" pointer-events="none" transform="translate(${p.x} ${p.y})"><g><circle class="disc" r="30"/><text class="cifra mica" dy=".35em">${i + 1}</text></g></g>`);
    gsap.timeline({ onComplete: () => $('#al-catelea')?.remove() }).fromTo('#al-catelea > g', { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' }).to('#al-catelea > g', { autoAlpha: 0, duration: 0.3 }, 1.5);
  }
  function vopseste(e, c) {
    if (e.c === c) { sunet.boing(); return; }
    const g = faEtaj(c, rand++), i = etaje.indexOf(e);
    g.position.copy(e.g.position);
    arunca(e.g);
    Object.assign(e, { c, g });
    g.parter(i === 0);
    if (e.aprins) g.aprinde(true, true);
    scena.add(g);
    sunet.aer();
    bucati.scantei(new T.Vector3(0, nivel(i) + 0.8, 2.6));
    salveaza();
  }
  function lumina(e, da = !e.aprins) {
    if (e.aprins === da) return;
    e.aprins = da;
    e.g.aprinde(da);
    if (da) sunet.lumina(); else sunet.clic();
    salveaza();
  }
  function cheama(i) {
    const d = Math.abs(cabinaLa - i);
    cabinaLa = i;
    sunet.clic();
    gsap.to(cabina.position, { y: nivel(i), duration: 0.4 + d * 0.45, ease: 'power1.inOut', overwrite: true, onUpdate: () => sunet.bucla('motor', 0.15), onComplete() {
      sunet.sonerie();
      gsap.to(urs.position, { y: 0.25, duration: 0.14, repeat: 3, yoyo: true });
      if (etaje[i]) { lumina(etaje[i], true); numar(i); }
    } });
  }

  // ---- lucrurile ----
  function muta(q, { x, z, sus }) {
    Object.assign(q, { x, z, sus });
    (sus ? varf : scena).add(q.g);
    q.g.position.set(x, sus ? 0 : 0.03, z);
  }
  function lucrul(f, loc) {
    const q = { f, ...LUCRU[f]() };
    muta(q, loc);
    return q;
  }
  function aduLucru(f) {
    if (lucruri.length >= LUCRURI_MULT) { nuMaiIncape(); return; }
    const q = lucrul(f, locNou(f, lucruri, etaje.length));
    lucruri.push(q);
    aterizeaza(q);
  }
  function aterizeaza(q) {
    const y = q.sus ? 0 : 0.03;
    gsap.fromTo(q.g.position, { y: y + 1.2 }, { y, duration: 0.35, ease: 'bounce.out' });
    sunet.lemn();
    peTava();
    salveaza();
    indiciu.asteapta();
  }
  function joaca(q) {
    q.joaca();
    if (q.toate) etaje.forEach((e, i) => gsap.delayedCall(0.2 + i * 0.12, () => { if (!inchis && etaje.includes(e)) lumina(e, true); }));
  }
  function cerul(durata = 1.2) {
    L.cerul.vreme(noapte ? 'noapte' : 'zi', durata);
    gsap.to(luna, { intensity: noapte ? 1.5 : 0, duration: durata, overwrite: true });
    gsap.set('#cer-luna', { display: noapte ? 'none' : '' });
    gsap.set('#cer-soare', { display: noapte ? '' : 'none' });
  }

  const indiciu = creeazaIndiciu({
    repeta: () => voce.repeta(false),
    ascunde: ascundeMana,
    // Pe rând: un etaj nou, un etaj de atins, un lucru pentru curte.
    arata() {
      const k = etaje.length ? urm++ % 3 : 0, mijloc = (y, x = -0.8) => L.peEcran(new T.Vector3(x, y, 2.3));
      if (k === 1) { const p = mijloc(nivel(Math.floor(etaje.length / 2)) + 0.75); arataMana(p, p); return; }
      if (k === 2 && lucruri.length < LUCRURI_MULT) { arataMana(LOC.copac, L.peEcran(new T.Vector3(4.5, 0.5, 4.8))); return; }
      if (tot() >= CEL_MULT) { arataMana(mijloc(varfY() - 0.75), COS); return; }
      arataMana(LOC[CULORI[etaje.length % CULORI.length]], mijloc(varfY() + 0.7));
    },
  });

  // ---- degetul ----
  const laCos = (q) => Math.hypot(q.x - COS.x, q.y - COS.y) < 100, peZid = (e, z = 2.3) => L.peSol(e, -100, z);
  // Peste ce e degetul: un etaj, locul de deasupra lor sau nimic.
  function tintaEtaj(e) {
    const p = peZid(e), i = Math.abs(p.x) < 4.2 ? etajulLa(p.y, etaje.length) : null;
    return i ?? 'sus';
  }
  // Unde ajunge un lucru lăsat aici: pe acoperiș sau în curte.
  function locLa(e) {
    const p = peZid(e, 0);
    if (etaje.length && p.y > varfY() - 0.4 && Math.abs(p.x) < 3.6) return potrivit({ x: p.x, z: 0, sus: true });
    const s = L.peSol(e, 0, 3);
    return potrivit({ x: s.x, z: s.z });
  }
  const arataTinta = (i) => { tinteste.visible = i !== null; if (i !== null) { const y = i === 'sus' ? varfY() : nivel(i); tinteste.scale.y = i === 'sus' ? 0.3 : BLOC.h; tinteste.position.y = y + tinteste.scale.y / 2; } };

  function incepeTrasul(e, q) {
    const { f, etaj, lucru } = gest;
    if (f) {
      if (CULORI.includes(f) ? tot() >= CEL_MULT && !etaje.length : lucruri.length >= LUCRURI_MULT) { nuMaiIncape(); gest.f = null; return; }
      dus = { f };
      $('#duce').innerHTML = SEMNE_BLOC[f];
      sunet.ia();
    } else if (lucru) {
      dus = { lucru };
      gsap.killTweensOf(lucru.g.position);
      sunet.ia();
    } else if (etaj && etaje.includes(etaj) && !inAer) {
      const p = peZid(e, 3), y = etaj.g.position.y;
      etaje = etaje.filter((x) => x !== etaj);
      dus = { etaj, dx: etaj.g.position.x - p.x, dy: y - p.y, y };
      etaj.g.parter(false);
      sunet.scartie();
      asaza();
    } else return;
    poarta(e, q);
  }
  function poarta(e, q) {
    cos.style.opacity = laCos(q) ? 0.6 : 1;
    if (dus.f) {
      gsap.set('#duce', { x: q.x, y: q.y - 30 });
      if (CULORI.includes(dus.f)) arataTinta(laCos(q) ? null : tintaEtaj(e));
    } else if (dus.lucru) {
      const l = locLa(e);
      muta(dus.lucru, l);
      dus.lucru.g.position.y += 0.35;
    } else {
      const p = peZid(e, 3);
      dus.y = p.y + dus.dy;
      dus.etaj.g.position.set(p.x + dus.dx, dus.y, 3);
      arataTinta(null);
    }
  }
  function lasaJos(e, q, intrerupt) {
    const d = dus;
    dus = null;
    cos.style.opacity = 1;
    arataTinta(null);
    $('#duce').innerHTML = '';
    if (d.f) {
      if (intrerupt || laCos(q)) return;
      if (CULORI.includes(d.f)) { const i = tintaEtaj(e); if (i === 'sus') comanda(d.f); else vopseste(etaje[i], d.f); return; }
      const l = lucrul(d.f, locLa(e));
      lucruri.push(l);
      aterizeaza(l);
    } else if (d.lucru) {
      if (laCos(q) && !intrerupt) { lucruri = lucruri.filter((l) => l !== d.lucru); arunca(d.lucru.g); sunet.pufait(); peTava(); salveaza(); } else aterizeaza(d.lucru);
    } else {
      if (laCos(q) && !intrerupt) { arunca(d.etaj.g); sunet.pufait(); } else etaje = insereaza(etaje, locIntre(d.y, etaje.length), d.etaj);
      asaza();
      urmatorul();
    }
  }
  function atins(e) {
    if (gest.cer) { noapte = !noapte; sunet.clic(); cerul(); salveaza(); return; }
    if (gest.f) { if (CULORI.includes(gest.f)) comanda(gest.f); else aduLucru(gest.f); return; }
    if (gest.lucru) { if (lucruri.includes(gest.lucru)) joaca(gest.lucru); return; }
    const i = etaje.indexOf(gest.etaj);
    if (i < 0) return;
    if (peZid(e).x > PUT) cheama(i); else lumina(gest.etaj);
  }
  const lasa = (e, intrerupt) => {
    if (dus) lasaJos(e, punctSvg(svg, e.clientX, e.clientY), intrerupt);
    else if (gest && !gest.miscat && !intrerupt) atins(e);
    gest = null;
  };
  svg.onpointerdown = (e) => {
    indiciu.atins();
    // Un deget care doar se sprijină pe ecran lasă locul celui nou; unul care trage, nu.
    if (gest) { if (gest.miscat) return; gest = null; }
    const q = punctSvg(svg, e.clientX, e.clientY), f = e.target.closest('[data-f]')?.dataset.f, cer = !!e.target.closest('[data-cer]');
    gest = { deget: e.pointerId, start: q, f, cer, miscat: false };
    if (!f && !cer) {
      // Pe zid, lucrul de pe acoperiș se ia doar dacă degetul e chiar pe el.
      const p = peZid(e), i = Math.abs(p.x) < 4.2 ? etajulLa(p.y, etaje.length) : null, o = L.ceAtinge(e, lucruri.map((l) => l.g), i === null ? 55 : 0);
      gest.lucru = o && lucruri.find((l) => l.g === o);
      if (!gest.lucru && i !== null) gest.etaj = etaje[i];
    }
    svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove = (e) => {
    if (e.pointerId !== gest?.deget) return;
    const q = punctSvg(svg, e.clientX, e.clientY);
    if (dus) { poarta(e, q); return; }
    if (gest.miscat || Math.hypot(q.x - gest.start.x, q.y - gest.start.y) < 14) return;
    gest.miscat = true;
    incepeTrasul(e, q);
  };
  svg.onpointerup = svg.onpointercancel = (e) => { if (gest?.deget === e.pointerId) lasa(e, e.type !== 'pointerup'); };

  // ---- cadrul ---- Camera se dă înapoi cât crește blocul; cu ceva în mână stă, ca degetul să nu alunece de pe loc.
  let inalt = Math.max(3, salvat.etaje.length + 1);
  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    if (!dus) inalt += (Math.max(3, etaje.length + 1) - inalt) * Math.min(1, s * 2);
    const h = nivel(inalt);
    ochi.position.set(1.2, 2.4 + h * 0.62, 15.5 + h * 1.35);
    tinta.set(0, 0.4 + h * 0.47, 0);
    L.lumineaza(0, h * 0.3);
    M.cadru(s);
    lucruri.forEach((q) => q.cadru?.(timp));
    ceas.value = timp;
    L.cerul.cadru(timp);
    bucati.cadru?.(s);
    L.deseneaza();
  }

  for (const { c, aprins } of salvat.etaje) { const g = faEtaj(c, rand++); scena.add(g); if (aprins) g.aprinde(true, true); etaje.push({ c, g, aprins }); }
  asaza(true);
  lucruri = salvat.lucruri.map((q) => lucrul(q.f, q));
  peTava();
  salveaza();
  cerul(0);
  gsap.ticker.add(cadru);
  cere('blocul-cere');
  return {
    // „?”: face ceva ce n-a făcut încă: două etaje, un copac, o lumină, liftul, noaptea; apoi încă un etaj, cât încap.
    pas() {
      if (gest?.miscat || inAer || coada.length) return;
      if (etaje.length < 2) comanda(CULORI[etaje.length]);
      else if (!lucruri.length) aduLucru('copac');
      else if (!etaje.some((e) => e.aprins)) lumina(etaje[0]);
      else if (!cabinaLa) cheama(etaje.length - 1);
      else if (tot() < CEL_MULT) comanda(CULORI[etaje.length % CULORI.length]);
      else { noapte = !noapte; cerul(); salveaza(); }
    },
    opreste() {
      inchis = true;
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      inAer?.mers.kill();
      gsap.killTweensOf([varf.position, cabina.position, urs.position, ...etaje.map((e) => e.g.position), ...lucruri.map((q) => q.g.position)]);
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare: inAer || coada.length ? 'macara' : 'joc', etaje: etaje.map((e) => e.c + (e.aprins ? '*' : '')).join(' '), lucruri: lucruri.map((q) => q.f + (q.sus ? '^' : '')).join(' '), noapte, lift: cabinaLa, tronsoane: M.tronsoane() }),
    proba: () => ({ etaje: etaje.map((_, i) => L.peEcran(new T.Vector3(-0.8, nivel(i) + 0.75, 2.3))), lift: etaje.map((_, i) => L.peEcran(new T.Vector3(2.5, nivel(i) + 0.75, 2.3))), sus: L.peEcran(new T.Vector3(-0.8, varfY() + 0.8, 0)), lucruri: lucruri.map((q) => L.peEcran(q.g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.7, 0)))), curte: L.peEcran(new T.Vector3(-4, 0, 5)), tava: LOC, cos: COS, cer: CER }),
  };
}
