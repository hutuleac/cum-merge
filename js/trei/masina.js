// „Mașina mea”: jocul. Mașina stă în cadru și drumul fuge; motorul ei, tăiat, merge odată cu ea, în lupa din stânga.
import * as T from '../../lib/three.min.js';
import { creeazaLumea } from './lume.js';
import { motorul, bordul, BORD, Z } from './motor-piese.js';
import { masina, clipeste } from './masini.js';
import { M as MAT, rotunjit } from './unelte.js';
import { creeazaPraful } from './particule.js';
import { drumul, luminile, vaca as faVaca, pompa, ploaia } from './masina-piese.js';
import { MASINI, TREPTE, PE_SECUNDA, creeazaMasina } from '../masina.js';
import { semn, maneta, PAS_TREAPTA } from '../desen-masina.js';
import { peEcran, LIMITA } from '../turatie.js';
import { creeazaCalitatea } from '../calitate.js';
import { apropie, arc } from '../dinamica.js';
import { gest } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const calitate = creeazaCalitatea();
// Camera, în lungimi de mașină: unghiul, distanța, cât de sus, cât e împinsă mașina spre dreapta. `x`: ce parte a ei privește.
const CADRE = {
  tot: { a: 0.34, d: 2.95, h: 0.34, dx: 0.37, x: 0, jos: 0.15 },
  spate: { a: -0.62, d: 2.95, h: 0.42, dx: 0.35, x: 0, jos: 0.15 },
  parbriz: { a: 0.92, d: 1.75, h: 0.4, dx: 0.21, x: 0.12, jos: 0.1 },
  vaca: { a: 0.3, d: 3.9, h: 0.4, dx: 0.03, x: 0.25, jos: 0.2 },
};
const MOTOR = { x: -0.934, y: 0.334, z: -4, s: 0.15 }; // lupa, prinsă de cameră
const LUPA = { x: 18, y: 122, l: 448, h: 268 };
const MANETA = { x: 1064, y: 176 }, SCHIMBA = { x: 88, y: 476 };
const BUTOANE = [['buson', 536], ['sterge', 666], ['semnal', 796], ['far', 926]], SUS = 262;
const NUME = { buson: 'Pune benzină', sterge: 'Ștergătoarele', semnal: 'Semnalizarea', far: 'Farurile' };
const VACA_LA = 110; // după câți metri de mers înainte apare o vacă

export function porneste(svg, panza, { voce }) {
  const L = creeazaLumea(svg, panza, { departe: 190, umbre: 6, afara: true, podeaGoala: false }), { scena, ochi, tinta, masa } = L;
  L.calitate(calitate.acum);
  calitate.odihna();
  const drum = drumul(), fum = creeazaPraful(scena, 320, { fum: true });
  scena.add(drum.g);

  // ---- motorul din lupă și bordul, prinse de cameră ----
  const mot = motorul(), bord = bordul(true), sprijin = new T.Group(), lampa = new T.PointLight('#fff4e0', 5, 3, 1.4);
  mot.g.traverse((o) => { o.castShadow = o.receiveShadow = false; if (o.isPointLight) o.distance *= MOTOR.s * 1.2; });
  const foc = mot.bloc.children.find((o) => o.isPointLight);
  sprijin.add(mot.g, rotunjit(9.05, 5.4, 0.1, 0.045, new T.MeshStandardMaterial({ color: '#22292d', roughness: 0.8, metalness: 0 }), [-0.35, 0.125, -1.5]));
  mot.g.position.set(-0.36, -0.42, 0);
  mot.g.scale.setScalar(1.2);
  mot.g.rotation.set(0.08, -0.1, 0);
  sprijin.position.set(MOTOR.x, MOTOR.y, MOTOR.z);
  sprijin.scale.setScalar(MOTOR.s);
  lampa.position.set(MOTOR.x + 0.25, MOTOR.y + 0.35, -3.1);
  masa.add(sprijin, bord.g, lampa);
  const luna = new T.PointLight('#b9cdff', 0, 26, 1.1); // noaptea, mașina trebuie să se vadă și ea
  luna.position.set(1, 5, 8);
  scena.add(luna);

  // ---- butoanele ----
  const buton = (fel, x, y, nume) => `<g transform="translate(${x} ${y})"><g id="b-${fel}" class="piesa" role="button" aria-label="${nume}"><rect class="atins" x="-64" y="-64" width="128" height="128"/>${semn(fel)}</g></g>`;
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="comenzi">
    <g id="lupa" pointer-events="none"><path id="raza" fill="#fff" fill-opacity=".16"/><rect x="${LUPA.x}" y="${LUPA.y}" width="${LUPA.l}" height="${LUPA.h}" rx="8" fill="none" stroke="#fff" stroke-width="6"/></g>
    <g id="fire" pointer-events="none" stroke="#fff" stroke-width="4" stroke-linecap="round">${BUTOANE.map(([f]) => `<line id="fir-${f}"/><circle id="nod-${f}" r="5" fill="#fff"/>`).join('')}</g>
    <path id="b-claxon" class="piesa atins" role="button" aria-label="Claxonul"/>
    <circle id="b-start" class="piesa atins" r="78" role="button" aria-label="Pornește sau oprește motorul"/>
    <rect id="b-frana" class="piesa atins" x="-80" y="-80" width="160" height="160" role="button" aria-label="Pedala de frână"/>
    <rect id="b-pedala" class="piesa atins" x="-70" y="-88" width="140" height="176" role="button" aria-label="Pedala de accelerație"/>
    ${BUTOANE.map(([f, x]) => buton(f, x, SUS, NUME[f])).join('')}${buton('schimba', SCHIMBA.x, SCHIMBA.y, 'Altă mașină')}
    <circle id="nivel" cx="${BUTOANE[0][1]}" cy="${SUS}" r="46" fill="none" stroke-width="9" stroke-linecap="round" pathLength="100" transform="rotate(-90 ${BUTOANE[0][1]} ${SUS})" pointer-events="none"/>
    <g id="claxon-semn" pointer-events="none">${semn('claxon', 0.62)}</g>
    <g transform="translate(${MANETA.x} ${MANETA.y})"><g id="b-maneta" class="piesa" role="button" aria-label="Schimbătorul de viteze"><rect class="atins" x="-66" y="-66" width="132" height="${3 * PAS_TREAPTA + 132}"/>${maneta(TREPTE)}</g></g></g>`);
  const $ = (s) => svg.querySelector(s);
  const el = Object.fromEntries(['raza', 'nivel', 'b-claxon', 'claxon-semn', 'fire', ...BUTOANE.flatMap(([f]) => [`fir-${f}`, `nod-${f}`])].map((k) => [k, $(`#${k}`)]));
  const cap = $('.maneta-cap');

  // ---- mașina aleasă ----
  let nr = Math.max(0, MASINI.findIndex((d) => d.fel === progres.tinut('masina')?.fel)), d, m, car, lum, plo, roti, tabla, L0, cutie;
  const leagan = arc(9, 0.32);
  function aduce(i) {
    const vechi = m;
    if (car) { scena.remove(car); plo.pleaca(); }
    nr = i; d = MASINI[i];
    m = creeazaMasina(d);
    if (vechi) { m.benzina = vechi.benzina; m.drum = vechi.drum; }
    car = masina(d.fel);
    roti = []; tabla = null;
    car.traverse((o) => { if (o.userData.roata) roti.push(o); if (o.name === 'caroserie') tabla = o; });
    tabla.rotation.order = 'ZYX';
    cutie = new T.Box3().setFromObject(car);
    L0 = Math.max(4.3, (cutie.max.x - cutie.min.x) * 0.96);
    lum = luminile(d);
    tabla.add(lum.g);
    scena.add(car);
    plo = ploaia(scena, d, tabla);
    progres.tine('masina', { fel: d.fel });
  }
  aduce(nr);

  let timpul = 0, u = 200, rotit = 0, palete = 0, prins = 0, fierbinte = 0, apasat = 0, dinainte = 'oprit', taiat = false, flacara = 0, fumat = 0;
  let tinut = false, tras = null, tine = 0, pedala = 0, peFrana = false, frana = 0, joacaGaz = null, joacaFrana = null, scartait = false, vDinainte = 0;
  let farul = false, noapte = 0, ploua = false, semnal = false, clipa = 0, aprins = false, bip = 0, cadrul = 'tot', pePrivire = 0, girofar = 0, alim = null, plinCat = 0, deLaVaca = 0, treaptaArat = -1;
  const incercat = new Set(), k = {}, puncte = {};
  for (const x of Object.keys(CADRE.tot)) k[x] = { x: CADRE.tot[x], v: 0 };
  const lung = { x: L0, v: 0 };

  // ---- vaca ----
  const V = faVaca();
  V.g.rotation.y = Math.PI; V.g.visible = false;
  scena.add(V.g);
  let fuge = null; // { x, t } cât aleargă spre câmp
  const vacaSta = () => m.vaca !== null && m.v === 0 && m.treapta === 'D' && m.vaca < 6;

  // ---- vocea și indiciile ----
  let cerut = null;
  const spusa = new Set();
  const cere = (id, mereu = false) => { cerut = id; if (mereu || !spusa.has(id)) { spusa.add(id); voce.spune(id); } indiciu.asteapta(); };
  // Ce ar fi bine de făcut acum; în rest, ceva neîncercat încă.
  function urmatorul() {
    if (alim) return null;
    if (vacaSta()) return 'claxon';
    if (!m.benzina) return 'buson';
    if (m.M.stare === 'oprit') return 'start';
    if (m.vrea === 'P' || (m.vrea === 'N' && incercat.has('pedala'))) return 'D';
    if (!incercat.has('pedala')) return 'pedala';
    return ['far', 'semnal', 'sterge', 'frana', 'claxon', 'R'].find((f) => !incercat.has(f)) ?? (m.vrea === 'R' ? 'D' : 'pedala');
  }
  const unde = (f) => (TREPTE.includes(f) ? { x: MANETA.x, y: MANETA.y + TREPTE.indexOf(f) * PAS_TREAPTA } : puncte[f]);
  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata() { const f = urmatorul(); if (f) arataMana(unde(f)); } });
  const atins = (f) => { incercat.add(f); indiciu.atins(); };

  // ---- comenzile ----
  function apasaStart() {
    sunet.clic(); atins('start');
    gsap.timeline().to({}, { duration: 0.09, onUpdate() { apasat = this.progress(); } }).to({}, { duration: 0.16, onUpdate() { apasat = 1 - this.progress(); } });
    if (alim) return;
    if (m.M.stare === 'oprit') m.start(); else m.M.opreste();
  }
  function schimba(t) {
    if (alim || t === m.vrea) return;
    sunet.cioc(); atins(t);
    m.schimba(t);
    cadrul = t === 'R' ? 'spate' : 'tot';
    pePrivire = 0;
  }
  const lasaFrana = () => { peFrana = false; };
  const calca = (v) => { lasaFrana(); joacaFrana?.kill(); joacaGaz?.kill(); joacaGaz = null; tras = v; tinut = true; };
  const ridica = () => { if (tinut && m.M.turbo > 0.45) sunet.aer(); tinut = false; tras = null; };
  const gazScurt = () => { atins('pedala'); calca(0.9); joacaGaz = gsap.delayedCall(1.6, ridica); };
  const calcaFrana = () => { joacaFrana?.kill(); joacaGaz?.kill(); ridica(); peFrana = true; atins('frana'); };
  const franaScurta = () => { calcaFrana(); joacaFrana = gsap.delayedCall(1.3, lasaFrana); };
  function claxoneaza() {
    atins('claxon');
    if (d.fel === 'pompieri') { sunet.claxonMare(); girofar = 3.2; } else sunet.claxon();
    gsap.fromTo('#claxon-semn g', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, clearProps: 'transform', overwrite: true });
    if (m.vaca !== null && m.vaca < 30 && !fuge) { fuge = { x: m.vaca, t: 0 }; m.vaca = null; deLaVaca = 0; gsap.delayedCall(0.35, sunet.vaca); if (cerut === 'masina-vaca') { cerut = null; voce.taci(); } }
  }
  const comanda = {
    far() { farul = !farul; sunet.clic(); vremea(); },
    semnal() { semnal = !semnal; clipa = 0; aprins = false; sunet.clic(); },
    sterge() { ploua = !ploua; sunet.clic(); vremea(); if (ploua) { cadrul = 'parbriz'; pePrivire = 5; } },
    buson() { if (alim) return; if (m.benzina > 0.97) { sunet.clopot(); salta('buson'); return; } alim = 'opreste'; m.schimba('P'); sunet.clic(); indiciu.opreste(); if (cerut === 'masina-benzina') { cerut = null; voce.taci(); } },
  };
  const vremea = () => L.cerul.vreme(farul ? 'noapte' : ploua ? 'ploaie' : 'zi', 1.1);
  const salta = (f) => gsap.fromTo(`#b-${f}`, { scale: 0.86, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
  const apasa = (f) => { if (f in comanda) { atins(f); salta(f); comanda[f](); } else ({ start: apasaStart, claxon: claxoneaza, frana: franaScurta, pedala: gazScurt }[f] ?? (() => schimba(f)))(); };

  let y0 = 0, t0 = 0, q0 = null;
  const mereu = () => true;
  gest(svg, $('#b-start'), { activ: mereu, atinge: apasaStart });
  gest(svg, $('#b-pedala'), {
    activ: mereu,
    incepe(q) { y0 = q.y; t0 = timpul; atins('pedala'); calca(null); },
    misca(q) { tras = Math.max(0.05, Math.min(1, 0.55 + (q.y - y0) / 110)); },
    atinge() { if (timpul - t0 < 0.28) gazScurt(); else ridica(); },
    lasa: ridica,
  });
  gest(svg, $('#b-frana'), { activ: mereu, incepe() { t0 = timpul; calcaFrana(); }, atinge() { if (timpul - t0 < 0.28) franaScurta(); else lasaFrana(); }, lasa: lasaFrana });
  gest(svg, $('#b-claxon'), { activ: mereu, atinge: claxoneaza });
  const treaptaDe = (q) => TREPTE[Math.max(0, Math.min(3, Math.round((q.y - MANETA.y) / PAS_TREAPTA)))];
  gest(svg, $('#b-maneta'), { activ: mereu, incepe(q) { q0 = q; }, misca(q) { schimba(treaptaDe(q)); }, atinge() { schimba(treaptaDe(q0)); } });
  for (const [f] of BUTOANE) gest(svg, $(`#b-${f}`), { activ: mereu, atinge: () => apasa(f) });
  gest(svg, $('#b-schimba'), { activ: mereu, atinge() {
    if (alim) return;
    atins('schimba'); salta('schimba'); sunet.sus();
    const mers = m.M.stare === 'pornit';
    ridica(); lasaFrana();
    aduce((nr + 1) % MASINI.length);
    if (mers) m.start();
    cadrul = 'tot'; pePrivire = 0; dinainte = 'oprit'; vDinainte = 0; V.g.visible = false; fuge = null; deLaVaca = 0;
    gsap.fromTo(car.position, { y: 0.7 }, { y: 0, duration: 0.5, ease: 'bounce.out', onComplete: sunet.buf });
  } });

  // ---- alimentarea: mașina se oprește, motorul se stinge, pompa vine, rezervorul se umple ----
  let P = null;
  function alimenteaza(s) {
    if (alim === 'opreste' && m.v === 0) {
      m.M.opreste();
      alim = 'vine';
      P = pompa(d);
      P.furtun.visible = false;
      scena.add(P.g);
      cadrul = 'tot';
      gsap.from(P.g.position, { y: -2.2, duration: 0.6, ease: 'back.out(1.3)', onComplete() { P.furtun.visible = true; sunet.prinde(); alim = 'curge'; plinCat = 0; } });
    }
    if (alim === 'curge') {
      plinCat += s;
      sunet.bucla('apa', 0.35);
      m.umple(s * 0.34);
      if (m.benzina >= 1 && plinCat > 0.8) {
        alim = 'pleaca';
        sunet.clopot();
        P.furtun.visible = false;
        gsap.to(P.g.position, { y: -2.2, duration: 0.5, delay: 0.3, ease: 'power2.in', onComplete() { scena.remove(P.g); P = null; alim = null; indiciu.asteapta(); } });
      }
    }
  }

  function sunete(nVechi) {
    const M = m.M;
    if (M.stare === 'demaror') { sunet.bucla('demaror', 0.35 + 0.3 * Math.sin(timpul * 21)); if (M.n > 450 && nVechi <= 450) sunet.pufait(); }
    if (M.stare === 'pornit') sunet.bucla('motor', Math.max(0, Math.min(1, (M.n - 700) / (LIMITA - 700))), d.ton);
    if (M.turbo > 0.12) { sunet.bucla('turbina', M.turbo); sunet.bucla('aspira', M.gaze * 1.4); }
    if (M.taie && !taiat) { sunet.poc(); flacara = 1; }
    taiat = M.taie;
    const iute = m.v / LIMITA;
    if (iute > 0.03) sunet.bucla('rulare', iute * 0.7);
    if (m.frana > 0.2 && iute > 0.02) sunet.bucla('placute', m.frana * (0.2 + iute * 0.7));
    if (m.frana > 0.6 && iute > 0.45 && !scartait) { sunet.scrasnet(); scartait = true; }
    if (m.frana < 0.1) scartait = false;
    if (ploua) sunet.bucla('apa', 0.02);
    if (girofar > 0) sunet.bucla('sirena', 0.5 + 0.5 * Math.sin(timpul * 4));
  }
  const loc = new T.Vector3(), spre = new T.Vector3();
  function iesFumul(s, vx) {
    const M = m.M, des = Math.min(1, M.gaze * 1.8 * Math.sqrt(d.fum));
    fumat += s * (M.stare === 'pornit' ? 8 + 95 * M.gaze * d.fum : M.stare === 'demaror' && M.n > 450 ? 40 : 0);
    loc.set(...d.teava);
    for (; fumat > 1; fumat--) fum.pune(loc, { cat: 1, raza: 0.05, marime: (0.5 + 0.8 * des) * d.fum, culoare: des > 0.45 ? '#55585b' : des > 0.2 ? '#9a9da0' : '#d3d6d8', tare: 0.5 + 0.25 * des, sus: 0.5, iute: 0.06 + 0.16 * Math.random(), durata: 1.6, spre: spre.set(-(0.5 + 1.3 * des) * (0.6 + 0.6 * Math.random()) - vx * 0.3, 0.1 + 0.5 * des * Math.random(), 0.12) });
    if (flacara === 1) fum.pune(loc, { cat: 9, raza: 0.05, marime: 0.42, culoare: '#ffa53a', tare: 1, sus: 0.1, iute: 0.2, durata: 0.16, spre: spre.set(-4.5, 0, 0) });
    flacara = Math.max(0, flacara - s * 9);
    // Discurile încinse scot fum cât freacă.
    if (m.frana > 0.5 && m.v > 1200 && Math.random() < s * 40) { const r = roti[Math.floor(Math.random() * roti.length)]; r.getWorldPosition(loc); loc.z = Math.abs(loc.z) + 0.15; fum.pune(loc, { cat: 1, raza: 0.1, marime: 0.5, culoare: '#d5d8da', tare: 0.35, sus: 0.6, iute: 0.15, durata: 1, spre: spre.set(-vx * 0.5, 0, 0) }); }
    fum.cadru(s);
  }
  function camera(s) {
    if (pePrivire > 0 && (pePrivire -= s) <= 0) cadrul = m.vrea === 'R' ? 'spate' : 'tot';
    const c = CADRE[(fuge && fuge.t < 2.5) || (m.vaca !== null && m.vaca < 22 && m.sens > 0 && m.vrea === 'D') ? 'vaca' : cadrul];
    for (const x of Object.keys(k)) apropie(k[x], c[x], 3, s);
    apropie(lung, L0, 4, s);
    const l = lung.x, dist = k.d.x * l, a = k.a.x, zg = 0.004 * Math.max(0, m.M.n / LIMITA - 0.5) * l;
    tinta.set(k.x.x * l - Math.cos(a) * k.dx.x * l, 0.62 + k.jos.x * l, Math.sin(a) * k.dx.x * l);
    ochi.position.set(tinta.x + dist * Math.sin(a) + zg * Math.sin(timpul * 71), tinta.y + k.h.x * l + zg * Math.sin(timpul * 83), tinta.z + dist * Math.cos(a));
  }

  const punct = (x, y, z) => L.peEcran(tabla.localToWorld(loc.set(x, y, z)));
  function asaza() {
    for (const n of ['start', 'frana', 'pedala']) { puncte[n] = L.peEcran(new T.Vector3(...(BORD[n]), Z).applyMatrix4(masa.matrixWorld)); $(`#b-${n}`).setAttribute('transform', `translate(${puncte[n].x} ${puncte[n].y})`); }
    for (const [f, x] of BUTOANE) puncte[f] = { x, y: SUS };
  }
  // Firele de la butoane la piesele lor, raza lupei și zona claxonului urmează mașina.
  function semnele() {
    const aproape = cadrul === 'parbriz' ? 0 : 1, [[px, py], [qx, qy]] = d.parbriz;
    const tel = { buson: punct(...d.buson), sterge: punct((px + qx) / 2, (py + qy) / 2, d.parbriz[2] * 0.7), semnal: punct(...d.semnal), far: punct(...d.far) };
    el.fire.setAttribute('opacity', aproape * 0.85);
    for (const [f, x] of BUTOANE) {
      const t = tel[f], l = Math.hypot(t.x - x, t.y - SUS), e = el[`fir-${f}`];
      e.setAttribute('x1', x + ((t.x - x) * 44) / l); e.setAttribute('y1', SUS + ((t.y - SUS) * 44) / l); e.setAttribute('x2', t.x); e.setAttribute('y2', t.y);
      el[`nod-${f}`].setAttribute('cx', t.x); el[`nod-${f}`].setAttribute('cy', t.y);
    }
    const mo = punct(d.motor[0], d.motor[1], cutie.max.z * 0.6), dr = LUPA.x + LUPA.l;
    el.raza.setAttribute('d', `M${dr} ${LUPA.y + 20}L${mo.x} ${mo.y}L${dr} ${LUPA.y + LUPA.h - 20}Z`);
    el.raza.setAttribute('opacity', aproape);
    const a = punct(cutie.min.x, 0.1, cutie.max.z), b = punct(cutie.max.x, 0.1, cutie.max.z), sus = punct(0, cutie.max.y, 0).y, x0 = Math.max(330, Math.min(a.x, b.x)), x1 = Math.min(985, Math.max(a.x, b.x)), y1 = Math.min(545, Math.max(a.y, b.y) + 6), ys = Math.max(SUS + 66, sus - 10);
    el['b-claxon'].setAttribute('d', `M${x0} ${ys}H${x1}V${y1}H${x0}Z`);
    puncte.claxon = punct(d.fel === 'pompieri' ? 1.2 : -0.25, cutie.max.y * 0.46, cutie.max.z);
    el['claxon-semn'].setAttribute('transform', `translate(${puncte.claxon.x} ${puncte.claxon.y})`);
    const i = TREPTE.indexOf(m.treapta === m.vrea ? m.vrea : m.treapta);
    if (i !== treaptaArat) { treaptaArat = i; gsap.to(cap, { attr: { cy: i * PAS_TREAPTA }, duration: 0.2, ease: 'power2.out' }); svg.querySelectorAll('.treapta').forEach((t, j) => t.setAttribute('color', j === i ? '#23404a' : '#dfe6e8')); }
    el.nivel.setAttribute('stroke-dasharray', `${(m.benzina * 100).toFixed(1)} 200`);
    el.nivel.setAttribute('stroke', m.benzina > 0.2 ? '#35a853' : Math.sin(timpul * 7) > 0 ? '#e0331c' : '#ff9a7a');
  }

  function drumulVacii(s, dx) {
    if (fuge) {
      fuge.t += s; fuge.x -= dx;
      V.g.position.set(cutie.max.x + fuge.x + 0.6, 0.12 * Math.abs(Math.sin(fuge.t * 9)), -fuge.t * 4.6);
      V.g.rotation.y = Math.PI / 2;
      if (fuge.t > 4.5) { fuge = null; V.g.visible = false; }
    } else if (m.vaca !== null) {
      V.g.visible = true;
      V.g.rotation.y = Math.PI;
      V.g.position.set(cutie.max.x + m.vaca + 0.6, 0, 0);
      if (vacaSta()) { if (cerut !== 'masina-vaca') cere('masina-vaca', true); } else if (m.vaca > 70) { m.vaca = null; V.g.visible = false; }
    } else if (m.treapta === 'D') { deLaVaca += Math.max(0, dx); if (deLaVaca > VACA_LA) { deLaVaca = 0; m.vaca = 48; } }
    if (V.g.visible) V.pas(timpul, !!fuge);
  }

  function cadru(_, dt) {
    const s = Math.min(0.05, dt / 1000), M = m.M, nVechi = M.n, drumVechi = m.drum;
    timpul += s;
    tine = tinut ? tine + s : 0;
    const vrea = !tinut ? 0 : tras ?? Math.min(1, 0.4 + tine * 0.45);
    pedala += (vrea - pedala) * Math.min(1, s * (vrea > pedala ? 11 : 15));
    frana += ((peFrana || alim === 'opreste' ? 1 : 0) - frana) * Math.min(1, s * (peFrana ? 7 : 14));
    if (frana < 0.01) frana = 0;
    if (alim) alimenteaza(s);
    m.pas(s, alim ? 0 : pedala, frana);
    const dx = m.drum - drumVechi, vx = m.sens * m.v * PE_SECUNDA;
    if (dinainte === 'demaror' && M.stare === 'pornit') { sunet.vruum(); if (m.vrea === 'P') gsap.delayedCall(0.8, () => { if (!alim && m.vrea === 'P') cere('masina-mergi'); }); }
    if (dinainte !== 'oprit' && M.stare === 'oprit' && M.lipsa) { sunet.nuPorneste(); if (!alim) cere('masina-benzina', true); }
    dinainte = M.stare;

    // Motorul din lupă merge exact cât spune pedala.
    u += peEcran(M.n) * s;
    mot.pune(u, M.stare === 'pornit' ? (M.taie ? 0 : Math.min(1, 0.25 + M.plin)) : M.n > 450 ? 0.5 : 0);
    if (foc) foc.intensity *= MOTOR.s ** 2;
    prins += ((M.stare === 'demaror' ? 1 : 0) - prins) * Math.min(1, s * 18);
    mot.demaror(prins, -u * 7 * (Math.PI / 180));
    palete += s * (M.n > 0 ? 2 + 26 * M.turbo : 0);
    mot.turbina(palete, Math.min(1, M.turbo * 1.6));
    fierbinte += (Math.min(1, M.gaze * 1.5) - fierbinte) * Math.min(1, s * (M.gaze * 1.5 > fierbinte ? 0.45 : 0.18));
    mot.incalzeste(fierbinte);

    // Mașina: roțile se rostogolesc cât merge drumul, iar caroseria se lasă pe spate la plecare și pe bot la frână.
    drum.pune(m.drum);
    for (const r of roti) r.rotation.z -= dx / r.userData.roata;
    const zvac = s ? (m.sens * m.v - vDinainte) / s / 9000 : 0;
    vDinainte = m.sens * m.v;
    tabla.rotation.z = leagan.pas(s, Math.max(-0.035, Math.min(0.035, zvac * 0.09))) + (M.stare === 'pornit' ? 0.0011 * Math.sin(timpul * 60) * (1 - m.v / LIMITA) : 0);

    // Luminile.
    noapte += ((farul ? 1 : 0) - noapte) * Math.min(1, s * 2.4);
    ochi.updateMatrixWorld();
    lum.far(farul ? 1 : 0, noapte, ochi);
    lum.stop(m.frana > 0.05 ? 1 : farul ? 0.3 : 0, ochi);
    lum.inapoi(m.treapta === 'R' ? 1 : 0, ochi);
    if (semnal) { clipa += s; const acum = clipa % 0.72 < 0.36; if (acum !== aprins) { aprins = acum; if (acum) sunet.clic(); else sunet.cioc(); } } else aprins = false;
    lum.semnal(aprins ? 1 : 0, ochi);
    if (m.treapta === 'R' && M.stare === 'pornit') { bip -= s; if (bip <= 0) { bip = 0.8; sunet.ton(980); } } else bip = 0;
    if (girofar > 0) { girofar -= s; clipeste(timpul); }
    lampa.intensity = 5 + 5 * noapte;
    luna.intensity = 13 * noapte;

    const intors = plo.pas(s, ploua, ploua);
    if (intors && intors !== sensLama) { sensLama = intors; sunet.pufait(); }
    drumulVacii(s, dx);
    bord.arata(M.n, pedala, apasat, M.stare === 'oprit' ? '#ff2a12' : '#ff8a1a', m.frana);
    bord.pulsLumina(M.stare === 'oprit' && !alim && m.benzina ? 0.9 + 0.8 * Math.sin(timpul * 5) : 0.8);
    sunete(nVechi);
    iesFumul(s, vx);
    L.cerul.cadru(timpul);
    camera(s);
    ochi.lookAt(tinta);
    semnele();
    L.deseneaza();
    const treapta = calitate.pas(dt);
    if (treapta) L.calitate(treapta);
  }
  let sensLama = 0;
  camera(0);
  ochi.lookAt(tinta);
  L.lumineaza(0, 0);
  ochi.updateMatrixWorld(true);
  asaza();
  addEventListener('resize', asaza);
  gsap.ticker.add(cadru);
  cere('masina-cere');
  return {
    // „?”: face ce e de făcut acum sau arată un buton neîncercat.
    pas() { const f = urmatorul(); if (f) apasa(f); },
    opreste() {
      gsap.ticker.remove(cadru);
      removeEventListener('resize', asaza);
      indiciu.opreste();
      gsap.killTweensOf([cap, V.g.position, ...(P ? [P.g.position] : [])]);
      joacaGaz?.kill(); joacaFrana?.kill();
      clipeste(0);
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare: 'joc', masina: d.fel, motor: m.M.stare, n: Math.round(m.M.n), treapta: m.treapta, vrea: m.vrea, v: Math.round(m.v), sens: m.sens, drum: m.drum, benzina: m.benzina, frana: m.frana, vaca: m.vaca, farul, ploua, semnal, alim, uzi: plo.uzi, cerut, urmatorul: urmatorul(), puncte: { ...puncte, schimba: SCHIMBA, ...Object.fromEntries(TREPTE.map((t) => [t, unde(t)])) } }),
    // Doar la probe: sare peste minute de mers.
    proba: (x) => { if ('benzina' in x) m.benzina = x.benzina; if ('vaca' in x) m.vaca = x.vaca; },
  };
}
