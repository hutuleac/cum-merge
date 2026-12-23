// „Ce s-a stricat?”: vezi semnul, alegi piesa, mașina pornește din nou.
import { amesteca } from '../logica.js';
import { MANA, FUNDAL, DRUM } from '../desen.js';
import { MASINA, desenRoata } from './roti.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';

const MIJLOC = 500, AX = 150, RAZA = 62, TAVI = [270, 566, 862], TAVA_Y = 632;
const LASATA = 18; // cât coboară axul când cauciucul e dezumflat
const LUPA = { x: 850, y: 208 }; // ce se vede sub capotă

const PIESE = {
  roata: { desen: `<g transform="translate(0 6)">${desenRoata('rotunda')}</g>`, loc: { x: MIJLOC + AX, y: DRUM - RAZA } },
  bec: { desen: '<circle class="bec-sticla" cy="-14" r="42"/><path class="fir" d="M-14 16 L-12 -14 L-4 -4 L4 -14 L12 -4 L14 16"/><path class="bec-soclu" d="M-20 26H20V56Q0 70 -20 56Z"/><path class="fir" d="M-20 36H20M-20 47H20"/>', loc: { x: MIJLOC + 226, y: DRUM - RAZA - 40 } },
  apa: { desen: '<path class="bidon" d="M-46 -34 Q-46 -46 -34 -46 H8 L22 -62 H42 V-40 L50 -28 V56 Q50 68 38 68 H-34 Q-46 68 -46 56Z"/><path class="bidon-gol" d="M-30 -30 H0 V-14 H-30Z"/><path class="picatura" d="M2 -4 Q26 26 2 40 Q-22 26 2 -4Z"/>', loc: { x: LUPA.x + 62, y: LUPA.y } },
  baterie: { desen: '<path class="borna" d="M-46 -44H-22V-30H-46ZM22 -44H46V-30H22Z"/><rect class="baterie" x="-68" y="-32" width="136" height="88" rx="12"/><path class="semn" d="M-48 12H-20M20 12H48M34 -2V26"/>', loc: { x: LUPA.x - 58, y: LUPA.y - 20 } },
};
const DEFECTE = ['roata', 'apa', 'bec', 'baterie'];

const SUB_CAPOTA = `<g id="lupa"><path class="lupa-raza" d="M${MIJLOC + 170} ${DRUM - RAZA - 84} L${LUPA.x - 104} ${LUPA.y + 62} L${LUPA.x - 20} ${LUPA.y + 122}Z"/>
  <g transform="translate(${LUPA.x} ${LUPA.y})"><circle class="lupa-fond" r="126"/>
    <rect class="motor" x="-46" y="22" width="78" height="62" rx="8"/><path class="motor-linii" d="M-32 22V6H-14V22M0 22V6H18V22M-36 44H22M-36 62H22"/>
    <path class="furtun" d="M32 40 H46 M32 72 H46"/>
    <rect class="radiator" x="46" y="-46" width="44" height="124" rx="8"/><rect id="nivel" class="apa" x="52" y="-40" width="32" height="112" rx="4"/><path class="motor-linii" d="M52 -18H84M52 4H84M52 26H84M52 48H84"/>
    <path class="borna" d="M-88 -58H-74V-48H-88ZM-42 -58H-28V-48H-42Z"/><rect class="baterie" x="-100" y="-50" width="84" height="56" rx="8"/>
    <g id="liniute">${[0, 1, 2, 3].map((i) => `<rect x="${-92 + i * 18}" y="-40" width="13" height="36" rx="3"/>`).join('')}</g>
    <circle class="lupa-rama" r="126"/></g></g>`;

// Cauciucul stă turtit pe drum, la RAZA − LASATA sub ax.
const PANA = `<path class="cauciuc" d="M-60 44Q-76 34 -59 18A62 62 0 1 1 59 18Q76 34 60 44Z"/>${desenRoata('rotunda').replace(/<circle class="cauciuc"[^>]*>/, '')}`;

let indiciu = null;

export default {
  id: 'defect',
  replici: ['defect-cere', 'defect-altceva', 'defect-gata', ...DEFECTE.map((d) => `defect-${d}`)],

  urmatorul(loc) {
    const runda = (loc?.runda ?? 0) + 1;
    return runda < DEFECTE.length ? { runda } : null;
  },

  porneste(svg, { voce, gata, loc, salveaza }) {
    const runda = loc?.runda ?? 0, defect = DEFECTE[runda];
    salveaza({ runda });
    const oferta = amesteca([defect, ...amesteca(Object.keys(PIESE).filter((p) => p !== defect)).slice(0, 2)]);
    svg.innerHTML = `${FUNDAL}<rect id="noapte" x="-2000" y="-1500" width="5200" height="2044"/>
      <path id="raza" class="raza" d="M236 -46 L820 -110 V62 H400Z"/>${MASINA}${SUB_CAPOTA}<g id="abur">${[0, 1, 2, 3].map(() => '<circle class="abur" r="20"/>').join('')}</g>
      ${TAVI.map((x) => `<rect class="tava" x="${x - 104}" y="${TAVA_Y - 76}" width="208" height="164" rx="26"/>`).join('')}
      <g id="piesele">${oferta.map((p) => `<g class="piesa" data-piesa="${p}"><rect class="atins" x="-104" y="-76" width="208" height="164"/>${PIESE[p].desen}</g>`).join('')}</g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    const lista = [...$('#piesele').children].map((el, i) => ({ el, piesa: oferta[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
    const poz = { x: -340, y: DRUM - RAZA, rot: 0, grade: 0, pana: 0 };
    let stare = 'vine';

    $('#osii').style.display = 'none';
    for (const id of ['#roata-spate', '#roata-fata']) $(id).innerHTML = desenRoata('rotunda');
    gsap.set(['#mana', '#lupa', '#raza', '#noapte', '#abur circle', '#piesele > g'], { autoAlpha: 0 });

    const mirat = (da) => { $('#mirat').style.display = da ? '' : 'none'; $('#vesel').style.display = da ? 'none' : ''; };
    mirat(false);
    function aseaza() {
      // La pană se lasă doar cauciucul: janta rămâne rotundă, iar botul coboară.
      const jos = LASATA * poz.pana, rot = poz.rot + (Math.atan2(jos, 2 * AX) * 180) / Math.PI;
      $('#masina').setAttribute('transform', `translate(${poz.x} ${poz.y + jos / 2}) rotate(${rot})`);
      $('#raza').setAttribute('transform', `translate(${poz.x} ${poz.y})`);
      $('#roata-spate').setAttribute('transform', `translate(${-AX} 0) rotate(${poz.grade})`);
      $('#roata-fata').setAttribute('transform', `translate(${AX} 0) rotate(${poz.pana ? -rot : poz.grade})`);
    }
    function mergi(x, altele) {
      const x0 = poz.x, g0 = poz.grade;
      sunet.vruum();
      gsap.to(poz, { x, ...altele, onUpdate() { poz.grade = g0 + (((poz.x - x0) / RAZA) * 180) / Math.PI; aseaza(); } });
    }
    const tremura = () => gsap.fromTo(poz, { rot: -0.8 }, { rot: 0.8, duration: 0.07, repeat: 9, yoyo: true, onUpdate: aseaza, onComplete() { poz.rot = 0; aseaza(); } });

    // Aburul iese din capotă cât timp motorul e încins.
    function abureste() {
      svg.querySelectorAll('#abur circle').forEach((el, i) => gsap.fromTo(el,
        { x: MIJLOC + 170 + i * 12, y: DRUM - RAZA - 90, scale: 0.4, autoAlpha: 0.9, transformOrigin: '50% 50%' },
        { x: MIJLOC + 110 + i * 34, y: 170, scale: 2.2, autoAlpha: 0, duration: 1.8, delay: i * 0.45, repeat: -1, ease: 'power1.out' }));
    }

    const strica = {
      roata() { sunet.fas(); $('#roata-fata').innerHTML = PANA; gsap.to(poz, { pana: 1, duration: 0.7, ease: 'bounce.out', onUpdate: aseaza }); },
      apa() { sunet.fas(); gsap.to('#nivel', { scaleY: 0.06, transformOrigin: '50% 100%', duration: 0.8 }); abureste(); },
      bec() { gsap.timeline().to('#raza', { autoAlpha: 0, duration: 0.08, repeat: 4, yoyo: true }).set('#raza', { autoAlpha: 0 }).call(sunet.buf); $('#masina .far').classList.add('stins'); },
      baterie() { sunet.tuse(); tremura(); $('#masina .far').classList.add('stins'); $('#liniute').classList.add('goala'); gsap.fromTo('#liniute rect:first-child', { opacity: 1 }, { opacity: 0.15, duration: 0.5, repeat: -1, yoyo: true }); },
    };
    const repara = {
      roata() { $('#roata-fata').innerHTML = desenRoata('rotunda'); gsap.to(poz, { pana: 0, duration: 0.5, ease: 'back.out(2)', onUpdate: aseaza }); },
      apa() { gsap.to('#nivel', { scaleY: 1, duration: 0.9 }); gsap.killTweensOf('#abur circle'); gsap.to('#abur circle', { autoAlpha: 0, duration: 0.3 }); },
      bec() { $('#masina .far').classList.remove('stins'); gsap.to('#raza', { autoAlpha: 1, duration: 0.2 }); },
      baterie() { $('#masina .far').classList.remove('stins'); $('#liniute').classList.remove('goala'); gsap.killTweensOf('#liniute rect'); gsap.set('#liniute rect', { opacity: 1 }); },
    };

    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: ascundeMana,
      arata: () => arataMana(lista[Math.floor(Math.random() * 3)].acasa, { x: MIJLOC + 60, y: DRUM - 110 }),
    });
    svg.onpointerdown = () => indiciu.atins();

    function cere(id) {
      stare = 'alege';
      voce.spune(id);
      indiciu.asteapta();
    }

    // Piesa merge la locul ei; apoi încercăm mașina.
    function monteaza(p) {
      stare = 'proba';
      indiciu.opreste();
      const bine = p.piesa === defect;
      gsap.timeline()
        .to(p.el, { ...PIESE[p.piesa].loc, scale: p.piesa === 'roata' ? 1 : 0.6, duration: 0.45, ease: 'power2.out' })
        .call(sunet.prinde)
        .to(p.el, { autoAlpha: 0, duration: 0.25 }, '+=0.35')
        .call(() => { if (bine) reparata(); else totNu(p); });
    }

    function totNu(p) {
      sunet.tuse();
      tremura();
      if (defect === 'roata') gsap.fromTo(poz, { pana: 0.7 }, { pana: 1, duration: 0.5, ease: 'bounce.out', onUpdate: aseaza });
      voce.spune('defect-altceva');
      gsap.set(p.el, { ...p.acasa, scale: 1 });
      gsap.to(p.el, { autoAlpha: 1, duration: 0.3, delay: 1 });
      gsap.delayedCall(1.4, () => { stare = 'alege'; indiciu.asteapta(); });
    }

    function reparata() {
      repara[defect]();
      mirat(false);
      gsap.to(lista.map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
      voce.spune(`defect-${defect}`, false);
      gsap.fromTo('#sapca', { y: 0 }, { y: -34, duration: 0.2, yoyo: true, repeat: 3, ease: 'power2.out', delay: 0.4 });
      gsap.delayedCall(0.9, sunet.claxon);
      gsap.to('#lupa', { autoAlpha: 0, duration: 0.3, delay: 2.4 });
      const ultima = runda === DEFECTE.length - 1;
      gsap.delayedCall(3, () => {
        if (ultima) voce.spune('defect-gata', false);
        mergi(2300, { duration: 2.6, ease: 'power2.in', onComplete: () => (ultima ? gata() : scena.porneste(svg, { voce, gata, salveaza, loc: { runda: runda + 1 } })) });
      });
    }

    const scena = this;
    piese(svg, lista, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < DRUM + 20, pus: monteaza });
    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => { if (stare === 'alege') monteaza(lista.find((p) => p.piesa === defect)); };

    aseaza();
    if (defect === 'bec') gsap.set(['#noapte', '#raza'], { autoAlpha: 1 });
    mergi(MIJLOC, {
      duration: 1.8, ease: 'power2.out',
      onComplete() {
        strica[defect]();
        mirat(true);
        gsap.to('#lupa', { autoAlpha: 1, duration: 0.4, delay: 0.8 });
        gsap.delayedCall(1.4, () => { apar(lista); cere('defect-cere'); });
      },
    });
  },

  opreste() { indiciu?.opreste(); },
};
