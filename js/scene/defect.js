// „Ce s-a stricat?”: vezi semnul, alegi piesa, mașina pornește din nou.
import { amesteca } from '../logica.js';
import { MANA, FUNDAL, DRUM } from '../desen.js';
import { MASINA, desenRoata } from './roti.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { atingeri, sapcaZboara } from '../viu.js';
import { REPARATII, BEC, BIDON, POMPA } from '../reparatii.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const MIJLOC = 500, AX = 150, RAZA = 62, TAVI = [270, 566, 862], TAVA_Y = 632;
const LASATA = 18; // cât coboară axul când cauciucul e dezumflat
const LUPA = { x: 170, y: 208 }; // ce se vede sub capota din spate: la 911 acolo e motorul
const LUPA_FAR = { x: 850, y: 208 };

const PIESE = {
  roata: { desen: POMPA, loc: { x: MIJLOC + AX, y: DRUM - RAZA } },
  bec: { desen: BEC, loc: { x: MIJLOC + 226, y: DRUM - RAZA - 40 } },
  apa: { desen: BIDON, loc: { x: LUPA.x + 62, y: LUPA.y } },
  baterie: { desen: '<path class="borna" d="M-46 -44H-22V-30H-46ZM22 -44H46V-30H22Z"/><rect class="baterie" x="-68" y="-32" width="136" height="88" rx="12"/><path class="semn" d="M-48 12H-20M20 12H48M34 -2V26"/>', loc: { x: LUPA.x - 58, y: LUPA.y - 20 } },
};
const DEFECTE = ['roata', 'apa', 'bec', 'baterie'];
// Întâi câte unul, apoi două deodată, la final toate patru. Se repară în orice ordine.
const RUNDE = [['roata'], ['apa'], ['bec'], ['baterie'], ['roata', 'bec'], ['apa', 'baterie'], ['roata', 'apa'], DEFECTE];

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
  replici: ['defect-cere', 'defect-inca', 'defect-bec-nou', 'defect-altceva', 'defect-gata', ...DEFECTE.flatMap((d) => [`defect-${d}`, REPARATII[d].cere])],

  porneste(svg, { voce, gata, runda }) {
    const ramase = new Set(RUNDE[runda]);
    let defect = null; // cel la care lucrăm acum
    svg.innerHTML = `${FUNDAL}<rect id="noapte" x="-2000" y="-1500" width="5200" height="2044"/>
      <path id="raza" class="raza" d="M236 -46 L820 -110 V62 H400Z"/>${MASINA}${SUB_CAPOTA}<g id="abur">${[0, 1, 2, 3].map(() => '<circle class="abur" r="20"/>').join('')}</g>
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
      roata() { sunet.fas(); $('#roata-fata').innerHTML = ROATA_MOALE; gsap.to(poz, { pana: 1, duration: 0.7, ease: 'bounce.out', onUpdate: aseaza }); },
      apa() { sunet.fas(); gsap.to('#nivel', { scaleY: 0.06, transformOrigin: '50% 100%', duration: 0.8 }); gsap.to('#lupa .motor', { fill: '#ef5a3c', duration: 0.8 }); abureste(); },
      bec() { gsap.timeline().to('#raza', { autoAlpha: 0, duration: 0.08, repeat: 4, yoyo: true }).set('#raza', { autoAlpha: 0 }).call(sunet.buf); $('#masina .far').classList.add('stins'); },
      baterie() { sunet.nuPorneste(); tremura(); gsap.to('#raza', { autoAlpha: 0, duration: 0.2 }); $('#masina .far').classList.add('stins'); $('#liniute').classList.add('goala'); gsap.fromTo('#liniute rect:first-child', { opacity: 1 }, { opacity: 0.15, duration: 0.5, repeat: -1, yoyo: true }); },
    };
    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: ascundeMana,
      arata: () => (reparatie ? reparatie.arata() : arataMana(lista[Math.floor(Math.random() * 3)].acasa, { x: MIJLOC + 60, y: DRUM - 110 })),
    });
    svg.onpointerdown = () => indiciu.atins();

    // Trei piese: una care chiar lipsește și încă două, dacă se poate dintre cele nestricate.
    function oferaPiese() {
      const [buna] = amesteca([...ramase]), alte = amesteca(Object.keys(PIESE).filter((p) => p !== buna)).sort((a, b) => ramase.has(a) - ramase.has(b));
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

    // Piesa merge la locul ei; apoi încercăm mașina.
    function monteaza(p) {
      stare = 'proba';
      indiciu.opreste();
      const bine = ramase.has(p.piesa);
      if (bine) defect = p.piesa;
      gsap.timeline()
        .to(p.el, { ...PIESE[p.piesa].loc, scale: 0.6, duration: 0.45, ease: 'power2.out' })
        .call(sunet.prinde)
        .to(p.el, { autoAlpha: 0, duration: 0.25 }, '+=0.35')
        .call(() => { if (bine) cuMana(); else totNu(p); });
    }

    function totNu(p) {
      sunet.nuPorneste();
      sapcaZboara(svg);
      tremura();
      if (ramase.has('roata')) gsap.fromTo(poz, { pana: 0.7 }, { pana: 1, duration: 0.5, ease: 'bounce.out', onUpdate: aseaza });
      voce.spune('defect-altceva');
      gsap.set(p.el, { ...p.acasa, scale: 1 });
      gsap.to(p.el, { autoAlpha: 1, duration: 0.3, delay: 1 });
      gsap.delayedCall(1.4, () => { stare = 'alege'; indiciu.asteapta(); });
    }

    // Piesa e cea bună; acum copilul o pune la treabă.
    function cuMana() {
      gsap.to([...lista.map((q) => q.el), '#tavile'], { autoAlpha: 0, duration: 0.25 });
      // Întâi se răcește: nu deschizi un radiator din care iese abur.
      if (defect === 'apa') gsap.to('#abur', { autoAlpha: 0, duration: 0.6, onComplete: () => gsap.killTweensOf('#abur circle') });
      gsap.delayedCall(defect === 'apa' ? 0.9 : 0.3, () => {
        reparatie = REPARATII[defect].fa({
          svg, lucru: $('#lucru'), poz, aseaza, lupa: defect === 'bec' ? LUPA_FAR : LUPA,
          roata: { x: MIJLOC + AX, y: DRUM - RAZA }, capota: { x: MIJLOC - 190, y: DRUM - RAZA - 88 },
          activ: () => stare === 'repara', indemn: () => indiciu.atins(), gata: reparata,
        });
        gsap.killTweensOf('#lucru');
        gsap.set('#lucru', { autoAlpha: 1 });
        gsap.fromTo('#lucru', { opacity: 0 }, { opacity: 1, duration: 0.3 });
        stare = 'repara';
        voce.spune(REPARATII[defect].cere);
        indiciu.asteapta();
      });
    }

    function reparata() {
      if (stare !== 'repara') return;
      stare = 'reparata';
      indiciu.opreste();
      if (defect === 'roata') { poz.pana = 0; $('#roata-fata').innerHTML = desenRoata('rotunda'); }
      ramase.delete(defect);
      const lumina = !ramase.has('bec') && !ramase.has('baterie');
      $('#masina .far').classList.toggle('stins', !lumina);
      if (defect === 'bec' && lumina) gsap.to('#raza', { autoAlpha: 1, duration: 0.2 });
      if (defect === 'baterie') { sunet.porneste(); tremura(); if (noapte && lumina) gsap.to('#raza', { autoAlpha: 1, duration: 0.2 }); }
      gsap.to('#lucru', { autoAlpha: 0, duration: 0.4, delay: 1.2, onComplete: () => $('#lucru').replaceChildren() });
      voce.spune(defect === 'bec' && !lumina ? 'defect-bec-nou' : `defect-${defect}`, false);
      gsap.delayedCall(0.9, () => (ramase.has('baterie') ? sunet.claxonSlab() : sunet.claxon()));
      reparatie = null;
      if (ramase.size) {
        raspunsBun();
        gsap.fromTo('#sapca', { y: 0 }, { y: -34, duration: 0.2, yoyo: true, repeat: 3, ease: 'power2.out', delay: 0.4 });
        // Mai e ceva: mașina încearcă să plece și nu poate.
        gsap.delayedCall(3, () => { sunet.nuPorneste(); tremura(); });
        gsap.delayedCall(3.8, () => { oferaPiese(); cere('defect-inca'); });
        return;
      }
      mirat(false);
      rundaGata(svg, gata);
      sapcaZboara(svg, 0.4);
      gsap.to('#lupa', { autoAlpha: 0, duration: 0.3, delay: 2.4 });
      gsap.delayedCall(3, () => {
        if (runda >= 3) voce.spune('defect-gata', false);
        mergi(2300, { duration: 2.6, ease: 'power2.in', onComplete: gata });
      });
    }

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => { if (stare === 'repara') reparatie.pas(); else if (stare === 'alege') monteaza(lista.find((p) => ramase.has(p.piesa))); };

    // Atingerea unei părți o și încearcă: farul ars nu clipește, claxonul fără baterie abia se aude.
    const farStins = () => ramase.has('bec') || ramase.has('baterie');
    atingeri(svg, {
      activ: () => ['alege', 'repara'].includes(stare),
      altfel: (parte) => (parte === 'far' && farStins() ? sunet.clic : parte === 'claxon' && ramase.has('baterie') ? sunet.claxonSlab : null),
    });

    const noapte = ramase.has('bec');
    aseaza();
    if (noapte) gsap.set(['#noapte', '#raza'], { autoAlpha: 1 });
    mergi(MIJLOC, {
      duration: 1.8, ease: 'power2.out',
      onComplete() {
        [...ramase].forEach((d, i) => gsap.delayedCall(i * 0.9, strica[d]));
        const dupa = (ramase.size - 1) * 0.9;
        mirat(true);
        gsap.to('#lupa', { autoAlpha: 1, duration: 0.4, delay: 0.8 });
        gsap.delayedCall(dupa + 1.4, () => { oferaPiese(); cere('defect-cere'); });
      },
    });
  },

  opreste() { indiciu?.opreste(); },
};
