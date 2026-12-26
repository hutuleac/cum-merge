// „Mașina mea”: jocul. Mașina stă în cadru și drumul fuge; motorul ei, tăiat, merge odată cu ea, mic, în colțul din stânga; la atingere crește.
import * as T from '../../lib/three.min.js';
import { creeazaLumea } from './lume.js';
import { boxerul } from './boxer.js';
import { motorulMasinii } from './motoare-masini.js';
import { bordul, BORD, Z } from './motor-piese.js';
import { masina, clipeste, incarcaMasinile } from './masini.js';
import { M as MAT, rotunjit } from './unelte.js';
import { creeazaPraful } from './particule.js';
import { drumul, luminile, pompa, ploaia } from './masina-piese.js';
import { obstacolul, campul, curcubeul } from './masina-drum.js';
import { MASINI, TREPTE, PE_SECUNDA, OBSTACOLE, creeazaMasina, creeazaObstacolele, creeazaVremea, ocolire, vopseleleMasinii } from '../masina.js';
import { semn, maneta, PAS_TREAPTA } from '../desen-masina.js';
import { peEcran, LIMITA } from '../turatie.js';
import { creeazaCalitatea } from '../calitate.js';
import { apropie, arc } from '../dinamica.js';
import { gest } from '../atinge.js';
import { alese } from '../alegeri.js';
import { deAles, inchideAlegerea } from '../alegere.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

const calitate = creeazaCalitatea();
// Camera, în lungimi de mașină: unghiul, distanța, cât de sus, cât e împinsă mașina spre dreapta. `x`: ce parte a ei privește.
const CADRE = {
  tot: { a: 0.34, d: 2.6, h: 0.32, dx: 0.1, x: 0, jos: 0.12 },
  spate: { a: -0.62, d: 2.7, h: 0.42, dx: 0.1, x: 0, jos: 0.13 },
  parbriz: { a: 0.92, d: 1.75, h: 0.4, dx: 0.1, x: 0.12, jos: 0.1 },
  vaca: { a: 0.3, d: 3.9, h: 0.42, dx: 0, x: 0.4, jos: 0.2 },
  ocol: { a: -1.16, d: 3.4, h: 0.8, dx: 0.12, x: 0.85, jos: 0.05 },
};
// Motorul e prins de cameră. `mic` și `mare`: locul (în pixelii scenei), mărimea și mijlocul lui; `rot`: cum e întors, ca să se vadă pistoanele.
const Z_MOTOR = -4, PE_UNITATE = 347;
const MOTOARE = {
  sase: { rot: [0.3, 0.55, 0], mic: { x: 158, y: 112, s: 0.15, c: [0, 0.5] }, mare: { x: 306, y: 270, s: 0.3, c: [0, 0.5] } },
  camion: { rot: [0.34, 0.68, 0], mic: { x: 158, y: 116, s: 0.16, c: [0, 0.5] }, mare: { x: 306, y: 270, s: 0.31, c: [0, 0.5] } },
  v8: { rot: [0.3, 0.5, 0], mic: { x: 152, y: 112, s: 0.18, c: [0, 0.5] }, mare: { x: 306, y: 270, s: 0.34, c: [0, 0.5] } },
  boxer: { rot: [0.82, 1.18, 0], mic: { x: 152, y: 112, s: 0.172, c: [0, 0] }, mare: { x: 306, y: 266, s: 0.34, c: [0, 0] } },
};
const MARE_STA = 10; // secunde cât rămâne mare
const MANETA = { x: 1064, y: 176 }, SCHIMBA = { x: 88, y: 476 }, VOPSEA = { x: 88, y: 340 };
// Vopseaua fiecărei mașini. Tricolorul are desenul în textură (`remap`): vopsit, primește un material simplu.
const ALE_EI = { berlina: MAT.vopseaGalbena, bronco: MAT.vopseaTurcoaz, lat: MAT.vopseaPortocalie, balena: MAT.vopseaRosie }, eVopsea = (fel, m) => (fel === 'tricolor' ? m.name === 'remap' : !!ALE_EI[fel] && m === ALE_EI[fel]);
// Butoanele stau mici și discrete pe un rând, sus; claxonul, pe bord. Cresc și bat când e nevoie de ele.
const BUTOANE = [['semnal', 546, 140], ['sterge', 674, 140], ['buson', 802, 140], ['far', 930, 140], ['claxon', 1064, 676]];
const NUME = { buson: 'Pune benzină', sterge: 'Ștergătoarele', semnal: 'Semnalizarea', far: 'Farurile', claxon: 'Claxonul' };
const SE_VEDE = 48; // la câți metri în față apare un obstacol

export function porneste(svg, panza, { voce }) {
  const L = creeazaLumea(svg, panza, { departe: 190, umbre: 6, afara: true, podeaGoala: false }), { scena, ochi, tinta, masa } = L;
  L.calitate(calitate.acum);
  calitate.odihna();
  const drum = drumul(), fum = creeazaPraful(scena, 320, { fum: true });
  scena.add(drum.g);

  // ---- motorul și bordul, prinse de cameră ----
  const bord = bordul(true), sprijin = new T.Group(), lampa = new T.PointLight('#fff4e0', 5, 3, 1.4), motoare = {};
  let mot, felMotor, mare = 0, vreaMare = 0; // `vreaMare`: câte secunde mai rămâne mare
  function puneMotorul(fel) {
    if (mot) mot.g.visible = false;
    felMotor = fel;
    mot = motoare[fel] ??= (() => {
      const o = fel === 'boxer' ? boxerul() : motorulMasinii(fel);
      o.g.rotation.set(...MOTOARE[fel].rot);
      sprijin.add(o.g);
      return o;
    })();
    mot.g.visible = true;
  }
  masa.add(sprijin, bord.g, lampa);
  function asazaMotorul(s) {
    vreaMare = Math.max(0, vreaMare - s);
    mare += ((vreaMare ? 1 : 0) - mare) * Math.min(1, s * 6);
    if (mare < 0.002) mare = 0;
    const { mic, mare: M2 } = MOTOARE[felMotor], k = mare, am = (a, b) => a + (b - a) * k, marime = am(mic.s, M2.s), tremur = 0.0035 * (m.M.n / LIMITA);
    const x = (am(mic.x, M2.x) - 566.5) / PE_UNITATE, y = (372 - am(mic.y, M2.y)) / PE_UNITATE;
    sprijin.position.set(x + tremur * Math.sin(timpul * 67), y + tremur * Math.sin(timpul * 79), Z_MOTOR);
    sprijin.scale.setScalar(marime);
    mot.g.position.set(-am(mic.c[0], M2.c[0]), -am(mic.c[1], M2.c[1]), 0);
    mot.lumina.distance = 2.2 * marime; mot.lumina.intensity *= 0.7 * marime ** 2;
    lampa.position.set(x + 0.25, y + 0.35, Z_MOTOR + 0.9);
    el['b-motor'].setAttribute('transform', `translate(${am(mic.x, M2.x)} ${am(mic.y, M2.y)}) scale(${am(1, 1.8)} ${am(1, 1.7)})`);
  }
  const luna = new T.PointLight('#b9cdff', 0, 26, 1.1); // noaptea, mașina trebuie să se vadă și ea
  luna.position.set(1, 5, 8);
  scena.add(luna);

  // ---- butoanele ----
  const buton = (fel, x, y, nume) => `<g transform="translate(${x} ${y})"><g id="b-${fel}" class="piesa" role="button" aria-label="${nume}"><rect class="atins" x="-64" y="-64" width="128" height="128"/>${semn(fel)}</g></g>`;
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `<g id="comenzi">
<defs><radialGradient id="raza-culoare" gradientUnits="userSpaceOnUse" cx="${MOTOARE.sase.mare.x}" cy="${MOTOARE.sase.mare.y}" r="560"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></radialGradient></defs>
    <path id="raza" fill="url(#raza-culoare)" pointer-events="none"/>
    <rect id="b-roteste" class="atins" x="160" y="110" width="830" height="440"/>
    <path id="b-caroserie" class="piesa atins" role="button" aria-label="Mașina"/>
    <rect id="b-motor" class="piesa atins" x="-140" y="-100" width="280" height="200" role="button" aria-label="Motorul"/>
    <circle id="b-start" class="piesa atins" r="78" role="button" aria-label="Pornește sau oprește motorul"/>
    <rect id="b-frana" class="piesa atins" x="-80" y="-80" width="160" height="160" role="button" aria-label="Pedala de frână"/>
    <rect id="b-pedala" class="piesa atins" x="-70" y="-88" width="140" height="176" role="button" aria-label="Pedala de accelerație"/>
    ${BUTOANE.map(([f, x]) => `<g id="s-${f}">${buton(f, 0, 0, NUME[f])}${f === 'buson' ? '<circle id="nivel" r="46" fill="none" stroke-width="9" stroke-linecap="round" pathLength="100" transform="rotate(-90)" pointer-events="none"/>' : ''}</g>`).join('')}${buton('schimba', SCHIMBA.x, SCHIMBA.y, 'Altă mașină')}${buton('vopsea', VOPSEA.x, VOPSEA.y, 'Altă culoare')}
    <g transform="translate(${MANETA.x} ${MANETA.y})"><g id="b-maneta" class="piesa" role="button" aria-label="Schimbătorul de viteze"><rect class="atins" x="-66" y="-66" width="132" height="${3 * PAS_TREAPTA + 132}"/>${maneta(TREPTE)}</g></g></g>`);
  const $ = (s) => svg.querySelector(s);
  const el = Object.fromEntries(['raza', 'nivel', 'b-caroserie', 'b-motor', ...BUTOANE.map(([f]) => `s-${f}`)].map((k) => [k, $(`#${k}`)]));
  const cap = $('.maneta-cap');

  // ---- mașina aleasă ----
  let nr = Math.max(0, MASINI.findIndex((d) => d.fel === progres.tinut('masina')?.fel)), d, m, car, lum, plo, roti, tabla, L0, cutie, foi, seAlege = false;
  const leagan = arc(9, 0.32), cheia = () => `vopsea-${d.fel}`;
  // Materialele sunt comune cu „Curse”: mașina vopsită primește unul al ei.
  function vopseste(id) {
    const m = id?.startsWith('#') && Object.assign(MAT.vopseaRosie.clone(), { color: new T.Color(id) });
    foi.forEach(({ o, vechi }) => { o.material = m || vechi; });
  }
  // A doua atingere închide tava fără să schimbe nimic.
  function alegeVopsea() {
    if (seAlege) { if (inchideAlegerea()) gataAles(); return; }
    if (!foi.length) return;
    const eaE = d;
    atins('vopsea'); salta('vopsea'); indiciu.opreste();
    seAlege = true; vreaMare = 0;
    deAles(svg, { fel: 'masina', cheie: cheia(), variante: vopseleleMasinii(d), sus: true, tinta: L.peEcran(car), pus: (id) => { if (d === eaE) vopseste(id); } }, gataAles);
  }
  function gataAles() { seAlege = false; if (inchis) return; voce.taci(); indiciu.asteapta(); }
  function aduce(i) {
    const vechi = m;
    if (car) { scena.remove(car); plo.pleaca(); }
    nr = i; d = MASINI[i];
    m = creeazaMasina(d);
    if (vechi) { m.benzina = vechi.benzina; m.drum = vechi.drum; }
    car = masina(d.fel);
    puneMotorul(d.motorul);
    roti = []; tabla = null; foi = [];
    car.traverse((o) => { if (o.userData.roata) roti.push(o); if (o.name === 'caroserie') tabla = o; if (o.isMesh && eVopsea(d.fel, o.material)) foi.push({ o, vechi: o.material }); });
    vopseste(alese()[cheia()]);
    $('#b-vopsea').style.display = foi.length ? '' : 'none';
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
  let farul = false, noapte = 0, sterg = false, semnal = false, clipa = 0, aprins = false, bip = 0, cadrul = 'tot', pePrivire = 0, girofar = 0, alim = null, plinCat = 0, treaptaArat = -1;
  const incercat = new Set(), k = {}, puncte = {};
  for (const x of Object.keys(CADRE.tot)) k[x] = { x: CADRE.tot[x], v: 0 };
  const lung = { x: L0, v: 0 };

  // ---- drumul: ce apare pe el, câmpul și vremea ----
  const urmeaza = creeazaObstacolele(), facute = {}, camp = campul(scena), curcubeu = curcubeul(scena), vreme = creeazaVremea();
  let ob = null, pana = urmeaza(), dupaPloaie = 0, vremeDinainte = 'zi', fortat = null;
  const lungime = () => cutie.max.x - cutie.min.x;
  const sta = () => ob && m.vaca !== null && m.v === 0 && m.treapta === 'D' && m.vaca <= m.loc + 0.5; // mașina așteaptă din cauza lui
  function aparObstacol(date) {
    facute[date.fel] ??= obstacolul(date.fel);
    ob = { ...date, o: facute[date.fel], x: SE_VEDE, t: 0, cat: 0, fuge: false, liber: false, ocolit: false, ude: new Set() };
    scena.add(ob.o.g);
    ob.o.g.visible = true;
    ob.o.g.rotation.y = 0;
    if (ob.cum !== 'peste') { m.vaca = ob.x; m.loc = ob.loc; }
  }
  function scoateObstacolul() {
    if (!ob) return;
    ob.o.g.visible = false;
    ob = null; m.vaca = null; semnal = false;
    car.position.z = 0; car.rotation.set(0, 0, 0);
    pana = urmeaza();
  }
  const elibereaza = (id) => { m.vaca = null; ob.liber = true; if (cerut === id) { cerut = null; voce.taci(); } };
  const cerinta = () => (ob.cum === 'ocoleste' ? 'masina-ocol' : ob.fel === 'vaca' ? 'masina-vaca' : 'masina-animal');

  // ---- privitul din toate părțile ----
  const rot = { x: 0, v: 0 };
  let rotEu = false, rot0 = 0, qx = 0, acasa = false; // `acasa`: camera se întoarce singură la locul ei
  const intoarce = () => { acasa = true; };

  // ---- vocea și indiciile ----
  let cerut = null;
  const spusa = new Set();
  const cere = (id, mereu = false) => { if (inchis) return; cerut = id; if (mereu || !spusa.has(id)) { spusa.add(id); voce.spune(id); } indiciu.asteapta(); };
  // Ce ar fi bine de făcut acum; în rest, ceva neîncercat încă.
  function urmatorul() {
    if (alim || seAlege) return null;
    if (sta()) return { claxon: 'claxon', ocoleste: 'semnal' }[ob.cum] ?? null;
    if (m.benzina < 0.15) return 'buson';
    if (m.M.stare === 'oprit') return 'start';
    if (m.vrea === 'P' || (m.vrea === 'N' && incercat.has('pedala'))) return 'D';
    if (!incercat.has('pedala')) return 'pedala';
    if (vreme.fel === 'ploaie' && !sterg) return 'sterge';
    if (vreme.fel === 'noapte' && !farul) return 'far';
    return ['motor', 'roteste', 'frana', 'claxon', 'far', 'vopsea', 'schimba', 'R'].find((f) => !incercat.has(f) && (f !== 'vopsea' || foi.length)) ?? (m.vrea === 'R' ? 'D' : 'pedala');
  }
  const unde = (f) => (TREPTE.includes(f) ? { x: MANETA.x, y: MANETA.y + TREPTE.indexOf(f) * PAS_TREAPTA } : puncte[f]);
  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata() { const f = urmatorul(); if (f === 'roteste') arataMana({ x: 640, y: 440 }, { x: 860, y: 440 }); else if (f) arataMana(unde(f)); } });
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
    intoarce();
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
    if (ob?.cum === 'claxon' && !ob.fuge && ob.x < 30 && ob.x > 0) { ob.fuge = true; ob.t = 0; gsap.delayedCall(0.35, { vaca: sunet.vaca, oi: sunet.oaie, rate: sunet.mac }[ob.fel]); elibereaza(cerinta()); }
  }
  const comanda = {
    far() { farul = !farul; sunet.clic(); if (farul) gata('masina-noapte'); },
    sterge() { sterg = !sterg; sunet.clic(); if (sterg) { gata('masina-ploaie'); intoarce(); cadrul = 'parbriz'; pePrivire = 4; } },
    // Semnalizarea spune că ocolim: abia apoi pornește pe lângă.
    semnal() {
      if (ob?.cum === 'ocoleste' && !ob.ocolit && ob.x < 34) { semnal = true; clipa = 0; aprins = false; ob.ocolit = true; sunet.clic(); elibereaza('masina-ocol'); } else if (ob?.cum !== 'ocoleste' || !ob.ocolit) { semnal = !semnal; clipa = 0; aprins = false; }
    },
    claxon: claxoneaza,
    buson() { if (alim) return; if (m.benzina > 0.97) { sunet.clopot(); salta('buson'); return; } alim = 'opreste'; m.schimba('P'); sunet.clic(); indiciu.opreste(); if (cerut === 'masina-benzina') { cerut = null; voce.taci(); } },
  };
  const gata = (id) => { if (cerut === id) { cerut = null; voce.taci(); } };
  const salta = (f) => gsap.fromTo(`#b-${f}`, { scale: 0.86, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
  const apasa = (f) => { if (f in comanda) { atins(f); salta(f); comanda[f](); } else ({ start: apasaStart, frana: franaScurta, pedala: gazScurt, roteste: rotesteSingur, schimba: altaMasina, vopsea: alegeVopsea, motor: apasaMotorul }[f] ?? (() => schimba(f)))(); };

  function apasaMotorul() { atins('motor'); vreaMare = vreaMare ? 0 : MARE_STA; if (vreaMare) sunet.sus(); else sunet.jos(); }
  const rotesteSingur = () => { atins('roteste'); acasa = false; gsap.to(rot, { x: rot.x + 2 * Math.PI, duration: 3, ease: 'sine.inOut' }); };
  const rotire = {
    incepe(q) { gsap.killTweensOf(rot); rotEu = true; acasa = false; rot0 = rot.x; qx = q.x; rot.v = 0; },
    misca(q) { atins('roteste'); rot.x = rot0 - (q.x - qx) * 0.0085; },
    lasa() { rotEu = false; },
  };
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
  gest(svg, $('#b-caroserie'), { activ: mereu, ...rotire, atinge() { rotEu = false; apasa('claxon'); } });
  gest(svg, $('#b-roteste'), { activ: mereu, ...rotire, atinge() { rotEu = false; } });
  gest(svg, $('#b-motor'), { activ: mereu, atinge: apasaMotorul });
  const treaptaDe = (q) => TREPTE[Math.max(0, Math.min(3, Math.round((q.y - MANETA.y) / PAS_TREAPTA)))];
  gest(svg, $('#b-maneta'), { activ: mereu, incepe(q) { q0 = q; }, misca(q) { schimba(treaptaDe(q)); }, atinge() { schimba(treaptaDe(q0)); } });
  for (const [f] of BUTOANE) gest(svg, $(`#b-${f}`), { activ: mereu, atinge: () => apasa(f) });
  gest(svg, $('#b-vopsea'), { activ: mereu, atinge: alegeVopsea });
  gest(svg, $('#b-schimba'), { activ: mereu, atinge: () => altaMasina() });
  // Celelalte mașini vin pe rând, în liniște, ca jocul să pornească repede; dacă una nu vine (fără internet), rămâne cea de acum.
  const adu = (i) => incarcaMasinile([MASINI[i % MASINI.length].fel]);
  let vine = false, inchis = false;
  function altaMasina() {
    if (alim || vine) return;
    vine = true;
    adu(nr + 1).then(() => { if (!inchis) punAlta(); }).catch((e) => console.warn('Mașina nu se încarcă:', e)).finally(() => { vine = false; });
  }
  function punAlta() {
    if (alim) return;
    if (seAlege && inchideAlegerea()) gataAles();
    atins('schimba'); salta('schimba'); sunet.sus();
    const mers = m.M.stare === 'pornit';
    ridica(); lasaFrana();
    scoateObstacolul(); intoarce();
    aduce((nr + 1) % MASINI.length);
    adu(nr + 1).catch(() => {});
    if (mers) m.start();
    cadrul = 'tot'; pePrivire = 0; dinainte = 'oprit'; vDinainte = 0;
    gsap.fromTo(car.position, { y: 0.7 }, { y: 0, duration: 0.5, ease: 'bounce.out', onComplete: sunet.buf });
  }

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
    if (vreme.fel === 'ploaie') sunet.bucla('apa', 0.02);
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
    // Cât e ceva de rezolvat în față, camera se întoarce să se vadă.
    const inFata = ob && ob.cum !== 'peste' && m.vrea === 'D' && ob.x < 24 && (ob.fuge ? ob.t < 2.5 : ob.x > (ob.ocolit ? -ob.lung - lungime() - 8 : 0));
    if (inFata && !ob.vazut) { ob.vazut = true; intoarce(); vreaMare = 0; }
    const c = CADRE[pePrivire > 0 ? cadrul : inFata ? (ob.cum === 'ocoleste' ? 'ocol' : 'vaca') : cadrul];
    if (acasa && !rotEu) { const la = Math.round(rot.x / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(apropie(rot, la, 3, s) - la) < 0.002) { rot.x = rot.v = 0; acasa = false; } }
    for (const x of Object.keys(k)) apropie(k[x], c[x], 3, s);
    apropie(lung, L0, 4, s);
    const l = lung.x, dist = k.d.x * l, a = k.a.x + rot.x, dxx = k.dx.x + 0.2 * mare, zg = 0.004 * Math.max(0, m.M.n / LIMITA - 0.5) * l;
    tinta.set(k.x.x * l - Math.cos(a) * dxx * l, 0.62 + k.jos.x * l, Math.sin(a) * dxx * l + car.position.z * 0.6);
    ochi.position.set(tinta.x + dist * Math.sin(a) + zg * Math.sin(timpul * 71), tinta.y + k.h.x * l + zg * Math.sin(timpul * 83), tinta.z + dist * Math.cos(a));
  }

  const punct = (x, y, z) => L.peEcran(tabla.localToWorld(loc.set(x, y, z)));
  function asaza() {
    for (const n of ['start', 'frana', 'pedala']) { puncte[n] = L.peEcran(new T.Vector3(...(BORD[n]), Z).applyMatrix4(masa.matrixWorld)); $(`#b-${n}`).setAttribute('transform', `translate(${puncte[n].x} ${puncte[n].y})`); }
    for (const [f, x, y] of BUTOANE) puncte[f] = { x, y };
    puncte.schimba = SCHIMBA; puncte.vopsea = VOPSEA;
    puncte.motor = MOTOARE.sase.mic;
  }
  // Un buton e mic și șters cât nu e nevoie de el; altfel crește și bate până e apăsat. Pornit = galben. Raza motorului și zona claxonului urmează mașina.
  const marimi = {}, fete = {};
  function apareSemnul(f, vrea, rezolvat, pornit, e, x, y, s) {
    marimi[f] = Math.max(0, (marimi[f] ?? 0) + ((vrea ? 1 : 0) - (marimi[f] ?? 0)) * Math.min(1, s * 9));
    const k = marimi[f], ascuns = f === 'semnal' && mare > 0.3 && k < 0.05; // motorul mare ajunge până la el
    e.style.display = ascuns ? 'none' : '';
    e.setAttribute('opacity', pornit ? 1 : 0.8 + 0.2 * k);
    const cat = 0.72 + 0.32 * k + (rezolvat ? 0 : 0.07 * k * Math.sin(timpul * 6));
    e.setAttribute('transform', `translate(${x} ${y}) scale(${cat})`);
    e.querySelector('.atins').setAttribute('transform', `scale(${1 / cat})`); // zona de atins rămâne de 128
    if (fete[f] !== pornit) { fete[f] = pornit; e.querySelector('.fata').setAttribute('fill', pornit ? '#ffd54a' : '#fff'); }
  }
  function semnele(s) {
    const aproape = cadrul === 'parbriz' || Math.cos(rot.x) < 0.6 ? 0 : 1, claxon = ob?.cum === 'claxon' && !ob.fuge && ob.x < 30 && ob.x > 0;
    const vrea = { buson: m.benzina < 0.25 || !!alim, sterge: vreme.fel === 'ploaie', far: vreme.fel === 'noapte', semnal: ob?.cum === 'ocoleste' && ob.x < 34 && (!ob.ocolit || semnal), claxon };
    const rezolvat = { buson: !!alim, sterge: sterg, far: farul, semnal: !!ob?.ocolit, claxon: false }, pornit = { sterge: sterg, far: farul, semnal: aprins };
    for (const [f, x, y] of BUTOANE) apareSemnul(f, vrea[f], rezolvat[f], !!pornit[f], el[`s-${f}`], x, y, s);
    // Cât motorul e mare, o rază ușoară arată de unde vine.
    el.raza.style.display = mare > 0.05 && aproape ? '' : 'none';
    if (mare > 0.05 && aproape) {
      const mo = punct(d.motor[0], d.motor[1], cutie.max.z * 0.6), { x, y } = MOTOARE[felMotor].mare, u = Math.atan2(mo.y - y, mo.x - x), p = (k) => `${x + 190 * Math.cos(u + k)} ${y + 190 * Math.sin(u + k)}`;
      el.raza.setAttribute('d', `M${p(-0.75)}L${mo.x} ${mo.y}L${p(0.75)}Z`);
      el.raza.setAttribute('opacity', mare);
    }
    const colturi = [cutie.min.x, cutie.max.x].flatMap((x) => [cutie.min.z, cutie.max.z].flatMap((z) => [0.1, cutie.max.y].map((y) => ({ ...punct(x, y, z) }))));
    const xs = colturi.map((q) => q.x), ys0 = colturi.map((q) => q.y), x0 = Math.max(160, Math.min(...xs)), x1 = Math.max(x0 + 1, Math.min(985, Math.max(...xs))), y1 = Math.min(545, Math.max(...ys0) + 6), ys = Math.min(y1 - 1, Math.max(120, Math.min(...ys0)));
    el['b-caroserie'].setAttribute('d', `M${x0} ${ys}H${x1}V${y1}H${x0}Z`);
    const i = TREPTE.indexOf(m.treapta === m.vrea ? m.vrea : m.treapta);
    if (i !== treaptaArat) { treaptaArat = i; gsap.to(cap, { attr: { cy: i * PAS_TREAPTA }, duration: 0.2, ease: 'power2.out' }); svg.querySelectorAll('.treapta').forEach((t, j) => t.setAttribute('color', j === i ? '#23404a' : '#dfe6e8')); }
    el.nivel.setAttribute('stroke-dasharray', `${(m.benzina * 100).toFixed(1)} 200`);
    el.nivel.setAttribute('stroke', m.benzina > 0.2 ? '#35a853' : Math.sin(timpul * 7) > 0 ? '#e0331c' : '#ff9a7a');
  }

  // Obstacolul vine spre mașină cu drumul; fiecare fel se rezolvă altfel.
  function drumulCuObstacole(s, dx) {
    if (!ob) {
      if (fortat) { aparObstacol(fortat); fortat = null; } else if (m.treapta === 'D' && (pana.dupa -= Math.max(0, dx)) <= 0) aparObstacol(pana); else return;
    }
    ob.x -= dx;
    const L = lungime(), g = ob.o.g;
    let z = 0, sus = 0;
    if (ob.cum === 'claxon' && ob.fuge) {
      ob.t += s; z = -ob.t * 4.6; sus = 0.12 * Math.abs(Math.sin(ob.t * 9));
      g.rotation.y = ob.fel === 'rate' ? 0 : -Math.PI / 2;
      if (ob.t > 4.5) { scoateObstacolul(); return; }
    }
    if (ob.fel === 'semafor' && !ob.liber && ob.x < ob.loc + 5 && (ob.t += s) > 3) { elibereaza(null); sunet.clopot(); }
    if (ob.fel === 'urs' && ob.x < 17) { ob.cat = Math.min(1, ob.cat + s / 5); if (ob.cat > 0.93 && !ob.liber) elibereaza(null); }
    if (ob.cum === 'ocoleste') {
      const e = ob.ocolit ? 1 : 0;
      car.position.z = e * ocolire(ob.x, ob.lung, L);
      car.rotation.y = e * Math.atan((ocolire(ob.x + 0.05, ob.lung, L) - ocolire(ob.x - 0.05, ob.lung, L)) / 0.1);
      if (ob.ocolit && semnal && ob.x + ob.lung + L < -11) { semnal = false; }
    }
    if (ob.cum === 'peste') trecePeste(L);
    g.position.set(cutie.max.x + ob.x, sus, z);
    ob.o.pas(timpul, ob.fuge, ob.liber, ob.cat);
    if (sta() && ob.cum !== 'asteapta' && cerut !== cerinta()) cere(cerinta(), true);
    if (ob.x < -34 - L || ob.x > 75) scoateObstacolul();
  }
  // Fiecare punte simte pragul sau intră în baltă la rândul ei.
  function trecePeste() {
    const osii = [Math.max(...roti.map((q) => q.position.x)), Math.min(...roti.map((q) => q.position.x))], la = (x) => x - cutie.max.x - ob.x;
    if (ob.fel === 'prag') {
      const [f, sp] = osii.map((x) => 0.11 * Math.exp(-(((la(x) - 0.35) / 0.4) ** 2)));
      car.position.y = (f + sp) / 2; car.rotation.z = Math.atan((f - sp) / (osii[0] - osii[1]));
    }
    osii.forEach((x, i) => {
      const u = la(x), inauntru = u > 0 && u < ob.lung;
      if (inauntru && !ob.ude.has(i)) { ob.ude.add(i); if (ob.fel === 'prag') sunet.buf(); else sunet.pleosc(); }
      if (!inauntru || ob.fel !== 'balta' || m.v < 250) return;
      const tare = Math.min(1, m.v / 4000);
      for (const zr of [1, -1]) fum.pune(loc.set(x, 0.1, zr * cutie.max.z), { cat: 2, raza: 0.16, marime: 0.32 + 0.35 * tare, culoare: '#cfe6f2', tare: 0.75, sus: 1 + 2.4 * tare, iute: 0.7, durata: 0.55, spre: spre.set(-1, 0, zr * (0.8 + 2 * tare)) });
    });
  }
  function treceVremea(s) {
    vreme.pas(s, { merge: m.M.stare === 'pornit' && !alim, sterg, far: farul });
    const acum = vreme.fel;
    if (acum !== vremeDinainte) {
      L.cerul.vreme(acum, 1.6);
      if (acum === 'zi') { if (vremeDinainte === 'ploaie') dupaPloaie = 14; gata(`masina-${vremeDinainte}`); farul = sterg = false; } else if (acum === 'ploaie' ? !sterg : !farul) cere(acum === 'ploaie' ? 'masina-ploaie' : 'masina-noapte', true);
      vremeDinainte = acum;
    }
    dupaPloaie = Math.max(0, dupaPloaie - s);
    curcubeu.arata(acum === 'zi' ? Math.min(1, dupaPloaie / 3, (14 - dupaPloaie) / 2) : 0);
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

    // Motorul merge exact cât spune pedala.
    u += peEcran(M.n) * s;
    mot.pune(u, M.stare === 'pornit' ? (M.taie ? 0 : Math.min(1, 0.25 + M.plin)) : M.n > 450 ? 0.5 : 0);
    asazaMotorul(s);
    prins += ((M.stare === 'demaror' ? 1 : 0) - prins) * Math.min(1, s * 18);
    mot.demaror(prins, -u * 7 * (Math.PI / 180));
    palete += s * (M.n > 0 ? 2 + 26 * M.turbo : 0);
    mot.turbina(palete, Math.min(1, M.turbo * 1.6));
    fierbinte += (Math.min(1, M.gaze * 1.5) - fierbinte) * Math.min(1, s * (M.gaze * 1.5 > fierbinte ? 0.45 : 0.18));
    mot.incalzeste(fierbinte);

    // Mașina: roțile se rostogolesc cât merge drumul, iar caroseria se lasă pe spate la plecare și pe bot la frână.
    drum.pune(m.drum, ochi.position.z);
    camp.pas(timpul, dx, ochi.position.z > -5);
    for (const r of roti) r.rotation.z -= dx / r.userData.roata;
    const zvac = s ? (m.sens * m.v - vDinainte) / s / 9000 : 0;
    vDinainte = m.sens * m.v;
    tabla.rotation.z = leagan.pas(s, Math.max(-0.035, Math.min(0.035, zvac * 0.09))) + (M.stare === 'pornit' ? 0.0011 * Math.sin(timpul * 60) * (1 - m.v / LIMITA) : 0);

    // Luminile.
    noapte += ((vreme.fel === 'noapte' ? 1 : 0) - noapte) * Math.min(1, s * 2.4);
    ochi.updateMatrixWorld();
    lum.far(farul ? 1 : 0, noapte, ochi);
    lum.stop(m.frana > 0.05 ? 1 : farul ? 0.3 : 0, ochi);
    lum.inapoi(m.treapta === 'R' ? 1 : 0, ochi);
    if (semnal && !ob?.ocolit && clipa > 5) semnal = false; // fără motiv, se stinge singură
    if (semnal) { clipa += s; const acum = clipa % 0.72 < 0.36; if (acum !== aprins) { aprins = acum; if (acum) sunet.clic(); else sunet.cioc(); } } else aprins = false;
    lum.semnal(aprins ? 1 : 0, ochi, ob && ob.x + ob.lung + lungime() < 3);
    if (m.treapta === 'R' && M.stare === 'pornit') { bip -= s; if (bip <= 0) { bip = 0.8; sunet.ton(980); } } else bip = 0;
    if (girofar > 0) { girofar -= s; clipeste(timpul); }
    lampa.intensity = 5 + 5 * noapte;
    luna.intensity = 13 * noapte;

    const intors = plo.pas(s, vreme.fel === 'ploaie', sterg);
    if (intors && intors !== sensLama) { sensLama = intors; sunet.pufait(); }
    treceVremea(s);
    drumulCuObstacole(s, dx);
    bord.arata(M.n, pedala, apasat, M.stare === 'oprit' ? '#ff2a12' : '#ff8a1a', m.frana);
    bord.pulsLumina(M.stare === 'oprit' && !alim && m.benzina ? 0.9 + 0.8 * Math.sin(timpul * 5) : 0.8);
    sunete(nVechi);
    iesFumul(s, vx);
    L.cerul.cadru(timpul);
    camera(s);
    ochi.lookAt(tinta);
    semnele(s);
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
  adu(nr + 1).catch(() => {});
  return {
    // „?”: face ce e de făcut acum sau arată un buton neîncercat.
    pas() { const f = urmatorul(); if (f) apasa(f); },
    opreste() {
      inchis = true;
      gsap.ticker.remove(cadru);
      removeEventListener('resize', asaza);
      indiciu.opreste();
      gsap.killTweensOf([cap, rot, car.position, ...(P ? [P.g.position] : [])]);
      joacaGaz?.kill(); joacaFrana?.kill();
      clipeste(0);
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare: 'joc', masina: d.fel, motor: m.M.stare, n: Math.round(m.M.n), treapta: m.treapta, vrea: m.vrea, v: Math.round(m.v), sens: m.sens, drum: m.drum, benzina: m.benzina, frana: m.frana, vaca: m.vaca, farul, sterg, semnal, alim, vreme: vreme.fel, rot: rot.x, z: car.position.z, ob: ob && { fel: ob.fel, x: ob.x, liber: ob.liber, ocolit: ob.ocolit, fuge: ob.fuge }, semne: Object.keys(marimi).filter((f) => marimi[f] > 0.5), uzi: plo.uzi, cerut, mare, motorul: felMotor, urmatorul: urmatorul(), puncte: { ...puncte, schimba: SCHIMBA, ...Object.fromEntries(TREPTE.map((t) => [t, unde(t)])) } }),
    // Doar la probe: sare peste minute de mers.
    proba: (x) => { if ('benzina' in x) m.benzina = x.benzina; if (x.ob) { scoateObstacolul(); fortat = OBSTACOLE.find((o) => o.fel === x.ob); } if (x.vreme) Object.assign(vreme, { fel: x.vreme, t: 0, bine: 0 }); },
  };
}
