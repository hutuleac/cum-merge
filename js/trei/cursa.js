// „Curse”: alegi mașina, dai startul la semafor, vezi cine ajunge prima și de ce.
import { creeazaLumea } from './lume.js';
import { pista, creeazaFum, fanion, BENZI } from './pista.js';
import { masina } from './masini.js';
import { grup, inel } from './unelte.js';
import { PILOTI, RUNDE, simuleaza, turatie } from '../curse.js';
import { amesteca } from '../logica.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';

const CULORI = { sport: '#c8201c', berlina: '#1f5fae', otel: '#aeb6ba' }, FRANA = 9;
const SEMAFOR = { x: 566, y: 646 }, IAR = { x: 436, y: 640 }, MAI = { x: 696, y: 640 }, BARA = { x: 356, y: 52, lat: 400 };

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 700, umbre: 34, cer: '#bfe3f2', podeaGoala: false }), { T, scena, ochi, tinta } = L;
  const { lungime } = RUNDE[runda], fum = creeazaFum(scena), semn = fanion();
  scena.add(pista(lungime), semn);
  semn.visible = false;
  let stare = 'asteapta', a_mea = null, t = 0, ritm = 1, turat = 0, sosite = [], prag = 0;
  // Camera se ține față de prima mașină, nu față de pistă; altfel rămâne în urmă la viteză mare.
  const vrea = { ochi: new T.Vector3(), tinta: new T.Vector3() }, fata = { x: 0, ochi: new T.Vector3(), tinta: new T.Vector3() };

  const masini = amesteca(PILOTI).map((d, i) => {
    const g = masina(d.id), tot = grup(g), roti = [];
    tot.position.z = BENZI[i];
    tot.updateMatrixWorld(true);
    g.traverse((o) => { if (o.userData.roata) { const p = o.getWorldPosition(new T.Vector3()); roti.push({ o, raza: o.userData.roata, fata: p.x > 0, x: p.x, y: p.y, z: p.z - BENZI[i] }); } });
    const cutia = new T.Box3().setFromObject(g);
    scena.add(tot);
    // Botul fiecărei mașini pornește de la aceeași linie.
    return Object.assign(tot, { d, g, roti, banda: BENZI[i], bot: cutia.max.x, sus: cutia.max.y, drum: simuleaza(d, lungime), x: 0, v: 0, inele: [] });
  });
  masini.forEach((o) => { o.position.x = 2.2 - o.bot; o.x0 = o.position.x; });
  const castiga = [...masini].sort((a, b) => a.drum.durata - b.drum.durata)[0];

  // ---- desenul de peste: semaforul, bara cu drumul, butoanele de la final ----
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', `
    <g id="bara-cursa" pointer-events="none"><rect x="${BARA.x - 34}" y="${BARA.y - 26}" width="${BARA.lat + 84}" height="52" rx="26" fill="#fff"/><path d="M${BARA.x} ${BARA.y}H${BARA.x + BARA.lat}" stroke="#dde6e6" stroke-width="12" stroke-linecap="round"/>
      ${Array.from({ length: 8 }, (_, i) => `<rect x="${BARA.x + BARA.lat + 12 + (i % 2) * 9}" y="${BARA.y - 18 + Math.floor(i / 2) * 9}" width="9" height="9" fill="${(i + Math.floor(i / 2)) % 2 ? '#23404a' : '#dde6e6'}"/>`).join('')}
      ${masini.map((o) => `<circle data-masina="${o.d.id}" cx="${BARA.x}" cy="${BARA.y}" r="15" fill="${CULORI[o.d.id]}" stroke="#fff" stroke-width="4"/>`).join('')}</g>
    <g transform="translate(${SEMAFOR.x} ${SEMAFOR.y})"><g id="semafor" class="piesa" role="button" aria-label="Semaforul"><rect x="-218" y="-78" width="436" height="156" rx="78" fill="#23404a"/>
      ${['#e2402f', '#ffc42e', '#3fbf62'].map((c, i) => `<circle cx="${(i - 1) * 140}" r="56" fill="#3b5963"/><circle class="bec" cx="${(i - 1) * 140}" r="56" fill="${c}" opacity="0"/>`).join('')}</g></g>
    <rect id="clipa" x="-2000" y="-1500" width="5200" height="4000" fill="#fff" opacity="0" pointer-events="none"/>
    <g transform="translate(${IAR.x} ${IAR.y})"><g id="iar" class="piesa" role="button" aria-label="Încă o cursă"><circle r="76" fill="#fff"/><path d="M-30 -10a33 33 0 1 1 -2 22M-34 -38V-8H-4" fill="none" stroke="#23404a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g></g>
    <g transform="translate(${MAI.x} ${MAI.y})"><g id="mai" class="piesa" role="button" aria-label="Mai departe"><circle r="76" fill="#2f9e58"/><path d="M-34 0H32M6 -28L34 0L6 28" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g></g>`);
  const becuri = [...svg.querySelectorAll('.bec')], bulina = (o) => svg.querySelector(`[data-masina="${o.d.id}"]`);
  gsap.set(['#bara-cursa', '#semafor', '#iar', '#mai'], { autoAlpha: 0 });
  const apare = (ce) => gsap.fromTo(ce, { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' });
  const dispare = (ce) => { gsap.killTweensOf(ce); gsap.to(ce, { autoAlpha: 0, duration: 0.25 }); };

  function cere(nou, id) { stare = nou; voce.spune(id); indiciu.asteapta(); }
  const sare = (o, h = 0.35) => gsap.timeline().to(o.position, { y: h, duration: 0.16, ease: 'power2.out' }).to(o.position, { y: 0, duration: 0.4, ease: 'bounce.out' });
  const claxoneaza = (o) => (o.d.electric ? sunet.lumina() : sunet.claxon());

  // ---- 1. care ajunge prima? ----
  function laStart() {
    t = turat = 0; ritm = 1; sosite = []; stare = 'asteapta';
    fum.sterge();
    masini.forEach((o) => {
      o.inele.forEach((i) => { i.removeFromParent(); i.geometry.dispose(); });
      Object.assign(o, { x: 0, v: 0, inele: [] });
      o.position.set(o.x0, 0, o.banda);
      o.rotation.set(0, 0, 0);
      gsap.set(bulina(o), { attr: { cx: BARA.x, 'stroke-width': 4, stroke: '#fff' } });
    });
    becuri.forEach((b) => b.setAttribute('opacity', 0));
    a_mea = null;
    semn.visible = false;
    ochi.position.set(14, 4, 4.4);
    tinta.set(0, -0.3, 0.1);
    fata.x = Math.max(...masini.map((o) => o.x0));
    L.lumineaza(0);
    cere('alege', 'curse-alege');
  }
  function alege(o) {
    if (o === a_mea) { sare(o, 0.2); claxoneaza(o); return; }
    const prima = !a_mea;
    if (a_mea) gsap.set(bulina(a_mea), { attr: { stroke: '#fff' } });
    a_mea = o;
    o.add(semn);
    semn.position.set(-0.35, o.sus - 0.05, 0);
    semn.visible = true;
    gsap.fromTo(semn.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(2)' });
    gsap.set(bulina(o), { attr: { stroke: '#ffb020' } });
    sunet.prinde();
    claxoneaza(o);
    sare(o);
    if (!prima) { indiciu.atins(); return; }
    stare = 'asteapta';
    indiciu.opreste();
    gsap.delayedCall(0.9, () => { apare('#semafor'); cere('semafor', 'curse-semafor'); });
  }

  // ---- 2. semaforul ----
  function start() {
    if (stare !== 'semafor') return;
    stare = 'numara';
    indiciu.opreste();
    voce.taci?.();
    sunet.porneste();
    gsap.to({}, { duration: 2.1, onUpdate() { turat = 0.25 + 0.45 * Math.abs(Math.sin(this.progress() * 9)); } });
    becuri.forEach((b, i) => gsap.delayedCall(0.2 + i * 0.95, () => {
      becuri.forEach((q) => q.setAttribute('opacity', q === b ? 1 : 0));
      gsap.fromTo(b, { scale: 0.8, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25 });
      if (i < 2) { sunet.clic(); sunet.lumina(); return; }
      sunet.claxonMare();
      sunet.scrasnet();
      stare = 'cursa';
      gsap.delayedCall(0.7, () => dispare('#semafor'));
      gsap.to('#bara-cursa', { autoAlpha: 1, duration: 0.3 });
    }));
  }

  // ---- 3. cursa ----
  const rotile = (o, dx, aluneca) => o.roti.forEach((r) => { r.o.rotation.z -= (dx * (aluneca && !r.fata ? 2.4 : 1)) / r.raza; });
  function unde(o) {
    if (t <= o.drum.durata) return o.drum.la(t);
    // După sosire frânează și iese din cadru.
    const v0 = o.drum.la(o.drum.durata).v, s = Math.min(t - o.drum.durata, v0 / FRANA);
    return { x: lungime + v0 * s - (FRANA * s * s) / 2, v: v0 - FRANA * s };
  }
  function inainteaza(s) {
    t += s * ritm;
    prag += s * ritm;
    const pufaie = prag > 0.045;
    if (pufaie) prag = 0;
    for (const o of masini) {
      const p = unde(o), dx = p.x - o.x;
      rotile(o, dx, p.patineaza);
      // Botul se ridică la accelerare și coboară la frânare.
      o.rotation.z += ((p.x >= lungime ? -0.012 : 0.02 * Math.exp(-p.v / 25)) - o.rotation.z) * Math.min(1, s * 8);
      Object.assign(o, { x: p.x, v: p.v });
      o.position.x = o.x0 + p.x;
      if (pufaie && p.patineaza) o.roti.filter((r) => !r.fata).forEach((r) => fum.pufai({ x: o.position.x + r.x - 0.3, z: o.position.z + r.z }));
      bulina(o).setAttribute('cx', BARA.x + BARA.lat * Math.min(1, p.x / lungime));
      if (p.x >= lungime && !sosite.includes(o)) ajunge(o);
    }
    const benzina = masini.filter((o) => !o.d.electric && !sosite.includes(o)).sort((a, b) => b.x - a.x)[0];
    turat = benzina ? turatie(benzina.v) : Math.max(0, turat - s);
    camera(s);
  }
  function camera(s) {
    const primul = [...masini].sort((a, b) => b.x - a.x)[0], x = Math.min(primul.position.x, lungime + 1), in_urma = primul.x - Math.min(...masini.map((o) => o.x));
    // Camera fuge în fața primei mașini și privește înapoi: se vede cine rămâne în urmă și cât.
    // Rămâne lângă banda primei mașini; după sosire, pe mijloc, ca să le prindă și pe celelalte.
    const banda = sosite.length ? 0 : primul.position.z;
    vrea.ochi.set(13, 3.6 + Math.min(2.6, in_urma * 0.06), 8.6 + banda);
    vrea.tinta.set(-2 - Math.min(3, in_urma * 0.08), 0.5, 0.4 + banda * 0.8);
    const k = 1 - Math.exp(-s * 2.2), dx = x - fata.x;
    fata.x = x;
    ochi.position.x += dx;
    tinta.x += dx;
    ochi.position.lerp(fata.ochi.copy(vrea.ochi).setX(vrea.ochi.x + x), k);
    tinta.lerp(fata.tinta.copy(vrea.tinta).setX(vrea.tinta.x + x), k);
    L.lumineaza(tinta.x);
  }
  function ajunge(o) {
    sosite.push(o);
    if (sosite.length === 1) {
      // Încetinitor când trece prima pe sub poartă, ca să se vadă cât de departe sunt celelalte.
      sunet.bravo();
      ritm = 0.12;
      const r = { v: 0.12 };
      gsap.to(r, { v: 1, duration: 0.6, delay: 1.3, onUpdate: () => { ritm = r.v; } });
    } else { sunet.trece(); claxoneaza(o); }
    if (sosite.length === 3) gsap.delayedCall(1, laFinal);
  }

  // ---- 4. cine a câștigat și de ce ----
  function laFinal() {
    stare = 'asteapta';
    turat = 0;
    gsap.timeline().to('#clipa', { opacity: 1, duration: 0.25 }).call(aseaza).to('#clipa', { opacity: 0, duration: 0.35 });
    dispare('#bara-cursa');
    const ghicit = a_mea === castiga;
    gsap.delayedCall(0.9, () => {
      voce.spune(ghicit ? 'curse-ghicit' : 'curse-ajunge', false);
      if (ghicit) invarteSe(castiga); else { sunet.tuse(); sare(a_mea); gsap.delayedCall(0.5, () => claxoneaza(a_mea)); [0, 0.2, 0.4].forEach((s) => gsap.delayedCall(s, () => fum.pufai({ x: a_mea.position.x - 2.2, z: a_mea.position.z }, 0.7))); }
    });
    gsap.delayedCall(3.9, () => { voce.spune(`curse-${castiga.d.id}`, false); aprindeRotile(); });
    gsap.delayedCall(7, () => { apare('#iar'); apare('#mai'); sunet.ia(); cere('final', 'curse-iar'); });
  }
  // Ca pe un podium: prima pe mijloc și cel mai aproape de noi.
  function aseaza() {
    fum.sterge();
    sosite.forEach((o, i) => { o.position.set(lungime + 24 - i * 5, 0, [0, 3.9, -3.9][i]); o.rotation.set(0, 0, 0); });
    const x = lungime + 24;
    ochi.position.set(x + 12.5, 5.6, 3);
    tinta.set(x - 4.5, -1.2, 0.2);
    L.lumineaza(x);
    gsap.to(ochi.position, { z: 6, duration: 7, ease: 'sine.inOut' });
  }
  function invarteSe(o) {
    sunet.vruum();
    gsap.to(o.rotation, {
      y: 2 * Math.PI, duration: 1.8, ease: 'power1.inOut',
      onUpdate() { o.roti.forEach((r) => { r.o.rotation.z -= 0.5; }); if (Math.random() < 0.5) { const p = o.roti[Math.floor(Math.random() * 4)].o.getWorldPosition(new T.Vector3()); fum.pufai(p); } },
      onComplete: () => { o.rotation.y = 0; claxoneaza(o); },
    });
  }
  // Câte un inel galben la fiecare roată care împinge: patru la una, două la celelalte.
  function aprindeRotile() {
    // Se văd și prin caroserie, altfel nu poți număra toate patru.
    const m = new T.MeshBasicMaterial({ color: '#ffb400', depthTest: false, transparent: true });
    sosite.forEach((o, i) => {
      o.roti.filter((r) => o.d.trag.includes(r.fata ? 'fata' : 'spate')).forEach((r) => {
        const e = inel(r.raza * 1.12, 0.07, m, [r.x, r.y, r.z + Math.sign(r.z) * 0.16]);
        e.castShadow = false;
        e.renderOrder = 5;
        o.add(e);
        o.inele.push(e);
        gsap.fromTo(e.scale, { x: 0.01, y: 0.01 }, { x: 1, y: 1, duration: 0.5, delay: i * 0.5, ease: 'back.out(2.5)' });
        gsap.to(e.scale, { x: 1.14, y: 1.14, duration: 0.45, delay: 0.5 + i * 0.5, repeat: 9, yoyo: true, ease: 'sine.inOut' });
      });
      gsap.delayedCall(i * 0.5, sunet.lumina);
    });
  }
  function incheie(iar) {
    if (stare !== 'final') return;
    stare = 'asteapta';
    indiciu.opreste();
    sunet.prinde();
    if (!iar) { gata(); return; }
    dispare('#iar'); dispare('#mai');
    gsap.killTweensOf(ochi.position);
    masini.forEach((o) => o.inele.forEach((e) => gsap.killTweensOf(e.scale)));
    gsap.timeline().to('#clipa', { opacity: 1, duration: 0.25 }).call(laStart).to('#clipa', { opacity: 0, duration: 0.35 });
  }

  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    if (stare === 'numara') masini.forEach((o) => { if (!o.d.electric) o.rotation.x = Math.sin(timp * 60) * 0.004; });
    if (stare === 'cursa' || (stare === 'asteapta' && sosite.length === 3 && turat > 0)) inainteaza(s);
    if (turat > 0.02) sunet.bucla('motor', turat);
    if (stare === 'cursa') {
      const e = masini.find((o) => o.d.electric);
      if (e.x < lungime) sunet.bucla('electric', Math.min(1, e.v / 55));
      sunet.bucla('rulare', Math.min(1, masini[0].v / 60));
    }
    semn.rotation.y = Math.sin(timp * 5) * 0.18;
    fum.cadru(s * (stare === 'cursa' ? ritm : 1));
    L.deseneaza();
  }

  // ---- degetul: contează unde îl ridici, deci merg și atingerea, și o alunecare ----
  svg.onpointerdown = () => indiciu.atins();
  svg.onpointerup = (e) => {
    if (!e.isPrimary) return;
    const pe = e.target.closest?.('#semafor, #iar, #mai')?.id;
    if (pe === 'semafor') { start(); return; }
    if (pe === 'iar' || pe === 'mai') { incheie(pe === 'iar'); return; }
    if (stare === 'alege' || stare === 'semafor') { const o = L.ceAtinge(e, masini, 150); if (o) alege(o); }
  };
  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      if (stare === 'alege') arataMana(L.peEcran(masini[Math.floor(Math.random() * 3)]));
      else if (stare === 'semafor') arataMana(SEMAFOR);
      else if (stare === 'final') arataMana(MAI);
    },
  });

  laStart();
  gsap.ticker.add(cadru);

  return {
    pas() {
      if (stare === 'alege') alege(masini[Math.floor(Math.random() * 3)]);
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
    stare: () => ({ stare, t, a_mea: a_mea?.d.id, castiga: castiga.d.id, sosite: sosite.map((o) => o.d.id), masini: masini.map((o) => ({ id: o.d.id, x: o.x, ...L.peEcran(o) })) }),
  };
}
