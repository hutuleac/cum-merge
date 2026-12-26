// Cursele: alegi (mașina, roata, locul de plecare sau drumul), dai startul la semafor, vezi cine ajunge prima și de ce.
import { creeazaLumea } from './lume.js';
import { pista, creeazaFum, fanion, ninsoare, steaguriMari, remorca, F, BENZI } from './pista.js';
import { masina, incarcaMasinile, eIncarcata, clipeste } from './masini.js';
import { creeazaGarajul } from './garaj.js';
import { creeazaPanou, MAI } from './panou.js';
import { grup, inel, cilindru } from './unelte.js';
import { creeazaFocul } from './foc.js';
import { creeazaTurneul, cupa } from './turneu.js';
import { masina as masinaDesenata } from '../cerinte-bucati.js';
import { vehicul as cuGirofar } from '../desen-semafor.js';
import { coada, pilotul, dinGaraj, RUNDE, drumuriPentru, castigatorul, simuleaza, turatie, pilotiPentru, avansPotrivit, steaguri, steaguriDoua, cuAvans, cuTractare, inaltime } from '../curse.js';
import { amesteca } from '../logica.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { arc } from '../dinamica.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const CULORI = { sport: '#1f5fae', berlina: '#f5b800', otel: '#aeb6ba', gt3: '#3aa32a', vision: '#f1f1ec', g80: '#7a45c4', bronco: '#2f9fb5', jeep: '#6f8f45', monstru: '#c9302a', politie: '#1b2a4a', pompieri: '#ff7a00', tricolor: '#f4f4ef', lat: '#f26a00', balena: '#c4140c', chiron: '#0f4a96', p1: '#ffc400', cursier: '#ffa95c', testarossa: '#c4140c', ccx: '#0f4a96', countach: '#f1f1ec' }, FRANA = 9;
const BARA = { x: 356, y: 52, lat: 400 };
const FULG = '<path d="M0 -20V20M-17 -10L17 10M-17 10L17 -10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
// Roata văzută din față, cu desenul ei: neted, cu șanțuri drepte sau cu crestături și fulg.
const PROFILE = {
  neted: '<path d="M-34 -52V52" stroke="#4a5257" stroke-width="7" stroke-linecap="round"/>',
  vara: [-24, 0, 24].map((x) => `<path d="M${x} -66V66" stroke="#6b757b" stroke-width="8"/>`).join(''),
  iarna: `${[-54, -34, -14, 6, 26, 46].map((y) => `<path d="M-46 ${y + 8}L-24 ${y - 4}L0 ${y + 8}L24 ${y - 4}L46 ${y + 8}" fill="none" stroke="#8b979d" stroke-width="7"/>`).join('')}<g transform="translate(44 -52)"><circle r="29" fill="#2f7fc1" stroke="#fff" stroke-width="4"/><g transform="scale(.8)">${FULG}</g></g>`,
};
const DRUM = '<path d="M-52 70L-14 -62H14L52 70Z" fill="#4d5459"/><path d="M0 62V38M0 16V-4M0 -22V-38" stroke="#fff" stroke-width="7"/>';
const CASA_ARDE = '<g transform="translate(0 -30)"><path d="M-30 -4H30V34H-30Z" fill="#ffe7a8"/><path d="M-40 -2L0 -34L40 -2Z" fill="#e2402f"/><path d="M-16 -16Q-28 -44 -6 -50Q-8 -34 4 -40Q4 -58 14 -64Q34 -42 18 -16Z" fill="#ff6a13"/><path d="M-6 -16Q-14 -32 2 -38Q4 -28 10 -32Q18 -22 8 -16Z" fill="#ffc42e"/></g>';
const VEDERI = {
  drept: `<rect x="-104" y="-74" width="208" height="148" rx="22" fill="#7fb35c"/>${DRUM}<circle cx="70" cy="-42" r="19" fill="#ffc42e"/>`,
  noroi: `<rect x="-104" y="-74" width="208" height="148" rx="22" fill="#7fb35c"/>${DRUM}<path d="M-46 52Q-58 26 -34 14Q-32 -14 -16 -24Q6 -36 18 -20Q40 -6 38 16Q58 34 44 54Q0 70 -46 52Z" fill="#5b3d28"/><ellipse cx="-10" cy="34" rx="20" ry="8" fill="#38251a"/><ellipse cx="14" cy="4" rx="12" ry="5" fill="#38251a"/>${[[-70, 8, 9], [66, -8, 8], [-60, -22, 6], [74, 34, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5b3d28"/>`).join('')}`,
  foc: `<rect x="-104" y="-74" width="208" height="148" rx="22" fill="#7fb35c"/><path d="M-52 70L-14 -10H14L52 70Z" fill="#4d5459"/><path d="M0 62V42M0 22V8" stroke="#fff" stroke-width="7"/>${CASA_ARDE}`,
  deal: `<rect x="-104" y="-74" width="208" height="148" rx="22" fill="#bfe3f2"/><path d="M-104 52Q-40 50 0 4T72 -40H104V52Q104 74 82 74H-82Q-104 74 -104 52Z" fill="#7fb35c"/><path d="M-104 50Q-40 48 0 2T72 -42H104" fill="none" stroke="#6b4a33" stroke-width="16"/>`,
};

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 700, umbre: 34, cer: '#bfe3f2', podeaGoala: false }), { T, scena, ochi, tinta } = L;
  // Unele runde au mai multe curse, una după alta; copilul alege din nou la fiecare.
  const R = RUNDE[runda], cursele = R.etape ?? [R], fum = creeazaFum(scena, R.remorca === 'toate' ? 12 : R.apoi ? 24 : 36), semn = fanion();
  let r = cursele[0], etapa = 0, trofeu = null, teren = null, alese = [], blocate = [], tractorul = null, opritLa = null, iesit = false, fulgi = null, masini = [], locuri = [];
  let stare = 'asteapta', a_mea = null, alegere, castiga = null, t = 0, ritm = 1, turat = 0, sosite = [], prag = 0;
  const vrea = { ochi: new T.Vector3(), tinta: new T.Vector3() }, fata = { x: 0, y: 0 };
  const h = (x) => inaltime(r.relief, x);
  const focul = creeazaFocul(scena);
  let drumuri = [], stins = null;
  const ultima = () => etapa === cursele.length - 1;
  // Cântecul întreg vine doar la sfârșitul rundei, nu după fiecare cursă din ea.
  const reusita = () => (ultima() ? rundaGata(svg) : raspunsBun());
  // Cadrul de la final, la drumul cu foc: linia de sosire și casa.
  const laCasa = () => ({ ochi: [r.lungime + 24.5, 12, 38], tinta: [r.lungime + 26.5, 3.2, 0] });

  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', '<g id="bara-cursa" pointer-events="none"></g><g id="roti-de-ales"></g><g id="garaj"></g><g id="drumuri"></g><g id="turneu" pointer-events="none"></g>');
  const turneu = R.cupa && creeazaTurneul(svg.querySelector('#turneu'), cursele, { culori: CULORI, vederi: VEDERI });
  const panou = creeazaPanou(svg, { start, incheie }), bulina = (o) => svg.querySelector(`[data-masina="${o.d.id}"]`);
  const sare = (o, cat = 0.35) => { const y = h(o.position.x); return gsap.timeline().to(o.position, { y: y + cat, duration: 0.16, ease: 'power2.out' }).to(o.position, { y, duration: 0.4, ease: 'bounce.out' }); };
  // cine are girofar sună din sirenă, o clipă
  let suna = null;
  const sirena = () => suna = gsap.to({}, { duration: 1.6, onUpdate() { sunet.bucla('sirena', (this.progress() * 1.6) % 0.8 < 0.4 ? 0.65 : 1); } });
  const claxonul = (d) => (d.id === 'politie' || d.id === 'pompieri' ? sirena() : d.electric ? sunet.lumina() : d.id === 'monstru' ? sunet.claxonMare() : sunet.claxon()), claxoneaza = (o) => claxonul(o.d);
  function cere(nou, id) { stare = nou; voce.spune(id); indiciu.asteapta(); }
  const arunca = (o) => { o.traverse((q) => q.geometry?.dispose()); o.removeFromParent(); };

  // ---- drumul și mașinile rundei ----
  function goleste() {
    if (teren) arunca(teren);
    teren = null;
    semn.removeFromParent();
    tractorul?.removeFromParent();
    tractorul = null;
    if (trofeu) arunca(trofeu);
    trofeu = null;
    focul.sterge();
    masini.forEach((o) => { if (o.tras) arunca(o.tras); o.inele.forEach(arunca); o.removeFromParent(); });
    masini = [];
  }
  // O mașină pe drum: caroseria pe arc, roțile cu raza și locul lor.
  function peRoti(d, z) {
    const g = masina(d.id), tot = grup(g), roti = [];
    tot.position.z = z;
    tot.updateMatrixWorld(true);
    g.traverse((o) => { if (o.userData.roata) { const p = o.getWorldPosition(new T.Vector3()); roti.push({ o, raza: o.userData.roata, fata: p.x > 0, x: p.x, y: p.y, z: p.z - z }); } });
    const cutia = new T.Box3().setFromObject(g);
    return Object.assign(tot, { d, g, caroserie: g.getObjectByName('caroserie'), arc: arc(9, 0.4), coada: arc(12, 0.8), roti, tras: null, banda: z, sus: cutia.max.y, bot: cutia.max.x, spate: cutia.min.x, x0: 2.2 - cutia.max.x, x: 0, v: 0, afund: 0, inele: [] });
  }
  function construieste(noua) {
    r = noua;
    goleste();
    teren = pista(r);
    scena.add(teren);
    scena.background.set(r.iarna ? '#c3d3de' : '#bfe3f2');
    fum.culoare(r.iarna ? '#ffffff' : (r.relief && !r.asfalt) || r.noroi ? '#6a4a32' : '#f4f3ef');
    if (r.iarna) fulgi ??= ninsoare(scena);
    fulgi?.vizibil(!!r.iarna);
    const piloti = r.masini.map(garaj ? dinGaraj : pilotul), benzi = piloti.length === 2 ? [BENZI[0], BENZI[2]] : r.alege === 'steag' ? [BENZI[1], BENZI[2], BENZI[0]] : BENZI;
    // La avans, cea care pleacă din față stă pe banda dinspre noi, ca să se vadă; cea mai mare, pe cea din spate.
    masini = (r.alege === 'steag' ? piloti : amesteca(piloti)).map((d, i) => {
      const tot = peRoti(d, benzi[i]);
      if (r.remorca === d.id || r.remorca === 'toate') {
        const tras = tot.tras = remorca();
        tras.position.x = tot.spate + 0.1;
        tot.add(tras);
        tras.roti.forEach((o) => tot.roti.push({ o, raza: 0.42, fata: true, trasa: true }));
      }
      scena.add(tot);
      return tot; // botul fiecăreia pornește de la aceeași linie (`x0`)
    });
    if (!garaj && cuTractare(r) && eIncarcata('tractare')) tractorul = peRoti({ id: 'tractare', trag: ['spate'] }, 0);
    svg.querySelector('#bara-cursa').innerHTML = `<rect x="${BARA.x - 34}" y="${BARA.y - 26}" width="${BARA.lat + 84}" height="52" rx="26" fill="#fff"/><path d="M${BARA.x} ${BARA.y}H${BARA.x + BARA.lat}" stroke="#dde6e6" stroke-width="12" stroke-linecap="round"/>
      ${Array.from({ length: 8 }, (_, i) => `<rect x="${BARA.x + BARA.lat + 12 + (i % 2) * 9}" y="${BARA.y - 18 + Math.floor(i / 2) * 9}" width="9" height="9" fill="${(i + Math.floor(i / 2)) % 2 ? '#23404a' : '#dde6e6'}"/>`).join('')}
      ${masini.map((o) => `<circle data-masina="${o.d.id}" cx="${BARA.x}" cy="${BARA.y}" r="15" fill="${CULORI[o.d.id]}" stroke="#fff" stroke-width="4"/>`).join('')}`;
    gsap.set('#bara-cursa', { autoAlpha: 0 });
  }
  // Pune mașina pe drum, cu botul la `x` metri de start, înclinată după deal.
  function pePista(o, x) {
    const p = o.x0 + x, a = h(p + 1.3), b = h(p - 1.3);
    o.x = x;
    o.position.x = p;
    o.position.y = (a + b) / 2 - o.afund;
    const deal = Math.atan((a - b) / 2.6);
    if (o.tras && r.relief) {
      // Remorca are panta ei: cuiul stă pe mașină, iar roțile ei pe drum, la 4,15 m în urmă.
      const x = p + o.spate * Math.cos(deal), y = o.position.y + o.spate * Math.sin(deal);
      o.tras.rotation.z = Math.atan((y - h(x - 4.15)) / 4.15) - deal;
    }
    return deal;
  }
  // Întâi se vede casa care arde, apoi camera se întoarce la start.
  function arataFocul() {
    focul.arde(r.lungime + 36);
    const start = [ochi.position.clone(), tinta.clone()], c = laCasa();
    ochi.position.set(...c.ochi);
    tinta.set(...c.tinta);
    L.lumineaza(r.lungime + 28);
    [ochi.position, tinta].forEach((p, i) => gsap.to(p, { x: start[i].x, y: start[i].y, z: start[i].z, delay: 2.2, duration: 1.2, ease: 'power2.inOut' }));
    gsap.delayedCall(3.5, () => { L.lumineaza(0); panou.apare('#semafor'); cere('semafor', 'curse-foc'); });
  }
  // Ce are drumul deosebit (noroiul, dealul, sosirea aproape sau departe) se vede înainte de alegere; apoi camera vine la start.
  function arataDrumul(dupa) {
    const start = [ochi.position.clone(), tinta.clone()], stau = r.noroi || r.relief ? 1.3 : 0.9, vin = r.noroi ? 1.3 : 0.9 + r.lungime / 100;
    if (r.noroi) { ochi.position.set(r.noroi.pana + 4, 9, 17); tinta.set(33, 0, -1); } else if (r.relief) { ochi.position.set(-20, 11, 12); tinta.set(16, 4, -2); } else { ochi.position.set(r.lungime + 15, 6.5, 13); tinta.set(r.lungime - 4, 2.2, 0); }
    L.lumineaza(tinta.x);
    // De după deal, camera ar trece prin remorci.
    if (r.relief) { gsap.delayedCall(stau, () => panou.clipeste(() => { ochi.position.copy(start[0]); tinta.copy(start[1]); L.lumineaza(0); })); gsap.delayedCall(stau + 1, dupa); return; }
    [ochi.position, tinta].forEach((p, i) => gsap.to(p, { x: start[i].x, y: start[i].y, z: start[i].z, delay: stau, duration: vin, ease: 'power1.inOut', onUpdate: () => L.lumineaza(tinta.x) }));
    gsap.delayedCall(stau + vin + 0.1, dupa);
  }
  function inelLa(o, w, m, raza = 1.12) {
    const e = inel(w.raza * raza, 0.07, m, [w.x, w.y, w.z + Math.sign(w.z) * 0.16]);
    e.castShadow = false;
    o.add(e);
    o.inele.push(e);
    return e;
  }

  // ---- 1. ce alege copilul ----
  function laStart() {
    t = turat = 0; ritm = 1; sosite = []; stare = 'asteapta'; alegere = undefined; castiga = null; a_mea = null; blocate = []; opritLa = null;
    tractorul?.removeFromParent();
    trofeu?.removeFromParent();
    gsap.killTweensOf([ochi.position, tinta]);
    stins?.kill();
    fum.sterge(); panou.stinge();
    locuri.forEach(arunca);
    locuri = [];
    semn.removeFromParent();
    svg.querySelector('#roti-de-ales').innerHTML = '';
    masini.forEach((o) => {
      o.inele.forEach((e) => { gsap.killTweensOf(e.scale); arunca(e); });
      gsap.killTweensOf([o.position, o.rotation]);
      Object.assign(o, { x: 0, v: 0, afund: 0, inele: [] });
      o.rotation.set(0, 0, 0);
      o.caroserie.rotation.set(0, 0, 0);
      o.arc.x = o.arc.v = o.coada.x = o.coada.v = 0;
      o.position.z = o.banda;
      o.rotation.z = pePista(o, 0);
      if (o.tras) o.tras.visible = true;
      gsap.set(bulina(o), { attr: { cx: BARA.x, stroke: '#fff' } });
    });
    fata.x = Math.max(...masini.map((o) => o.x0));
    fata.y = 0;
    panou.asaza(!!r.relief && !r.remorca);
    if (r.relief && !r.remorca) camera(9);
    else if (r.remorca) { ochi.position.set(14, 6.4, 9.5); tinta.set(-1.6, 0.1, 0.4); } else { ochi.position.set(14, 4, 4.4); tinta.set(0, -0.3, 0.1); }
    L.lumineaza(0);
    if (r.a_mea || r.pleaca) insemneaza(masini.find((o) => o.d.id === cuAvans(r)[0]));
    if (r.alege === 'roata') arataRoti();
    if (r.alege === 'steag') arataSteaguri();
    if (r.pleaca) cineERandul();
    // Mașinile și drumul sunt alese deja: rămâne semaforul. Fanionul e pe prima aleasă.
    if (r.alege === 'drum') { insemneaza(masini.find((o) => o.d.id === alese[0])); if (r.foc) arataFocul(); else gsap.delayedCall(0.6, () => { panou.apare('#semafor'); cere('semafor', 'curse-semafor'); }); return; }
    const gataDeAles = () => cere(r.alege, r.cere), drumul = () => (r.noroi || (r.relief && r.remorca) || R.id === 'scurt-lung' ? arataDrumul(gataDeAles) : gataDeAles());
    if (turneu) turneu.arata(etapa).then(drumul); else drumul();
  }
  function insemneaza(o) {
    if (a_mea) gsap.set(bulina(a_mea), { attr: { stroke: '#fff' } });
    a_mea = o;
    o.add(semn);
    semn.position.set(-0.35, o.sus - 0.05, 0);
    gsap.fromTo(semn.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(2)' });
    gsap.set(bulina(o), { attr: { stroke: '#ffb020' } });
  }
  // Prima alegere aduce semaforul; până la start se poate răzgândi.
  function amAles(prima, pauza = 0.9) {
    if (!prima) { indiciu.atins(); return; }
    stare = 'asteapta';
    indiciu.opreste();
    gsap.delayedCall(pauza, () => { panou.apare('#semafor'); cere('semafor', 'curse-semafor'); });
  }
  function alegeMasina(o) {
    if (o !== a_mea) { const prima = !a_mea; insemneaza(o); sunet.prinde(); sare(o); claxoneaza(o); if (r.apoi) apoiRotile(); else amAles(prima); return; }
    sare(o, 0.2);
    claxoneaza(o);
  }

  // Mașina e aleasă; acum roțile, aceleași la toate.
  function apoiRotile() {
    stare = 'asteapta';
    indiciu.opreste();
    gsap.delayedCall(0.9, () => { arataRoti(); cere('roata', 'curse-ce-roti'); });
  }

  // Roțile de pus pe mașina albastră: se trag sau se ating.
  let roti = [];
  function arataRoti() {
    const loc = svg.querySelector('#roti-de-ales');
    loc.innerHTML = amesteca(Object.keys(PROFILE)).map((fel) => `<g class="piesa" data-roata="${fel}" role="button" aria-label="Roata ${fel}"><circle r="84" fill="#fff"/>${roata(fel)}</g>`).join('');
    roti = [...loc.children].map((el, i) => ({ el, fel: el.dataset.roata, acasa: { x: 346 + i * 220, y: r.relief ? 262 : 634 } }));
    apar(roti);
    piese(svg, roti, {
      activ: () => stare === 'roata', ridica: sunet.ia,
      laTinta: (l) => { const p = L.peEcran(a_mea); return Math.hypot(l.x - p.x, l.y - p.y) < 210; },
      pus: alegeRoata,
    });
  }
  const roata = (fel) => `<rect x="-50" y="-68" width="100" height="136" rx="22" fill="#1f2427"/>${PROFILE[fel]}`;
  const cuRotiAlese = () => (r.apoi ? masini : [a_mea]);
  function puneRoti(fel) {
    const m = new T.MeshBasicMaterial({ color: { iarna: '#49b4ff', vara: '#f4bd2e', neted: '#e2402f' }[fel] });
    cuRotiAlese().forEach((o) => o.roti.forEach((w) => inelLa(o, w, m, 0.8)));
  }
  function alegeRoata(p) {
    alegere = p.fel;
    stare = 'asteapta';
    indiciu.opreste();
    const la = L.peEcran(a_mea);
    roti.filter((q) => q !== p).forEach((q) => gsap.to(q.el, { autoAlpha: 0, scale: 0.6, duration: 0.25 }));
    gsap.to(p.el, { x: la.x, y: la.y - 30, scale: 0.3, duration: 0.45, ease: 'power2.in', onComplete: () => { gsap.set(p.el, { autoAlpha: 0 }); sunet.pistol(); puneRoti(p.fel); cuRotiAlese().forEach((o) => sare(o)); } });
    amAles(true, 1.4);
  }

  // Locurile de plecare pentru cea înceată.
  function arataSteaguri() {
    const k = Math.floor(Math.random() * 3);
    locuri = steaguriMari(r.pleaca ? steaguriDoua(...r.pleaca.map((id) => avansPotrivit(r, id)), k) : steaguri(avansPotrivit(r), k), 1);
    locuri.forEach((o, i) => { o.position.x += 2.2; scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: 0.3 + i * 0.15, ease: 'back.out(1.6)' }); });
    ochi.position.set(29, 27, 80);
    tinta.set(29, 0.5, 0);
    L.lumineaza(29);
  }
  // De departe mașinile sunt mici: la două avansuri, cea care e la rând se vede și mare, jos.
  function cineERandul() {
    const id = a_mea.d.id;
    svg.querySelector('#roti-de-ales').innerHTML = `<g transform="translate(566 610)" pointer-events="none"><g class="la-rand"><rect x="-120" y="-66" width="240" height="132" rx="40" fill="#fff"/>${id === 'pompieri' ? `<g transform="scale(.95)">${cuGirofar(id, 0)}</g>` : `<g transform="scale(1.9)">${masinaDesenata(CULORI[id])}</g>`}</g></g>`;
    gsap.fromTo('.la-rand', { scale: 0.5, svgOrigin: '0 0' }, { scale: 1, duration: 0.4, ease: 'back.out(1.8)' });
  }
  let miscare = null;
  function alegeLoc(o) {
    const id = a_mea.d.id, ales = r.pleaca ? alegere?.[id] : alegere, prima = ales === undefined;
    if (ales === o.metri) { sare(a_mea); return; }
    alegere = r.pleaca ? { ...alegere, [id]: o.metri } : o.metri;
    sunet.prinde();
    sunet.vruum();
    const de = { x: a_mea.x }, inainte = { x: a_mea.x };
    miscare?.kill();
    miscare = gsap.to(de, { x: o.metri, duration: 0.9, ease: 'power2.inOut', onUpdate() { rotile(a_mea, de.x - inainte.x); inainte.x = de.x; pePista(a_mea, de.x); } });
    if (r.pleaca && prima) svg.querySelector('#roti-de-ales').innerHTML = '';
    const urmatoarea = prima && r.pleaca?.find((q) => alegere[q] === undefined);
    if (!urmatoarea) { amAles(prima, 1.2); return; }
    stare = 'asteapta';
    indiciu.opreste();
    gsap.delayedCall(1.2, () => { const o = masini.find((q) => q.d.id === urmatoarea); insemneaza(o); cineERandul(); sare(o); claxoneaza(o); cere('steag', r.cere); });
  }

  // Ultima rundă: întâi garajul, apoi drumul, apoi cursa.
  const garaj = R.alege === 'garaj' && creeazaGarajul(L, svg, {
    culori: CULORI, claxoneaza: (id) => claxonul(pilotul(id)), atins: () => indiciu.atins(),
    gata(ids) { alese = ids; indiciu.opreste(); garaj.ascunde(); arataDrumuri(); },
  });
  function inGaraj() {
    goleste();
    locuri.forEach(arunca);
    locuri = [];
    r = R;
    stare = 'asteapta';
    fum.sterge(); panou.stinge();
    gsap.set('#bara-cursa', { autoAlpha: 0 });
    garaj.deschide();
    cere('garaj', 'curse-garaj');
  }
  function arataDrumuri() {
    a_mea = null;
    stare = 'asteapta';
    drumuri = drumuriPentru(alese);
    const loc = svg.querySelector('#drumuri');
    loc.innerHTML = `<rect x="-2000" y="-1500" width="5200" height="4000" fill="#14283c" fill-opacity=".28"/>${drumuri.map((d, i) => `<g transform="translate(${246 + i * 320} 400)"><g class="piesa" data-drum="${i}" role="button" aria-label="Drumul ${d.id}"><rect x="-142" y="-112" width="284" height="224" rx="38" fill="#fff"/><g transform="scale(1.18)">${VEDERI[d.id]}</g></g></g>`).join('')}`;
    gsap.fromTo(loc.querySelectorAll('.piesa'), { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.1, ease: 'back.out(1.7)' });
    cere('drum', drumuri.some((d) => d.foc) ? 'curse-drum-foc' : 'curse-drum');
  }
  function alegeDrum(i) {
    if (stare !== 'drum') return;
    stare = 'asteapta';
    indiciu.opreste();
    sunet.prinde();
    const d = { ...drumuri[i], masini: alese };
    // Tractarea vine doar unde se poate împotmoli cineva; dacă nu se încarcă în două secunde, cursa merge și fără ea.
    const preaMult = new Promise((da) => { setTimeout(da, 2000, false); });
    (d.noroi || d.relief ? Promise.race([incarcaMasinile(['tractare']).then(() => true, () => false), preaMult]) : Promise.resolve(false)).then((cu) => {
      if (iesit) return;
      panou.clipeste(() => {
        svg.querySelector('#drumuri').innerHTML = '';
        garaj.inchide();
        construieste(d);
        if (cu) tractorul = peRoti({ id: 'tractare', trag: ['spate'] }, 0);
        laStart();
      });
    });
  }

  // ---- 2. semaforul ----
  function start() {
    if (stare !== 'semafor') return;
    stare = 'numara';
    indiciu.opreste();
    voce.taci();
    sunet.porneste();
    pilotiPentru(r, alegere).forEach((q) => { const o = masini.find((m) => m.d.id === q.id); o.avans = q.avans ?? 0; o.drum = simuleaza(o.d, r.lungime - o.avans, q); o.cauciuc = q.cauciuc; });
    blocate = masini.filter((o) => o.drum.durata === Infinity);
    const primul = castigatorul(r, masini.map((o) => ({ id: o.d.id, durata: o.drum.durata })));
    castiga = masini.find((o) => o.d.id === primul) ?? null;
    gsap.to({}, { duration: 2.1, onUpdate() { turat = 0.25 + 0.45 * Math.abs(Math.sin(this.progress() * 9)); } });
    panou.numara(() => {
      gsap.to('#bara-cursa', { autoAlpha: 1, duration: 0.3 });
      if (!r.dinMers) { if (!r.iarna) sunet.scrasnet(); stare = 'cursa'; return; }
      // Startul din mers: vin de departe și trec linia una lângă alta.
      panou.clipeste(() => { t = -2; stare = 'cursa'; ochi.position.set(fata.x + 13, 3.6, 8.6); tinta.set(-6, 0.8, 0); sunet.trece(); });
    });
  }

  // ---- 3. cursa ----
  const rotile = (o, dx, aluneca) => o.roti.forEach((w) => { w.o.rotation.z -= (aluneca && !w.trasa && (o.d.trag.length > 1 || !w.fata) ? Math.max(dx * 2.4, 0.12) : dx) / w.raza; });
  function unde(o) {
    if (t <= o.drum.durata) { const p = t < 0 ? { x: o.drum.la(0).v * t, v: o.drum.la(0).v } : o.drum.la(t); return { ...p, x: p.x + o.avans }; }
    // După sosire frânează și iese din cadru.
    // În fața casei care arde frânează pe cel mult 18 m.
    const v0 = o.drum.la(o.drum.durata).v, frana = r.foc ? Math.max(FRANA, (v0 * v0) / 36) : FRANA, s = Math.min(t - o.drum.durata, v0 / frana);
    return { x: r.lungime + v0 * s - (frana * s * s) / 2, v: v0 - frana * s };
  }
  function inainteaza(s) {
    t += s * ritm;
    prag += s * ritm;
    const pufaie = prag > 0.045;
    if (pufaie) prag = 0;
    for (const o of masini) {
      const p = unde(o), dx = p.x - o.x;
      rotile(o, dx, p.patineaza);
      // În noroi, cine se împotmolește se și afundă, pe măsură ce încetinește.
      const glod = r.noroi && p.x > r.noroi.de && p.x < r.noroi.pana;
      o.afund += ((glod ? (blocate.includes(o) ? 0.05 + 0.13 * Math.exp(-p.v / 3) : 0.04) : 0) - o.afund) * Math.min(1, s * 3);
      const deal = pePista(o, p.x);
      // Botul se ridică la accelerare și coboară la frânare; pe zăpadă, cine patinează se leagănă.
      const plus = p.x >= r.lungime ? -0.012 : r.dinMers ? 0 : 0.02 * Math.exp(-Math.abs(p.v) / 25);
      if (r.relief) o.rotation.z = deal;
      o.caroserie.rotation.z = o.arc.pas(s, plus);
      // Coada fuge în lături, iar botul rămâne pe banda lui; revine lin când roțile prind.
      const loc = glod || (r.relief && !r.iarna && !r.asfalt) ? 'noroi' : r.iarna ? (o.cauciuc === 'iarna' ? 'iarna' : 'vara') : 'asfalt';
      o.rotation.y = o.coada.pas(s, coada(o.d, p, loc, t + o.banda));
      o.position.z = o.banda + Math.sin(o.rotation.y) * o.bot;
      o.v = p.v;
      if (pufaie && p.patineaza) o.roti.filter((w) => !w.fata).forEach((w) => fum.pufai({ x: o.position.x + w.x - 0.3, z: o.position.z + w.z, jos: h(o.position.x + w.x) }, r.iarna || r.noroi ? 0.6 : 1));
      bulina(o).setAttribute('cx', BARA.x + BARA.lat * Math.max(0, Math.min(1, p.x / r.lungime)));
      if (p.x >= r.lungime && !sosite.includes(o)) ajunge(o);
    }
    const benzina = masini.filter((o) => !o.d.electric && !sosite.includes(o)).sort((a, b) => b.x - a.x)[0];
    turat = benzina ? (benzina.v < 6 && (r.relief || r.noroi) ? 0.8 : turatie(Math.abs(benzina.v))) : Math.max(0, turat - s);
    // Nu mai poate ajunge nimeni: după ce se văd încercările, vine ajutorul.
    if (!castiga && t > (r.relief ? 8 : 4) && (r.relief || masini.every((o) => o.v < 0.05)) && t > (opritLa ??= t) + 1.5) laFinal();
    camera(s);
  }
  function camera(s) {
    const primul = [...masini].sort((a, b) => b.x - a.x)[0], ultimul = Math.min(...masini.map((o) => o.x)), x = Math.min(primul.position.x, r.lungime + 1);
    if (r.alege === 'steag') {
      // Din lateral, cu atât mai aproape cu cât sunt mai aproape una de alta.
      const y = Math.min(r.lungime, ultimul), intre = Math.min(primul.x, r.lungime) - y, d = Math.max(20, 15 + intre * 1.55), k = 1 - Math.exp(-s * 5);
      ochi.position.lerp(vrea.ochi.set(y + intre / 2 + d * 0.42, d * 0.3, d), k);
      tinta.lerp(vrea.tinta.set(y + intre / 2, 0.4, 0), k);
      L.lumineaza(tinta.x);
      return;
    }
    if (r.relief) {
      // Din spate, de jos: se vede tot dealul și cine alunecă înapoi.
      const k = 1 - Math.exp(-s * 1.6), jos = Math.min(ultimul, 26);
      ochi.position.lerp(vrea.ochi.set(jos - 17, h(jos - 17) + 7.5, 8.5), k);
      tinta.lerp(vrea.tinta.set(jos + 13, h(jos + 13) * 0.75 + 1.2, -2.4), k);
      L.lumineaza(jos + 16, h(jos + 16));
      return;
    }
    if (t < 0) return;
    if (r.foc && sosite.length) {
      const k = 1 - Math.exp(-s * 2.2), c = laCasa();
      ochi.position.lerp(vrea.ochi.set(...c.ochi), k);
      tinta.lerp(vrea.tinta.set(...c.tinta), k);
      L.lumineaza(r.lungime + 28);
      return;
    }
    // Camera fuge în fața primei mașini și privește înapoi: se vede cine rămâne în urmă și cât.
    // Rămâne lângă banda ei; după sosire, pe mijloc, ca să le prindă și pe celelalte.
    const banda = sosite.length || R.etape ? 0 : primul.banda, in_urma = primul.x - ultimul;
    // Se ține față de prima mașină, nu față de pistă; altfel rămâne în urmă la viteză mare.
    const k = 1 - Math.exp(-s * 2.2), dx = x - fata.x;
    fata.x = x;
    ochi.position.x += dx;
    tinta.x += dx;
    ochi.position.lerp(vrea.ochi.set(x + 13, 3.6 + Math.min(2.6, in_urma * 0.06), 8.6 + banda), k);
    tinta.lerp(vrea.tinta.set(x - 2 - Math.min(3, in_urma * 0.08), 0.5, 0.4 + banda * 0.8), k);
    L.lumineaza(tinta.x);
  }
  const maiVin = () => masini.some((o) => o.drum.durata < Infinity && !sosite.includes(o));
  function ajunge(o) {
    sosite.push(o);
    // La foc, sărbătoarea vine abia când s-a stins.
    if (r.foc) claxoneaza(o);
    else if (sosite.length === 1) {
      // Încetinitor când trece prima pe sub poartă, ca să se vadă cât de departe sunt celelalte.
      raspunsBun();
      ritm = 0.12;
      const u = { v: 0.12 };
      gsap.to(u, { v: 1, duration: 0.6, delay: 1.3, onUpdate: () => { ritm = u.v; } });
    } else { sunet.trece(); claxoneaza(o); }
    if (!maiVin()) gsap.delayedCall(r.relief ? 5.5 : r.noroi && blocate.length ? 2.6 : r.alege === 'steag' ? 1.6 : 1, laFinal);
  }

  // ---- 4. cine a câștigat și de ce ----
  function laFinal() {
    stare = 'asteapta';
    turat = 0;
    masini.forEach((o) => { if (!sosite.includes(o)) sosite.push(o); });
    panou.dispare('#bara-cursa');
    if (r.noroi && blocate.length && tractorul) { panou.clipeste(tracteaza); return; }
    panou.clipeste(aseaza);
    if (r.foc) { stins = gsap.delayedCall(1.4, stinge); return; }
    const durate = masini.map((o) => o.drum.durata), impreuna = r.alege === 'steag' && Math.max(...durate) - Math.min(...durate) < 0.02, ghicit = r.alege === 'steag' ? impreuna : a_mea === castiga;
    gsap.delayedCall(0.9, () => {
      voce.spune(r.alege === 'steag' ? (ghicit ? 'curse-impreuna' : 'curse-avans-nu') : ghicit ? 'curse-ghicit' : r.alege === 'roata' || !castiga ? 'curse-aluneca' : r.relief ? 'curse-trage' : 'curse-ajunge', false);
      // Alegerea nu e greșită: sosirea s-a sărbătorit deja; dacă a ghicit, încă o dată, mai tare.
      if (ghicit) reusita();
      if (impreuna) { masini.forEach((o, i) => gsap.delayedCall(i * 0.35, () => { sare(o, 0.6); claxoneaza(o); })); return; }
      if (ghicit && !castiga.tras && !r.relief) { invarteSe(castiga); return; }
      if (ghicit) { sare(castiga); claxoneaza(castiga); return; }
      sunet.tuse();
      sare(a_mea);
      gsap.delayedCall(0.5, () => claxoneaza(a_mea));
      if (blocate.length === masini.length) return;
      [0, 0.2, 0.4].forEach((s) => gsap.delayedCall(s, () => fum.pufai({ x: a_mea.position.x - 2.2, z: a_mea.position.z, jos: h(a_mea.position.x) }, 0.7)));
    });
    if (r.deCe) gsap.delayedCall(3.9, () => { voce.spune(r.deCe, false); EXPLICA[r.arata](); });
    gsap.delayedCall(r.deCe ? 7 : 4.2, butoanele);
  }
  // Pompierii sting focul; abia atunci e sărbătoarea, oricare mașină ar fi a ta.
  function stinge() {
    claxoneaza(castiga);
    stins = focul.stropeste({ x: castiga.position.x + 0.5, y: castiga.sus + 0.2, z: castiga.position.z });
    stins.then(() => {
      if (iesit || stare !== 'asteapta' || !r.foc) return;
      raspunsBun();
      rundaGata(svg);
      sare(castiga);
      voce.spune('curse-foc-da', false);
      stins = gsap.delayedCall(1.6, butoanele);
    });
  }
  // După o etapă vine următoarea; după ultima, butoanele.
  function butoanele() {
    if (ultima()) { finalul(); return; }
    panou.clipeste(() => { etapa++; construieste(cursele[etapa]); laStart(); });
  }
  const finalul = () => { panou.apare('#iar'); panou.apare('#mai'); sunet.ia(); cere('final', 'curse-iar'); };
  const sfoara = (de, pana, y) => { const s = cilindru(0.06, pana - de, F.galben, [(de + pana) / 2, y, 0], 'x', 0.06, 8); scena.add(s); return s; };
  // Tractarea vine cu spatele, prinde mașinile împotmolite și le scoate din noroi, pe rând una după alta.
  function tracteaza() {
    fum.sterge();
    const { pana } = r.noroi, lant = [...blocate].sort((a, b) => b.x - a.x), SAPAT = 0.18;
    let x = Math.min(pana - 6, Math.max(...lant.map((o) => o.position.x), 40));
    masini.forEach((o) => { o.rotation.set(0, 0, 0); o.caroserie.rotation.set(0, 0, 0); });
    lant.forEach((o, i) => { if (i) x += lant[i - 1].spate - 2.2 - o.bot; o.position.set(x, -SAPAT, 0); });
    if (castiga) { castiga.position.set(pana + 4.5, 0, -4.2); castiga.rotation.y = Math.PI * 0.8; }
    const cap = tractorul, prima = lant[0], ultima = lant.at(-1), aproape = prima.position.x + prima.bot + 2 - cap.spate;
    cap.rotation.set(0, 0, 0);
    cap.position.set(aproape + 26, 0, 0);
    scena.add(cap);
    const muta = (o, dx) => { o.position.x += dx; rotile(o, dx); o.position.y = -(o === cap ? 0.05 : SAPAT) * Math.max(0, Math.min(1, (pana + 1 - o.position.x) / 4)); };
    const peDrum = (obiecte, drum, o, la) => { const d = { x: 0 }; let inainte = 0; gsap.to(d, { x: drum, ...o, onUpdate() { obiecte.forEach((q) => (q.d ? muta(q, d.x - inainte) : (q.position.x += d.x - inainte))); inainte = d.x; la?.(); } }); };
    const priveste = (la, durata) => { gsap.to(ochi.position, { x: la + 9, duration: durata, ease: 'sine.inOut' }); gsap.to(tinta, { x: la, duration: durata, ease: 'sine.inOut' }); };
    const mijloc = (ultima.position.x + aproape) / 2 + (lant.length - 1) * 2.5, departe = 14.5 + (lant.length - 1) * 5;
    ochi.position.set(mijloc + 9, 5.2 + (lant.length - 1), departe); tinta.set(mijloc, 0.4, 0);
    L.lumineaza(mijloc);
    const stropi = () => lant.forEach((o) => o.roti.filter((w) => !w.fata && Math.random() < 0.4).forEach((w) => fum.pufai({ x: o.position.x + w.x - 0.3, z: o.position.z + w.z }, 0.6)));
    voce.spune('curse-tractare', false);
    sunet.camion();
    peDrum([cap], -26, { duration: 2.6, ease: 'power2.out' });
    [0.6, 1.2, 1.8, 2.4].forEach((s) => gsap.delayedCall(s, sunet.clic));
    gsap.delayedCall(2.9, () => {
      sunet.pistol();
      const sfori = [sfoara(prima.position.x + prima.bot - 0.3, cap.position.x + cap.spate + 0.4, 0.5), ...lant.slice(1).map((o, i) => sfoara(o.position.x + o.bot - 0.3, lant[i].position.x + lant[i].spate + 0.3, 0.45))];
      locuri.push(...sfori);
      sfori.forEach((s) => gsap.from(s.scale, { y: 0.01, duration: 0.3 }));
      // Întâi se opintește, apoi le scoate.
      gsap.delayedCall(0.5, () => {
        sunet.vruum();
        lant.forEach((o) => gsap.fromTo(o.caroserie.rotation, { x: -0.02 }, { x: 0.02, duration: 0.09, repeat: 11, yoyo: true, onUpdate: () => { stropi(); o.roti.forEach((w) => { w.o.rotation.z -= 0.25; }); }, onComplete: () => { o.caroserie.rotation.x = 0; } }));
      });
      gsap.delayedCall(1.7, () => {
        const drum = pana + 3 - (ultima.position.x + ultima.spate), durata = 2.4 + drum / 14;
        sunet.pleosc(); sunet.camion();
        priveste(mijloc + drum, durata);
        gsap.to({}, { duration: durata, onUpdate: () => L.lumineaza(tinta.x) });
        peDrum([cap, ...lant, ...sfori], drum, { duration: durata, ease: 'power1.inOut' }, () => { if (ultima.position.x + ultima.spate < pana && Math.random() < 0.3) stropi(); });
        gsap.delayedCall(durata + 0.3, () => {
          raspunsBun();
          [cap, ...lant, ...(castiga ? [castiga] : [])].forEach((o, i) => gsap.delayedCall(i * 0.35, () => { gsap.timeline().to(o.position, { y: 0.35, duration: 0.16, ease: 'power2.out' }).to(o.position, { y: 0, duration: 0.4, ease: 'bounce.out' }); claxoneaza(o); }));
          if (a_mea === castiga) reusita();
          gsap.delayedCall(1.8, butoanele);
        });
      });
    });
  }
  function aseaza() {
    fum.sterge();
    const x = r.lungime + 24, y = h(x), alaturi = r.arata === 'viteza' || r.alege === 'steag';
    sosite.forEach((o) => { o.rotation.set(0, 0, 0); o.caroserie.rotation.set(0, 0, 0); if (o.tras) o.tras.rotation.z = 0; });
    if (r.relief && blocate.length && (castiga || tractorul)) {
      // Cine a urcat (sau tractarea) le aduce sus pe celelalte, legate cu o frânghie.
      const sfori = [], lant = !castiga ? [tractorul, ...sosite] : r.remorca ? [castiga, ...blocate] : sosite;
      if (!castiga) scena.add(tractorul);
      // Cine trage își lasă remorca jos; cine a urcat singură stă alături.
      if (castiga?.tras) castiga.tras.visible = false;
      sosite.filter((o) => !lant.includes(o)).forEach((o) => o.position.set(x - 5, y, -4.6));
      lant.forEach((o, i) => { o.position.set(x - i * 7, y, 0); if (i) { const s = cilindru(0.05, 3.4, F.galben, [o.position.x + 3.5, y + 0.6, 0], 'x', 0.05, 8); scena.add(s); sfori.push(s); } });
      locuri.push(...sfori);
      // Inelele de pe partea cealaltă nu se văd de aici: mai puțin de desenat.
      if (r.apoi) sosite.forEach((o) => o.inele.forEach((e) => { e.visible = e.position.z > 0; }));
      const d = { v: -16 }, tot = [...lant, ...sfori], acasa = tot.map((o) => o.position.x);
      let inainte = -16;
      gsap.to(d, { v: 0, duration: 2.6, ease: 'power1.out', onUpdate() { tot.forEach((o, i) => { o.position.x = acasa[i] + d.v; }); lant.forEach((o) => rotile(o, d.v - inainte)); inainte = d.v; } });
      ochi.position.set(x + 9, y + 6.5, 17);
      tinta.set(x - 6.5, y - 0.8, 0);
    } else if (r.foc) {
      // Pompierii în fața casei, cealaltă în urmă, pe banda ei.
      sosite.sort((a, b) => (b === castiga) - (a === castiga)).forEach((o, i) => o.position.set(x - i * 8, y, i ? 3.9 : 0));
      const c = laCasa();
      ochi.position.set(...c.ochi);
      tinta.set(...c.tinta);
    } else {
      // Ca pe un podium: prima pe mijloc și cel mai aproape de noi.
      sosite.forEach((o, i) => o.position.set(x - (alaturi ? 0 : i * 5), y, alaturi ? (sosite.length > 2 ? [-3.9, 0, 3.9] : [-2.6, 2.6])[i] : [0, 3.9, -3.9][i]));
      const [ox, oy, oz, tx, ty] = r.arata === 'viteza' ? [8, 9, 19, 2.6, -1.6] : r.remorca ? [15, 7.6, 5, -5.5, -0.4] : alaturi ? [14.5, 5.6, 3, -0.5, -1.2] : [12.5, 5.6, 3, -4.5, -1.2];
      ochi.position.set(x + ox, y + oy, oz);
      tinta.set(x + tx, y + ty, 0.2);
      if (r.arata !== 'viteza') gsap.to(ochi.position, { z: oz + 3, duration: 7, ease: 'sine.inOut' });
    }
    if (R.cupa && ultima() && castiga) {
      trofeu ??= cupa();
      trofeu.position.set(castiga.position.x - 0.6, y, 3.7);
      scena.add(trofeu);
      gsap.from(trofeu.position, { y: y + 12, delay: 2.6, duration: 0.9, ease: 'bounce.out' });
      gsap.delayedCall(3.2, () => { sunet.lumina(); voce.spune('curse-cupa', false); if (a_mea !== castiga) raspunsBun(); });
    }
    L.lumineaza(x, y);
  }
  function invarteSe(o) {
    sunet.vruum();
    gsap.to(o.rotation, {
      y: 2 * Math.PI, duration: 1.8, ease: 'power1.inOut',
      onUpdate() { o.roti.forEach((w) => { w.o.rotation.z -= 0.5; }); if (Math.random() < 0.5) fum.pufai(o.roti[Math.floor(Math.random() * 4)].o.getWorldPosition(new T.Vector3())); },
      onComplete: () => { o.rotation.y = 0; claxoneaza(o); },
    });
  }
  const bate = (e, i) => { gsap.fromTo(e.scale, { x: 0.01, y: 0.01 }, { x: 1, y: 1, duration: 0.5, delay: i * 0.5, ease: 'back.out(2.5)' }); gsap.to(e.scale, { x: 1.14, y: 1.14, duration: 0.45, delay: 0.5 + i * 0.5, repeat: 9, yoyo: true, ease: 'sine.inOut' }); };
  // Se văd și prin caroserie, altfel nu poți număra toate patru.
  const stralucitor = (color) => new T.MeshBasicMaterial({ color, depthTest: false, transparent: true });
  const EXPLICA = {
    // Câte un inel la fiecare roată care împinge: patru la una, două la celelalte.
    tractiune() {
      const m = stralucitor('#ffb400');
      sosite.forEach((o, i) => { o.roti.filter((w) => !w.trasa && o.d.trag.includes(w.fata ? 'fata' : 'spate')).forEach((w) => { const e = inelLa(o, w, m); e.renderOrder = 5; bate(e, i); }); gsap.delayedCall(i * 0.5, sunet.lumina); });
    },
    // Cât drum face fiecare în același timp: o săgeată mai lungă la cea mai rapidă.
    viteza() {
      sosite.forEach((o, i) => {
        const l = o.d.maxim * 0.075, m = stralucitor(i ? '#ffd98a' : '#ffb400'), s = grup(cilindru(0.16, l, m, [l / 2, 0, 0], 'x', 0.16, 10), cilindru(0.5, 1, m, [l + 0.4, 0, 0], 'x', 0.01, 14));
        s.traverse((q) => { q.castShadow = false; q.renderOrder = 5; });
        s.position.set(2.6, 0.5, 0);
        o.add(s);
        o.inele.push(s);
        gsap.from(s.scale, { x: 0.01, duration: 1.1, delay: i * 0.9, ease: 'power2.out', onStart: sunet.sus });
      });
    },
    roti() {
      // Roata care prinde se vede mare; inelele albastre apar doar dacă mașina chiar o are.
      const loc = svg.querySelector('#roti-de-ales'), m = stralucitor('#49b4ff');
      loc.innerHTML = `<g transform="translate(400 122)"><g pointer-events="none"><circle r="100" fill="#fff"/>${roata('iarna')}</g></g>`;
      gsap.fromTo(loc.querySelector('g g'), { scale: 0.2, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: 'back.out(2)' });
      if (alegere !== 'vara' && alegere !== 'neted') [castiga ?? a_mea].forEach((o) => o.roti.forEach((w) => { const e = inelLa(o, w, m, 1.15); e.renderOrder = 5; bate(e, 0); }));
      sunet.lumina();
    },
    remorca() {
      const o = masini.find((q) => q.tras);
      sunet.lemn();
      gsap.timeline({ repeat: 2, repeatDelay: 0.25 }).to(o.tras.marfa.position, { y: 0.4, duration: 0.18, ease: 'power2.out' }).to(o.tras.marfa.position, { y: 0, duration: 0.3, ease: 'bounce.out', onStart: sunet.buf });
    },
  };
  function incheie(iar) {
    if (stare !== 'final') return;
    stare = 'asteapta';
    indiciu.opreste();
    sunet.prinde();
    if (!iar) { gata(); return; }
    panou.dispare('#iar'); panou.dispare('#mai');
    panou.clipeste(garaj ? inGaraj : () => { if (etapa) { etapa = 0; construieste(cursele[0]); } laStart(); });
  }

  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    clipeste(timp);
    focul.cadru(Math.min(0.05, dt / 1000));
    if (stare === 'numara') masini.forEach((o) => { if (!o.d.electric) o.caroserie.rotation.x = Math.sin(timp * 60) * 0.004; });
    if (stare === 'cursa') {
      inainteaza(s);
      const e = masini.find((o) => o.d.electric);
      if (e && e.x < r.lungime) sunet.bucla('electric', Math.min(1, Math.abs(e.v) / 55));
      sunet.bucla('rulare', Math.min(1, Math.abs(masini[0].v) / 60));
    }
    if (turat > 0.02) sunet.bucla('motor', turat);
    semn.rotation.y = Math.sin(timp * 5) * 0.18;
    fum.cadru(s * (stare === 'cursa' ? ritm : 1));
    if (r.iarna) fulgi.cadru(s, tinta, h(tinta.x));
    L.deseneaza();
  }

  // ---- degetul: contează unde îl ridici, deci merg și atingerea, și o alunecare ----
  // Contează ultimul deget pus: un deget care ține iPad-ul nu oprește atingerile.
  let deget = null;
  svg.onpointerdown = (e) => { deget = e.pointerId; indiciu.atins(); if (stare === 'garaj') garaj.apasa(e); };
  svg.onpointercancel = (e) => { if (e.pointerId === deget) deget = null; };
  svg.onpointerup = (e) => {
    if (e.pointerId !== deget) return;
    deget = null;
    if (panou.atinge(e)) return;
    if (stare === 'garaj') { garaj.ridica(e); return; }
    const drum = e.target.closest?.('[data-drum]');
    if (drum) { alegeDrum(+drum.dataset.drum); return; }
    if (stare !== r.alege && stare !== 'semafor') return;
    if (r.alege === 'masina') { const o = L.ceAtinge(e, masini, 150); if (o && (!r.apoi || !a_mea || o === a_mea)) alegeMasina(o); }
    if (r.alege === 'steag') { const o = L.ceAtinge(e, locuri, 130); if (o) alegeLoc(o); }
  };
  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      const una = (lista) => lista[Math.floor(Math.random() * lista.length)];
      if (stare === 'garaj') arataMana(garaj.mana());
      else if (stare === 'masina') arataMana(L.peEcran(una(masini)));
      else if (stare === 'steag') arataMana(L.peEcran(una(locuri)));
      else if (stare === 'roata') arataMana(una(roti).acasa, L.peEcran(a_mea));
      else if (stare === 'drum') arataMana({ x: 246 + 320 * Math.floor(Math.random() * 3), y: 400 });
      else if (stare === 'semafor') arataMana(panou.semafor());
      else if (stare === 'final') arataMana(MAI);
    },
  });

  if (garaj) inGaraj(); else { construieste(r); laStart(); }
  gsap.ticker.add(cadru);

  return {
    pas() {
      const una = (lista) => lista[Math.floor(Math.random() * lista.length)];
      if (stare === 'garaj') garaj.pas();
      else if (stare === 'masina') alegeMasina(una(masini));
      else if (stare === 'steag') alegeLoc(una(locuri));
      else if (stare === 'roata') alegeRoata(una(roti));
      else if (stare === 'drum') alegeDrum(Math.floor(Math.random() * 3));
      else if (stare === 'semafor') start();
      else if (stare === 'final') incheie(false);
    },
    opreste() {
      iesit = true;
      suna?.kill();
      stins?.kill();
      focul.sterge();
      if (garaj) garaj.opreste();
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      svg.onpointerdown = svg.onpointerup = svg.onpointercancel = null;
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({
      stare, t, runda: R.id, etapa, deal: !!r.relief && !r.remorca, garaj: garaj && garaj.stare(), blocate: blocate.map((o) => o.d.id), a_mea: a_mea?.d.id, alegere, castiga: castiga?.d.id, sosite: sosite.map((o) => o.d.id), masini: masini.map((o) => ({ id: o.d.id, x: o.x, ...L.peEcran(o) })),
      locuri: locuri.filter((o) => o.metri).map((o) => ({ metri: o.metri, bun: Math.abs(o.metri - avansPotrivit(r, r.pleaca && a_mea?.d.id)) < 0.01, ...L.peEcran(o) })), roti: roti.map((q) => ({ fel: q.fel, ...q.acasa })),
    }),
  };
}
