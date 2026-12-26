// „Ce s-a stricat?”: vezi semnul, alegi piesa, mașina pornește din nou.
import { amesteca } from '../logica.js';
import { MANA, FUNDAL, DRUM } from '../desen.js';
import { MASINA, desenRoata } from './roti.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { atingeri, sapcaZboara } from '../viu.js';
import { REPARATII, BEC, BIDON, POMPA } from '../reparatii.js';
import { REPARATII_NOI, STERGATOR, CHEIE, CUREA, TOBA, LUPA_GEAM, BALTA, semneNoi } from '../reparatii-noi.js';
import { TOATE, RUNDE, NOI_DE_LA, LOCURI, loculLui, pieseLa, stricate } from '../defecte.js';
import { LUPITA, creeazaCautarea } from '../lupa.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';
import { deAles } from '../alegere.js';

const MIJLOC = 500, AX = 150, RAZA = 62, TAVI = [270, 566, 862], TAVA_Y = 632;
const LASATA = 18; // cât coboară axul când cauciucul e dezumflat
const LUPA = { x: 170, y: 208 }; // ce se vede sub capota din spate: la 911 acolo e motorul
const LUPA_FAR = { x: 850, y: 208 };

const PIESE = {
  roata: { desen: POMPA, loc: { x: MIJLOC + AX, y: DRUM - RAZA } },
  bec: { desen: BEC, loc: { x: MIJLOC + 226, y: DRUM - RAZA - 40 } },
  apa: { desen: BIDON, loc: { x: LUPA.x + 62, y: LUPA.y } },
  stergator: { desen: STERGATOR, loc: { x: 600, y: 304 } },
  ulei: { desen: CHEIE, loc: { x: 438, y: 470 } },
  curea: { desen: CUREA, loc: { x: LUPA.x - 74, y: LUPA.y + 50 } },
  toba: { desen: TOBA, loc: { x: 270, y: 458 } },
  baterie: { desen: '<path class="borna" d="M-46 -44H-22V-30H-46ZM22 -44H46V-30H22Z"/><rect class="baterie" x="-68" y="-32" width="136" height="88" rx="12"/><path class="semn" d="M-48 12H-20M20 12H48M34 -2V26"/>', loc: { x: LUPA.x - 58, y: LUPA.y - 20 } },
};
const REPARA = { ...REPARATII, ...REPARATII_NOI };
const CAPOTA = { x: 310, y: 346 };

const SUB_CAPOTA = `<g id="lupa"><path class="lupa-raza" d="M${MIJLOC - 190} ${DRUM - RAZA - 84} L${LUPA.x + 104} ${LUPA.y + 62} L${LUPA.x + 20} ${LUPA.y + 122}Z"/>
  <g transform="translate(${LUPA.x} ${LUPA.y})"><circle class="lupa-fond" r="126"/>
    <rect class="motor" x="-46" y="22" width="78" height="62" rx="8"/><path class="motor-linii" d="M-32 22V6H-14V22M0 22V6H18V22M-36 44H22M-36 62H22"/>
    <path class="furtun" fill="none" d="M32 40H39V-34H46M32 72H46"/>
    <rect class="radiator" x="46" y="-46" width="44" height="124" rx="8"/><rect id="nivel" class="apa" x="52" y="-40" width="32" height="112" rx="4"/><path class="motor-linii" d="M52 -18H84M52 4H84M52 26H84M52 48H84"/>
    <path class="borna" d="M-88 -58H-74V-48H-88ZM-42 -58H-28V-48H-42Z"/><rect class="baterie" x="-100" y="-50" width="84" height="56" rx="8"/>
    <g id="liniute">${[0, 1, 2, 3].map((i) => `<rect x="${-92 + i * 18}" y="-40" width="13" height="36" rx="3"/>`).join('')}</g>
    <path id="circuit" class="circuit" d="M68 -34V72H-26V40H39V-34H68"/><circle class="lupa-rama" r="126"/></g></g>`;

// Roata cu pană: cauciucul e tăiat de drum la 62 − 18p sub ax și se umflă pe margini.
const ROATA_MOALE = `<path id="moale" class="cauciuc" stroke-width="1"/><ellipse id="burta" class="cauciuc"/>${desenRoata('rotunda').replace(/<circle class="cauciuc"[^>]*>/, '')}`;
function moale(p) {
  const h = RAZA - LASATA * p, c = Math.sqrt(RAZA * RAZA - h * h);
  return { d: `M${-c} ${h}A${RAZA} ${RAZA} 0 1 1 ${c} ${h}Z`, rx: c + 20 * p, ry: 14 * p, cy: h - 14 * p };
}

let indiciu = null;

export default {
  id: 'defect',
  runde: RUNDE.length,
  replici: ['defect-cere', 'defect-inca', 'defect-bec-nou', 'defect-altceva', 'defect-gata', 'defect-cauta', 'defect-revizie', 'defect-bun', ...TOATE.flatMap((d) => [`defect-${d}`, REPARA[d].cere])],

  porneste(svg, { voce, gata, runda }) {
    // `noi`: rundele cu opt defecte. `cauta`: locul se găsește cu lupa. `revizie`: se verifică toate locurile, iar defectele se văd abia acolo.
    const cum = RUNDE[runda], noi = runda >= NOI_DE_LA, revizie = !!cum.revizie, cauta = revizie || !!cum.cauta;
    const ramase = new Set(stricate(cum));
    // La revizie, un defect se arată abia când ajunge lupa la el.
    const gasite = new Set(), stiut = (d) => ramase.has(d) && (!revizie || gasite.has(d));
    let defect = null; // cel la care lucrăm acum
    svg.innerHTML = `${FUNDAL}<rect id="noapte" x="-2000" y="-1500" width="5200" height="2044"/>
      <path id="raza" class="raza" d="M236 -46 L820 -110 V62 H400Z"/>${noi ? BALTA : ''}${MASINA}${SUB_CAPOTA}${noi ? LUPA_GEAM(LUPA_FAR) : ''}<g id="abur">${[0, 1, 2, 3].map(() => '<circle class="abur" r="20"/>').join('')}</g>${cauta ? LUPITA : ''}
      <g id="tavile">${TAVI.map((x) => `<rect class="tava" x="${x - 104}" y="${TAVA_Y - 76}" width="208" height="164" rx="26"/>`).join('')}</g>
      <g id="piesele"></g><g id="lucru"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    let lista = [];
    // Vine de la un număr întreg de sferturi de tură: roata se oprește dreaptă, deci pana nu îi sucește janta.
    const poz = { x: MIJLOC - 5 * Math.PI * RAZA, y: DRUM - RAZA, rot: 0, grade: 0, pana: 0 };
    let stare = 'vine', reparatie = null;

    $('#osii').style.display = 'none';
    for (const id of ['#roata-spate', '#roata-fata']) $(id).innerHTML = desenRoata('rotunda');
    gsap.set(['#mana', '#lupa', '#raza', '#noapte', '#abur circle'], { autoAlpha: 0 });

    const semne = noi ? semneNoi(svg, { ploua: ramase.has('stergator') }) : {};
    if (cauta) gsap.set('#tavile', { autoAlpha: 0 });
    // Lupele mari: sub capotă și parbrizul. La rundele vechi, cea de sub capotă e mereu deschisă.
    const deschise = new Set();
    const LUPE = { motor: '#lupa', geam: '#lupa-geam' };
    function lupa(loc, da) {
      if (!LUPE[loc] || deschise.has(loc) === da) return;
      deschise[da ? 'add' : 'delete'](loc);
      gsap.to(LUPE[loc], { autoAlpha: da ? 1 : 0, duration: 0.35 });
    }

    const mirat = (da) => { $('#mirat').style.display = da ? '' : 'none'; $('#vesel').style.display = da ? 'none' : ''; };
    mirat(false);
    function aseaza() {
      // La pană se lasă doar cauciucul: janta rămâne rotundă, iar botul coboară.
      const jos = LASATA * poz.pana, rot = poz.rot + (Math.atan2(jos, 2 * AX) * 180) / Math.PI;
      $('#masina').setAttribute('transform', `translate(${poz.x} ${poz.y + jos / 2}) rotate(${rot})`);
      $('#raza').setAttribute('transform', `translate(${poz.x} ${poz.y})`);
      // Când tremură doar caroseria, roțile rămân pe drum.
      const r = (poz.rot * Math.PI) / 180, dx = AX * Math.cos(r), dy = AX * Math.sin(r);
      $('#roata-spate').setAttribute('transform', `translate(${-dx} ${dy}) rotate(${poz.grade - poz.rot})`);
      $('#roata-fata').setAttribute('transform', `translate(${dx} ${-dy}) rotate(${poz.pana ? -rot : poz.grade - poz.rot})`);
      if ($('#moale')) {
        const m = moale(Math.max(0, poz.pana));
        $('#moale').setAttribute('d', m.d);
        for (const a of ['rx', 'ry', 'cy']) $('#burta').setAttribute(a, Math.max(0, m[a]));
      }
    }
    function mergi(x, altele) {
      const x0 = poz.x, g0 = poz.grade;
      sunet.vruum();
      gsap.to(poz, { x, ...altele, onUpdate() { poz.grade = g0 + (((poz.x - x0) / RAZA) * 180) / Math.PI; aseaza(); sunet.bucla('motor', 0.5); } });
    }
    const tremura = () => gsap.fromTo(poz, { rot: -0.8 }, { rot: 0.8, duration: 0.07, repeat: 9, yoyo: true, onUpdate: aseaza, onComplete() { poz.rot = 0; aseaza(); } });

    // Aburul iese din capotă cât timp motorul e încins.
    function abureste() {
      svg.querySelectorAll('#abur circle').forEach((el, i) => gsap.fromTo(el,
        { x: MIJLOC - 200 - i * 12, y: DRUM - RAZA - 90, scale: 0.4, autoAlpha: 0.9, transformOrigin: '50% 50%' },
        { x: MIJLOC - 140 - i * 34, y: 170, scale: 2.2, autoAlpha: 0, duration: 1.8, delay: i * 0.45, repeat: -1, ease: 'power1.out' }));
    }

    const strica = {
      ...Object.fromEntries(Object.entries(semne).map(([d, s]) => [d, s.arata])),
      roata() { sunet.fas(); $('#roata-fata').innerHTML = ROATA_MOALE; gsap.to(poz, { pana: 1, duration: 0.7, ease: 'bounce.out', onUpdate: aseaza }); },
      apa() { sunet.fas(); gsap.to('#nivel', { scaleY: 0.06, transformOrigin: '50% 100%', duration: 0.8 }); gsap.to('#lupa .motor', { fill: '#ef5a3c', duration: 0.8 }); abureste(); },
      bec() { gsap.timeline().to('#raza', { autoAlpha: 0, duration: 0.08, repeat: 4, yoyo: true }).set('#raza', { autoAlpha: 0 }).call(sunet.buf); $('#masina .far').classList.add('stins'); },
      baterie() { sunet.nuPorneste(); tremura(); gsap.to('#raza', { autoAlpha: 0, duration: 0.2 }); $('#masina .far').classList.add('stins'); $('#liniute').classList.add('goala'); gsap.fromTo('#liniute rect:first-child', { opacity: 1 }, { opacity: 0.15, duration: 0.5, repeat: -1, yoyo: true }); },
    };
    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: ascundeMana,
      arata: () => (reparatie ? reparatie.arata() : cauta && ['cauta', 'verifica'].includes(stare) ? cautarea.arataGestul() : arataMana(lista[Math.floor(Math.random() * 3)].acasa, { x: MIJLOC + 60, y: DRUM - 110 })),
    });
    svg.onpointerdown = () => indiciu.atins();

    // Trei piese: una care chiar lipsește și încă două, dacă se poate dintre cele nestricate.
    function oferaPiese(gasit) {
      const [buna] = gasit ? [gasit] : amesteca([...ramase]), alte = amesteca(pieseLa(runda).filter((p) => p !== buna)).sort((a, b) => ramase.has(a) - ramase.has(b));
      const oferta = amesteca([buna, ...alte.slice(0, 2)]);
      $('#piesele').innerHTML = oferta.map((p) => `<g class="piesa" data-piesa="${p}"><rect class="atins" x="-104" y="-76" width="208" height="164"/>${PIESE[p].desen}</g>`).join('');
      lista = [...$('#piesele').children].map((el, i) => ({ el, piesa: oferta[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
      piese(svg, lista, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < DRUM + 20, pus: monteaza });
      gsap.to('#tavile', { autoAlpha: 1, duration: 0.25 });
      apar(lista);
    }

    function cere(id) {
      stare = 'alege';
      voce.spune(id);
      indiciu.asteapta();
    }

    // Cu lupa închisă, piesa merge la mașină, nu în aer.
    const locul = (d) => (noi && loculLui(d).id === 'motor' && !deschise.has('motor') ? CAPOTA : d === 'stergator' && deschise.has('geam') ? LUPA_FAR : PIESE[d].loc);

    // Mașina încearcă să plece. Fără baterie nu pornește; altfel pornește, dar se vede și se aude că tot nu e bine.
    function incearca() {
      if (!noi || stiut('baterie')) sunet.nuPorneste(); else sunet.vruum();
      tremura();
      for (const d of ramase) if (stiut(d)) semne[d]?.repeta();
    }

    // Piesa merge la locul ei; apoi încercăm mașina.
    function monteaza(p) {
      stare = 'proba';
      indiciu.opreste();
      const bine = ramase.has(p.piesa);
      if (bine) defect = p.piesa;
      gsap.timeline()
        .to(p.el, { ...locul(p.piesa), scale: 0.6, duration: 0.45, ease: 'power2.out' })
        .call(sunet.prinde)
        .to(p.el, { autoAlpha: 0, duration: 0.25 }, '+=0.35')
        .call(() => { if (bine) cuMana(); else totNu(p); });
    }

    function totNu(p) {
      sapcaZboara(svg);
      incearca();
      if (ramase.has('roata')) gsap.fromTo(poz, { pana: 0.7 }, { pana: 1, duration: 0.5, ease: 'bounce.out', onUpdate: aseaza });
      voce.spune('defect-altceva');
      gsap.set(p.el, { ...p.acasa, scale: 1 });
      gsap.to(p.el, { autoAlpha: 1, duration: 0.3, delay: 1 });
      gsap.delayedCall(1.4, () => { stare = 'alege'; indiciu.asteapta(); });
    }

    // Piesa e cea bună; acum copilul o pune la treabă.
    function cuMana() {
      gsap.to([...lista.map((q) => q.el), '#tavile'], { autoAlpha: 0, duration: 0.25 });
      semne[defect]?.pune();
      if (noi && defect === 'bec') lupa('geam', false); // becul se înșurubează în același loc
      // Întâi se răcește: nu deschizi un radiator din care iese abur.
      if (defect === 'apa') gsap.to('#abur', { autoAlpha: 0, duration: 0.6, onComplete: () => gsap.killTweensOf('#abur circle') });
      gsap.delayedCall(defect === 'apa' ? 0.9 : 0.3, () => {
        reparatie = REPARA[defect].fa({
          svg, lucru: $('#lucru'), poz, aseaza, lupa: defect === 'bec' ? LUPA_FAR : LUPA, lupaGeam: LUPA_FAR,
          roata: { x: MIJLOC + AX, y: DRUM - RAZA }, capota: { x: MIJLOC - 190, y: DRUM - RAZA - 88 },
          activ: () => stare === 'repara', indemn: () => indiciu.atins(), gata: reparata,
        });
        gsap.killTweensOf('#lucru');
        gsap.set('#lucru', { autoAlpha: 1 });
        gsap.fromTo('#lucru', { opacity: 0 }, { opacity: 1, duration: 0.3 });
        stare = 'repara';
        voce.spune(REPARA[defect].cere);
        indiciu.asteapta();
      });
    }

    function reparata() {
      if (stare !== 'repara') return;
      stare = 'reparata';
      indiciu.opreste();
      if (defect === 'roata') { poz.pana = 0; $('#roata-fata').innerHTML = desenRoata('rotunda'); }
      ramase.delete(defect);
      semne[defect]?.scoate();
      const lumina = !stiut('bec') && !stiut('baterie');
      $('#masina .far').classList.toggle('stins', !lumina);
      if (defect === 'bec' && lumina) gsap.to('#raza', { autoAlpha: 1, duration: 0.2 });
      if (defect === 'baterie') { sunet.porneste(); tremura(); if (noapte && lumina) gsap.to('#raza', { autoAlpha: 1, duration: 0.2 }); }
      gsap.to('#lucru', { autoAlpha: 0, duration: 0.4, delay: 1.2, onComplete: () => $('#lucru').replaceChildren() });
      voce.spune(defect === 'bec' && !lumina ? 'defect-bec-nou' : `defect-${defect}`, false);
      gsap.delayedCall(0.9, () => (stiut('baterie') ? sunet.claxonSlab() : sunet.claxon()));
      reparatie = null;
      if (cauta) {
        cautarea.bifeaza(loculLui(defect).id);
        if (!terminat()) {
          raspunsBun();
          if (revizie) { mirat(false); if (defect === 'bec') gsap.to('#raza', { autoAlpha: 0, duration: 0.3, delay: 2 }); }
          gsap.delayedCall(2.2, () => { LOCURI.forEach((l) => lupa(l.id, false)); if (ramase.size && !revizie) incearca(); });
          gsap.delayedCall(ramase.size && !revizie ? 3.2 : 2.6, cereCautarea);
          return;
        }
      } else if (ramase.size) {
        raspunsBun();
        gsap.fromTo('#sapca', { y: 0 }, { y: -34, duration: 0.2, yoyo: true, repeat: 3, ease: 'power2.out', delay: 0.4 });
        // Mai e ceva: mașina încearcă să plece și nu poate.
        if (noi && defect === 'bec' && ramase.has('stergator')) gsap.delayedCall(2, () => lupa('geam', true));
        gsap.delayedCall(3, incearca);
        gsap.delayedCall(3.8, () => { oferaPiese(); cere('defect-inca'); });
        return;
      }
      pleaca();
    }

    function pleaca() {
      stare = 'gata';
      mirat(false);
      deAles(svg, {}, porneste);
    }
    function porneste() {
      rundaGata(svg, gata);
      sapcaZboara(svg, 0.4);
      gsap.to(noi ? ['#lupa', '#lupa-geam', '#bife'] : '#lupa', { autoAlpha: 0, duration: 0.3, delay: 1.7 });
      gsap.delayedCall(2.2, () => {
        if (runda >= 3) voce.spune('defect-gata', false);
        mergi(2300, { duration: 1.9, ease: 'power2.in', onComplete: gata });
      });
    }

    // Lupa mică se plimbă peste mașină. La diagnostic oprește la fiecare defect găsit; la revizie trece pe la toate locurile.
    const terminat = () => !ramase.size && (!revizie || cautarea.ramase().length === 0);
    const cautarea = cauta && creeazaCautarea(svg, { activ: () => stare === 'cauta', atins: () => indiciu.atins(), gasit: verifica });
    function cereCautarea() {
      stare = 'cauta';
      cautarea.arata();
      voce.spune(revizie ? 'defect-revizie' : 'defect-cauta');
      indiciu.asteapta();
    }
    function verifica(loc) {
      stare = 'verifica';
      indiciu.opreste();
      const rau = loc.parti.find((d) => ramase.has(d));
      if (rau) gasite.add(rau);
      lupa(loc.id, true);
      if (LUPE[loc.id]) gsap.delayedCall(0.3, cautarea.ascunde); // se deschide cea mare, iar cea mică i-ar sta în față
      if (rau) {
        gsap.delayedCall(0.4, () => { mirat(true); if (revizie) strica[rau](); else { sunet.sus(); semne[rau]?.repeta(); } });
        gsap.delayedCall(1.7, () => { cautarea.ascunde(); oferaPiese(rau); cere('defect-cere'); });
        return;
      }
      // E bun: piesa se laudă, primește o bifă și ursul râde.
      gsap.delayedCall(0.4, () => {
        BUN[loc.id]();
        cautarea.bifeaza(loc.id);
        voce.spune('defect-bun', false);
        gsap.fromTo('#sapca', { y: 0 }, { y: -34, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.out' });
      });
      gsap.delayedCall(1.9, () => {
        lupa(loc.id, false);
        if (terminat()) { cautarea.ascunde(); pleaca(); } else { stare = 'cauta'; cautarea.acasa(); indiciu.asteapta(); }
      });
    }
    const BUN = {
      motor() { sunet.porneste(); tremura(); },
      toba() { sunet.vruum(); gsap.fromTo('#toba', { y: 0 }, { y: -5, duration: 0.09, repeat: 7, yoyo: true }); },
      ulei() { sunet.prinde(); sunet.hihi(); gsap.fromTo('#dop', { y: 0 }, { y: 5, duration: 0.15, repeat: 3, yoyo: true }); },
      geam() { sunet.frane(); sunet.hihi(); semne.stergator.merge(); },
      roata() { sunet.boing(); gsap.fromTo(poz, { pana: 0.25 }, { pana: 0, duration: 0.7, ease: 'elastic.out(1.4, 0.3)', onUpdate: aseaza }); },
      far() { sunet.lumina(); gsap.fromTo('#raza', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, repeat: 3, yoyo: true }); },
    };

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => { if (stare === 'cauta') cautarea.pas(ramase); else if (stare === 'repara') reparatie.pas(); else if (stare === 'alege') monteaza(lista.find((p) => ramase.has(p.piesa))); };

    // Atingerea unei părți o și încearcă: farul ars nu clipește, claxonul fără baterie abia se aude.
    const farStins = () => stiut('bec') || stiut('baterie');
    atingeri(svg, {
      activ: () => ['alege', 'repara'].includes(stare),
      altfel: (parte) => (parte === 'far' && farStins() ? sunet.clic : parte === 'claxon' && stiut('baterie') ? sunet.claxonSlab : null),
    });

    const noapte = ramase.has('bec') && !revizie;
    aseaza();
    if (noapte) gsap.set(['#noapte', '#raza'], { autoAlpha: 1 });
    if (noi && noapte) $('#fum').classList.add('noaptea');
    mergi(MIJLOC, {
      duration: 1.3, ease: 'power2.out',
      onComplete() {
        if (cauta) {
          if (!revizie) { [...ramase].forEach((d, i) => gsap.delayedCall(i * 0.9, strica[d])); mirat(true); }
          gsap.delayedCall(revizie ? 0.6 : 2.4, cereCautarea);
          return;
        }
        [...ramase].forEach((d, i) => gsap.delayedCall(i * 0.9, strica[d]));
        const dupa = (ramase.size - 1) * 0.9;
        mirat(true);
        if (noi) gsap.delayedCall(0.8, () => [...ramase].forEach((d) => lupa(loculLui(d).id, true)));
        else gsap.to('#lupa', { autoAlpha: 1, duration: 0.4, delay: 0.8 });
        gsap.delayedCall(dupa + 1.4, () => { oferaPiese(); cere('defect-cere'); });
      },
    });
  },

  opreste() { indiciu?.opreste(); },
};
