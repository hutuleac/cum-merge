// Cursele: alegi (mașina, roata, locul de plecare sau drumul), dai startul la semafor, vezi cine ajunge prima și de ce.
import { creeazaLumea } from './lume.js';
import { pista, creeazaFum, fanion, ninsoare, steaguriMari, remorca, F, BENZI } from './pista.js';
import { masina } from './masini.js';
import { creeazaPanou, SEMAFOR, MAI } from './panou.js';
import { grup, inel, cilindru } from './unelte.js';
import { PILOTI, RUNDE, DRUMURI, simuleaza, turatie, pilotiPentru, avansPotrivit, steaguri, inaltime } from '../curse.js';
import { amesteca } from '../logica.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { arc } from '../dinamica.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const CULORI = { sport: '#1f5fae', berlina: '#c8201c', otel: '#aeb6ba' }, FRANA = 9;
const BARA = { x: 356, y: 52, lat: 400 };
const FULG = '<path d="M0 -20V20M-17 -10L17 10M-17 10L17 -10" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
// Roata văzută din față, cu desenul ei: neted, cu șanțuri drepte sau cu crestături și fulg.
const PROFILE = {
  neted: '<path d="M-34 -52V52" stroke="#4a5257" stroke-width="7" stroke-linecap="round"/>',
  vara: [-24, 0, 24].map((x) => `<path d="M${x} -66V66" stroke="#6b757b" stroke-width="8"/>`).join(''),
  iarna: `${[-54, -34, -14, 6, 26, 46].map((y) => `<path d="M-46 ${y + 8}L-24 ${y - 4}L0 ${y + 8}L24 ${y - 4}L46 ${y + 8}" fill="none" stroke="#8b979d" stroke-width="7"/>`).join('')}<g transform="translate(44 -52)"><circle r="29" fill="#2f7fc1" stroke="#fff" stroke-width="4"/><g transform="scale(.8)">${FULG}</g></g>`,
};
const DRUM = '<path d="M-52 70L-14 -62H14L52 70Z" fill="#4d5459"/><path d="M0 62V38M0 16V-4M0 -22V-38" stroke="#fff" stroke-width="7"/>';
const VEDERI = {
  drept: `<rect x="-104" y="-74" width="208" height="148" rx="22" fill="#7fb35c"/>${DRUM}<circle cx="70" cy="-42" r="19" fill="#ffc42e"/>`,
  iarna: `<rect x="-104" y="-74" width="208" height="148" rx="22" fill="#7fa9c4"/><path d="M-52 70L-14 -62H14L52 70Z" fill="#eef4f7"/>${[[-72, -34], [72, -28], [-70, 32], [74, 36]].map(([x, y]) => `<g transform="translate(${x} ${y})">${FULG}</g>`).join('')}`,
  greu: `<rect x="-104" y="-74" width="208" height="148" rx="22" fill="#7fb35c"/><rect x="-104" y="38" width="208" height="36" fill="#4d5459"/><path d="M14 30V6L48 -16L92 6V30Z" fill="#aeb6ba"/><rect x="-88" y="16" width="92" height="10" fill="#b8281c"/>${[[-66, 2], [-40, 2], [-14, 2], [-53, -20], [-27, -20], [-40, -42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#e0b67c" stroke="#a8743f" stroke-width="5"/>`).join('')}${[-66, -20, 34, 74].map((x) => `<circle cx="${x}" cy="34" r="12" fill="#23282b"/>`).join('')}`,
};

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 700, umbre: 34, cer: '#bfe3f2', podeaGoala: false }), { T, scena, ochi, tinta } = L;
  const R = RUNDE[runda], fum = creeazaFum(scena), semn = fanion();
  let r = null, teren = null, fulgi = null, masini = [], locuri = [];
  let stare = 'asteapta', a_mea = null, alegere, castiga = null, t = 0, ritm = 1, turat = 0, sosite = [], prag = 0;
  const vrea = { ochi: new T.Vector3(), tinta: new T.Vector3() }, fata = { x: 0, y: 0 };
  const h = (x) => inaltime(r.relief, x);

  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', '<g id="bara-cursa" pointer-events="none"></g><g id="roti-de-ales"></g><g id="drumuri"></g>');
  const panou = creeazaPanou(svg, { start, incheie }), bulina = (o) => svg.querySelector(`[data-masina="${o.d.id}"]`);
  const sare = (o, cat = 0.35) => { const y = h(o.position.x); return gsap.timeline().to(o.position, { y: y + cat, duration: 0.16, ease: 'power2.out' }).to(o.position, { y, duration: 0.4, ease: 'bounce.out' }); };
  const claxoneaza = (o) => (o.d.electric ? sunet.lumina() : sunet.claxon());
  function cere(nou, id) { stare = nou; voce.spune(id); indiciu.asteapta(); }
  const arunca = (o) => { o.traverse((q) => q.geometry?.dispose()); o.removeFromParent(); };

  // ---- drumul și mașinile rundei ----
  function construieste(noua) {
    r = noua;
    if (teren) arunca(teren);
    semn.removeFromParent();
    masini.forEach((o) => { if (o.tras) arunca(o.tras); o.inele.forEach(arunca); o.removeFromParent(); });
    teren = pista(r);
    scena.add(teren);
    scena.background.set(r.iarna ? '#c3d3de' : '#bfe3f2');
    fum.culoare(r.relief ? '#6a4a32' : r.iarna ? '#ffffff' : '#f4f3ef');
    if (r.iarna) fulgi ??= ninsoare(scena);
    fulgi?.vizibil(!!r.iarna);
    const piloti = r.masini.map((id) => PILOTI.find((p) => p.id === id)), benzi = piloti.length === 2 ? [BENZI[0], BENZI[2]] : BENZI;
    // La avans, cea care pleacă din față stă pe banda dinspre noi, ca să se vadă.
    masini = (r.id === 'avans' ? piloti : amesteca(piloti)).map((d, i) => {
      const g = masina(d.id), tot = grup(g), roti = [];
      tot.position.z = benzi[i];
      tot.updateMatrixWorld(true);
      g.traverse((o) => { if (o.userData.roata) { const p = o.getWorldPosition(new T.Vector3()); roti.push({ o, raza: o.userData.roata, fata: p.x > 0, x: p.x, y: p.y, z: p.z - benzi[i] }); } });
      const cutia = new T.Box3().setFromObject(g);
      let tras = null;
      if (r.remorca === d.id) {
        tras = remorca();
        tras.position.x = cutia.min.x + 0.1;
        tot.add(tras);
        tras.roti.forEach((o) => roti.push({ o, raza: 0.42, fata: true, trasa: true }));
      }
      scena.add(tot);
      // Botul fiecărei mașini pornește de la aceeași linie.
      return Object.assign(tot, { d, g, caroserie: g.getObjectByName('caroserie'), arc: arc(9, 0.4), roti, tras, banda: benzi[i], sus: cutia.max.y, x0: 2.2 - cutia.max.x, x: 0, v: 0, inele: [] });
    });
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
    o.position.y = (a + b) / 2;
    return Math.atan((a - b) / 2.6);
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
    t = turat = 0; ritm = 1; sosite = []; stare = 'asteapta'; alegere = undefined; castiga = null; a_mea = null;
    gsap.killTweensOf([ochi.position, tinta]);
    fum.sterge(); panou.stinge();
    locuri.forEach(arunca);
    locuri = [];
    semn.removeFromParent();
    svg.querySelector('#roti-de-ales').innerHTML = '';
    masini.forEach((o) => {
      o.inele.forEach((e) => { gsap.killTweensOf(e.scale); arunca(e); });
      gsap.killTweensOf([o.position, o.rotation]);
      Object.assign(o, { x: 0, v: 0, inele: [] });
      o.rotation.set(0, 0, 0);
      o.caroserie.rotation.set(0, 0, 0);
      o.arc.x = o.arc.v = 0;
      o.position.z = o.banda;
      o.rotation.z = pePista(o, 0);
      gsap.set(bulina(o), { attr: { cx: BARA.x, stroke: '#fff' } });
    });
    fata.x = Math.max(...masini.map((o) => o.x0));
    fata.y = 0;
    if (r.relief) camera(9);
    else if (r.remorca) { ochi.position.set(14, 6.4, 9.5); tinta.set(-1.6, 0.1, 0.4); } else { ochi.position.set(14, 4, 4.4); tinta.set(0, -0.3, 0.1); }
    L.lumineaza(0);
    if (r.a_mea) insemneaza(masini.find((o) => o.d.id === r.a_mea));
    // În ultima rundă, albastra are deja roțile de iarnă învățate mai devreme.
    if (r.iarna && r.alege === 'masina') puneRoti('iarna');
    if (r.alege === 'roata') arataRoti();
    if (r.alege === 'steag') arataSteaguri();
    cere(r.alege, r.cere);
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
    if (o !== a_mea) { const prima = !a_mea; insemneaza(o); sunet.prinde(); sare(o); claxoneaza(o); amAles(prima); return; }
    sare(o, 0.2);
    claxoneaza(o);
  }

  // Roțile de pus pe mașina albastră: se trag sau se ating.
  let roti = [];
  function arataRoti() {
    const loc = svg.querySelector('#roti-de-ales');
    loc.innerHTML = amesteca(Object.keys(PROFILE)).map((fel) => `<g class="piesa" data-roata="${fel}" role="button" aria-label="Roata ${fel}"><circle r="84" fill="#fff"/>${roata(fel)}</g>`).join('');
    roti = [...loc.children].map((el, i) => ({ el, fel: el.dataset.roata, acasa: { x: 346 + i * 220, y: 634 } }));
    apar(roti);
    piese(svg, roti, {
      activ: () => stare === 'roata', ridica: sunet.ia,
      laTinta: (l) => { const p = L.peEcran(a_mea); return Math.hypot(l.x - p.x, l.y - p.y) < 210; },
      pus: alegeRoata,
    });
  }
  const roata = (fel) => `<rect x="-50" y="-68" width="100" height="136" rx="22" fill="#1f2427"/>${PROFILE[fel]}`;
  function puneRoti(fel) {
    const o = masini.find((q) => q.d.id === 'berlina'), m = new T.MeshBasicMaterial({ color: { iarna: '#49b4ff', vara: '#f4bd2e', neted: '#e2402f' }[fel] });
    o.roti.forEach((w) => inelLa(o, w, m, 0.8));
  }
  function alegeRoata(p) {
    alegere = p.fel;
    stare = 'asteapta';
    indiciu.opreste();
    const la = L.peEcran(a_mea);
    roti.filter((q) => q !== p).forEach((q) => gsap.to(q.el, { autoAlpha: 0, scale: 0.6, duration: 0.25 }));
    gsap.to(p.el, { x: la.x, y: la.y - 30, scale: 0.3, duration: 0.45, ease: 'power2.in', onComplete: () => { gsap.set(p.el, { autoAlpha: 0 }); sunet.pistol(); puneRoti(p.fel); sare(a_mea); } });
    amAles(true, 1.4);
  }

  // Locurile de plecare pentru cea înceată.
  function arataSteaguri() {
    locuri = steaguriMari(steaguri(avansPotrivit(r), Math.floor(Math.random() * 3)), 1);
    locuri.forEach((o, i) => { o.position.x += 2.2; scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: 0.3 + i * 0.15, ease: 'back.out(1.6)' }); });
    ochi.position.set(29, 27, 80);
    tinta.set(29, 0.5, 0);
    L.lumineaza(29);
  }
  let miscare = null;
  function alegeLoc(o) {
    const prima = alegere === undefined;
    if (alegere === o.metri) { sare(a_mea); return; }
    alegere = o.metri;
    sunet.prinde();
    sunet.vruum();
    const de = { x: a_mea.x }, inainte = { x: a_mea.x };
    miscare?.kill();
    miscare = gsap.to(de, { x: o.metri, duration: 0.9, ease: 'power2.inOut', onUpdate() { rotile(a_mea, de.x - inainte.x); inainte.x = de.x; pePista(a_mea, de.x); } });
    amAles(prima, 1.2);
  }

  // Ultima rundă: întâi drumul, apoi mașina.
  function arataDrumuri() {
    a_mea = null;
    stare = 'asteapta';
    const loc = svg.querySelector('#drumuri');
    loc.innerHTML = `<rect x="-2000" y="-1500" width="5200" height="4000" fill="#14283c" fill-opacity=".28"/>${DRUMURI.map((d, i) => `<g transform="translate(${246 + i * 320} 400)"><g class="piesa" data-drum="${i}" role="button" aria-label="Drumul ${d.id}"><rect x="-142" y="-112" width="284" height="224" rx="38" fill="#fff"/><g transform="scale(1.18)">${VEDERI[d.id]}</g></g></g>`).join('')}`;
    gsap.fromTo(loc.querySelectorAll('.piesa'), { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.1, ease: 'back.out(1.7)' });
    cere('drum', 'curse-drum');
  }
  function alegeDrum(i) {
    if (stare !== 'drum') return;
    stare = 'asteapta';
    indiciu.opreste();
    sunet.prinde();
    panou.clipeste(() => { svg.querySelector('#drumuri').innerHTML = ''; construieste(DRUMURI[i]); laStart(); });
  }

  // ---- 2. semaforul ----
  function start() {
    if (stare !== 'semafor') return;
    stare = 'numara';
    indiciu.opreste();
    voce.taci();
    sunet.porneste();
    pilotiPentru(r, alegere).forEach((q) => { const o = masini.find((m) => m.d.id === q.id); o.avans = q.avans ?? 0; o.drum = simuleaza(o.d, r.lungime - o.avans, q); });
    castiga = [...masini].sort((a, b) => a.drum.durata - b.drum.durata)[0];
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
    const v0 = o.drum.la(o.drum.durata).v, s = Math.min(t - o.drum.durata, v0 / FRANA);
    return { x: r.lungime + v0 * s - (FRANA * s * s) / 2, v: v0 - FRANA * s };
  }
  function inainteaza(s) {
    t += s * ritm;
    prag += s * ritm;
    const pufaie = prag > 0.045;
    if (pufaie) prag = 0;
    for (const o of masini) {
      const p = unde(o), dx = p.x - o.x;
      rotile(o, dx, p.patineaza);
      const deal = pePista(o, p.x);
      // Botul se ridică la accelerare și coboară la frânare; pe zăpadă, cine patinează se leagănă.
      const plus = p.x >= r.lungime ? -0.012 : r.dinMers ? 0 : 0.02 * Math.exp(-Math.abs(p.v) / 25);
      if (r.relief) o.rotation.z = deal;
      o.caroserie.rotation.z = o.arc.pas(s, plus);
      if (r.iarna) o.rotation.y = p.patineaza && o.drum.durata > 7 ? Math.sin(t * 2.3 + o.banda) * 0.13 : o.rotation.y * 0.94;
      o.v = p.v;
      if (pufaie && p.patineaza) o.roti.filter((w) => !w.fata).forEach((w) => fum.pufai({ x: o.position.x + w.x - 0.3, z: o.position.z + w.z, jos: h(o.position.x + w.x) }, r.iarna ? 0.6 : 1));
      bulina(o).setAttribute('cx', BARA.x + BARA.lat * Math.max(0, Math.min(1, p.x / r.lungime)));
      if (p.x >= r.lungime && !sosite.includes(o)) ajunge(o);
    }
    const benzina = masini.filter((o) => !o.d.electric && !sosite.includes(o)).sort((a, b) => b.x - a.x)[0];
    turat = benzina ? (benzina.v < 6 && r.relief ? 0.8 : turatie(Math.abs(benzina.v))) : Math.max(0, turat - s);
    camera(s);
  }
  function camera(s) {
    const primul = [...masini].sort((a, b) => b.x - a.x)[0], ultimul = Math.min(...masini.map((o) => o.x)), x = Math.min(primul.position.x, r.lungime + 1);
    if (r.id === 'avans') {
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
    // Camera fuge în fața primei mașini și privește înapoi: se vede cine rămâne în urmă și cât.
    // Rămâne lângă banda ei; după sosire, pe mijloc, ca să le prindă și pe celelalte.
    const banda = sosite.length ? 0 : primul.position.z, in_urma = primul.x - ultimul;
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
    if (sosite.length === 1) {
      // Încetinitor când trece prima pe sub poartă, ca să se vadă cât de departe sunt celelalte.
      raspunsBun();
      ritm = 0.12;
      const u = { v: 0.12 };
      gsap.to(u, { v: 1, duration: 0.6, delay: 1.3, onUpdate: () => { ritm = u.v; } });
    } else { sunet.trece(); claxoneaza(o); }
    if (!maiVin()) gsap.delayedCall(r.relief ? 5.5 : r.id === 'avans' ? 1.6 : 1, laFinal);
  }

  // ---- 4. cine a câștigat și de ce ----
  function laFinal() {
    stare = 'asteapta';
    turat = 0;
    masini.forEach((o) => { if (!sosite.includes(o)) sosite.push(o); });
    panou.clipeste(aseaza);
    panou.dispare('#bara-cursa');
    const impreuna = r.id === 'avans' && Math.abs(masini[0].drum.durata - masini[1].drum.durata) < 0.02, ghicit = r.id === 'avans' ? impreuna : a_mea === castiga;
    gsap.delayedCall(0.9, () => {
      voce.spune(r.id === 'avans' ? (ghicit ? 'curse-impreuna' : 'curse-avans-nu') : ghicit ? 'curse-ghicit' : r.alege === 'roata' ? 'curse-aluneca' : r.relief ? 'curse-trage' : 'curse-ajunge', false);
      // Alegerea nu e greșită: sosirea s-a sărbătorit deja; dacă a ghicit, încă o dată, mai tare.
      if (ghicit) rundaGata(svg);
      if (impreuna) { masini.forEach((o, i) => gsap.delayedCall(i * 0.35, () => { sare(o, 0.6); claxoneaza(o); })); return; }
      if (ghicit && !castiga.tras && !r.relief) { invarteSe(castiga); return; }
      if (ghicit) { sare(castiga); claxoneaza(castiga); return; }
      sunet.tuse();
      sare(a_mea);
      gsap.delayedCall(0.5, () => claxoneaza(a_mea));
      [0, 0.2, 0.4].forEach((s) => gsap.delayedCall(s, () => fum.pufai({ x: a_mea.position.x - 2.2, z: a_mea.position.z, jos: h(a_mea.position.x) }, 0.7)));
    });
    if (r.deCe) gsap.delayedCall(3.9, () => { voce.spune(r.deCe, false); EXPLICA[r.arata](); });
    gsap.delayedCall(r.deCe ? 7 : 4.2, () => { panou.apare('#iar'); panou.apare('#mai'); sunet.ia(); cere('final', 'curse-iar'); });
  }
  function aseaza() {
    fum.sterge();
    const x = r.lungime + 24, y = h(x), alaturi = r.arata === 'viteza' || r.id === 'avans';
    sosite.forEach((o) => { o.rotation.set(0, 0, 0); o.caroserie.rotation.set(0, 0, 0); });
    if (r.relief) {
      // Camioneta le aduce sus pe celelalte, legate cu o frânghie.
      const sfori = [];
      sosite.forEach((o, i) => { o.position.set(x - i * 7, y, 0); if (i) { const s = cilindru(0.05, 3.4, F.galben, [o.position.x + 3.5, y + 0.6, 0], 'x', 0.05, 8); scena.add(s); sfori.push(s); } });
      locuri.push(...sfori);
      const d = { v: -16 }, tot = [...sosite, ...sfori], acasa = tot.map((o) => o.position.x);
      let inainte = -16;
      gsap.to(d, { v: 0, duration: 2.6, ease: 'power1.out', onUpdate() { tot.forEach((o, i) => { o.position.x = acasa[i] + d.v; }); sosite.forEach((o) => rotile(o, d.v - inainte)); inainte = d.v; } });
      ochi.position.set(x + 9, y + 6.5, 17);
      tinta.set(x - 6.5, y - 0.8, 0);
    } else {
      // Ca pe un podium: prima pe mijloc și cel mai aproape de noi.
      sosite.forEach((o, i) => o.position.set(x - (alaturi ? 0 : i * 5), y, alaturi ? [-2.6, 2.6][i] : [0, 3.9, -3.9][i]));
      const [ox, oy, oz, tx, ty] = r.arata === 'viteza' ? [8, 9, 19, 2.6, -1.6] : r.remorca ? [15, 7.6, 5, -5.5, -0.4] : alaturi ? [14.5, 5.6, 3, -0.5, -1.2] : [12.5, 5.6, 3, -4.5, -1.2];
      ochi.position.set(x + ox, oy, oz);
      tinta.set(x + tx, ty, 0.2);
      if (r.arata !== 'viteza') gsap.to(ochi.position, { z: oz + 3, duration: 7, ease: 'sine.inOut' });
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
      const loc = svg.querySelector('#roti-de-ales'), o = masini.find((q) => q.d.id === 'berlina'), m = stralucitor('#49b4ff');
      loc.innerHTML = `<g transform="translate(400 122)"><g pointer-events="none"><circle r="100" fill="#fff"/>${roata('iarna')}</g></g>`;
      gsap.fromTo(loc.querySelector('g g'), { scale: 0.2, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: 'back.out(2)' });
      if (alegere !== 'vara' && alegere !== 'neted') o.roti.forEach((w) => { const e = inelLa(o, w, m, 1.15); e.renderOrder = 5; bate(e, 0); });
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
    panou.clipeste(() => { laStart(); if (R.alege === 'drum') { indiciu.opreste(); arataDrumuri(); } });
  }

  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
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
    if (r.iarna) fulgi.cadru(s, tinta);
    L.deseneaza();
  }

  // ---- degetul: contează unde îl ridici, deci merg și atingerea, și o alunecare ----
  svg.onpointerdown = () => indiciu.atins();
  svg.onpointerup = (e) => {
    if (!e.isPrimary || panou.atinge(e)) return;
    const drum = e.target.closest?.('[data-drum]');
    if (drum) { alegeDrum(+drum.dataset.drum); return; }
    if (stare !== r.alege && stare !== 'semafor') return;
    if (r.alege === 'masina') { const o = L.ceAtinge(e, masini, 150); if (o) alegeMasina(o); }
    if (r.alege === 'steag') { const o = L.ceAtinge(e, locuri, 130); if (o) alegeLoc(o); }
  };
  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      const una = (lista) => lista[Math.floor(Math.random() * lista.length)];
      if (stare === 'masina') arataMana(L.peEcran(una(masini)));
      else if (stare === 'steag') arataMana(L.peEcran(una(locuri)));
      else if (stare === 'roata') arataMana(una(roti).acasa, L.peEcran(a_mea));
      else if (stare === 'drum') arataMana({ x: 246 + 320 * Math.floor(Math.random() * 3), y: 400 });
      else if (stare === 'semafor') arataMana(SEMAFOR);
      else if (stare === 'final') arataMana(MAI);
    },
  });

  construieste(R.alege === 'drum' ? DRUMURI[0] : R);
  laStart();
  if (R.alege === 'drum') { indiciu.opreste(); arataDrumuri(); }
  gsap.ticker.add(cadru);

  return {
    pas() {
      const una = (lista) => lista[Math.floor(Math.random() * lista.length)];
      if (stare === 'masina') alegeMasina(una(masini));
      else if (stare === 'steag') alegeLoc(una(locuri));
      else if (stare === 'roata') alegeRoata(una(roti));
      else if (stare === 'drum') alegeDrum(Math.floor(Math.random() * 3));
      else if (stare === 'semafor') start();
      else if (stare === 'final') incheie(false);
    },
    opreste() {
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      svg.onpointerdown = svg.onpointerup = null;
      L.inchide();
    },
    // Pentru probe automate.
    stare: () => ({
      stare, t, runda: r.id, a_mea: a_mea?.d.id, alegere, castiga: castiga?.d.id, sosite: sosite.map((o) => o.d.id), masini: masini.map((o) => ({ id: o.d.id, x: o.x, ...L.peEcran(o) })),
      locuri: locuri.filter((o) => o.metri).map((o) => ({ metri: o.metri, bun: Math.abs(o.metri - avansPotrivit(r)) < 0.01, ...L.peEcran(o) })), roti: roti.map((q) => ({ fel: q.fel, ...q.acasa })),
    }),
  };
}
