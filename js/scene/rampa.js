// „Proba pe rampă”: cu cât rampa e mai înaltă, cu atât mașina merge mai departe. Trebuie oprită în garaj.
import { coboara, amesteca } from '../logica.js';
import { MANA, FUNDAL, DRUM } from '../desen.js';
import { MASINA, MASINA_MICA, desenRoata } from './roti.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { atingeri } from '../viu.js';
import * as sunet from '../sunet.js';

const SCARA = 0.34, AX = 150 * SCARA, RAZA = 62 * SCARA;
const VARF = 100, BAZA = 200, JOS = VARF + BAZA; // unde începe și unde se termină panta
const INALTIMI = [80, 130, 180];
const RUNDE = [1, 2, 0]; // rampa potrivită în fiecare rundă; nu câștigă mereu cea mai înaltă
const TAVI = [270, 566, 862], TAVA_Y = 632, MIJLOC = 566;
const proba = (h) => coboara({ h, baza: BAZA, mu: 0.22, g: 900 });

const pana = (h, s = 1) => `<path class="rampa-lemn" d="M${-160 * s} 0 V${-h * s} H0 L${BAZA * s} 0Z"/><path class="scanduri" d="M${-120 * s} ${-h * s + 8} V-6 M${-60 * s} ${-h * s + 8} V-6 M0 ${-h * s + 8} V-6"/>`;
const GARAJ_SPATE = `<rect class="garaj-spate" x="-104" y="-112" width="208" height="112"/>`;
const GARAJ_FATA = `<path class="garaj" d="M-122 -118 H122 V0 H98 V-92 H-98 V0 H-122Z"/><path class="garaj-acoperis" d="M-142 -112 L0 -178 L142 -112Z"/><circle class="disc" cy="-134" r="15"/>`;
const steag = (h) => `<path class="bat" d="M0 0V-96"/><path class="fanion" d="M0 -98H76V-46H0Z"/><g transform="translate(34 -52) scale(.17)">${pana(h)}</g>`;
const BUTON = `<g id="pedala"><rect class="umbra" x="-150" y="-60" width="300" height="136" rx="40"/><rect class="verde" x="-150" y="-70" width="300" height="136" rx="40"/><path class="sageata" d="M-22 -36 L36 -2 L-22 32Z"/></g>`;

// Cele trei rampe una sub alta; bara portocalie arată cât de sus și cât de departe.
const BENZI = [[80, 176], [130, 372], [180, 620]];
const CURSA = `<g id="cursa"><rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/>${BENZI.map(([h, y]) => `
  <rect class="drum" x="-2000" y="${y}" width="5200" height="26"/><g transform="translate(120 ${y}) scale(.85)" data-h="${h}">
    <g transform="translate(${VARF} 0)">${pana(h)}<path class="bara-sus" d="M-130 -6V${-h + 6}"/></g>
    <path class="bara-departe" d="M${JOS} 16H${JOS}"/><g class="alearga"><g transform="scale(${SCARA})">${MASINA_MICA}</g></g></g>`).join('')}</g>`;

let indiciu = null;

export default {
  id: 'rampa',
  replici: ['rampa-cere', 'rampa-porneste', 'rampa-scurt', 'rampa-lung', 'rampa-bine', 'rampa-cursa', 'rampa-gata'],

  urmatorul(loc) {
    const runda = (loc?.runda ?? 0) + 1;
    return runda < RUNDE.length ? { runda } : null;
  },

  porneste(svg, { voce, gata, loc, salveaza }) {
    let runda = loc?.runda ?? 0, stare = 'asteapta', lista = [], aleasa = null, tinta = 0;
    const poz = { x: -160, h: 0, grade: 0 };
    svg.innerHTML = `${FUNDAL}${TAVI.map((x) => `<rect class="tava" x="${x - 104}" y="${TAVA_Y - 76}" width="208" height="164" rx="26"/>`).join('')}
      <g id="garaj-spate">${GARAJ_SPATE}</g><g id="steaguri"></g><g id="rampa"></g><g id="mica">${MASINA}</g><g id="garaj-fata">${GARAJ_FATA}</g>
      ${BUTON}<g id="rampele"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    $('#osii').style.display = $('#mirat').style.display = 'none';
    for (const id of ['#roata-spate', '#roata-fata']) $(id).innerHTML = desenRoata('rotunda');
    gsap.set('#pedala', { x: MIJLOC, y: TAVA_Y, autoAlpha: 0 });
    gsap.set('#mana', { autoAlpha: 0 });
    atingeri(svg, { activ: () => stare === 'alege' || stare === 'pornire', mica: true });

    const sol = (x) => DRUM - (x <= VARF ? poz.h : x >= JOS ? 0 : (poz.h * (JOS - x)) / BAZA);
    function aseaza() {
      const s = sol(poz.x - AX), f = sol(poz.x + AX);
      const rot = (Math.atan2(f - s, 2 * AX) * 180) / Math.PI;
      $('#masina').setAttribute('transform', `translate(${poz.x} ${(s + f) / 2 - RAZA}) rotate(${rot}) scale(${SCARA})`);
      $('#roata-spate').setAttribute('transform', `translate(-150 0) rotate(${poz.grade})`);
      $('#roata-fata').setAttribute('transform', `translate(150 0) rotate(${poz.grade})`);
      $('#rampa').innerHTML = poz.h > 1 ? `<g transform="translate(${VARF} ${DRUM})">${pana(poz.h)}</g>` : '';
    }
    function mergi(x, altele) {
      const x0 = poz.x, g0 = poz.grade;
      return gsap.to(poz, { x, ...altele, onUpdate() { poz.grade = g0 + (((poz.x - x0) / RAZA) * 180) / Math.PI; aseaza(); } });
    }

    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: ascundeMana,
      arata: () => {
        if (stare === 'pornire') arataMana({ x: MIJLOC, y: TAVA_Y });
        else arataMana(lista[Math.floor(Math.random() * 3)].acasa, { x: 170, y: DRUM - 40 });
      },
    });
    svg.onpointerdown = () => indiciu.atins();

    function cere(id) {
      stare = 'alege';
      voce.spune(id);
      indiciu.asteapta();
    }

    function incepe() {
      salveaza({ runda });
      tinta = JOS + proba(INALTIMI[RUNDE[runda]]).distanta;
      $('#steaguri').replaceChildren();
      for (const id of ['#garaj-spate', '#garaj-fata']) gsap.fromTo(id, { x: tinta, y: DRUM, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
      const ordine = amesteca(INALTIMI);
      $('#rampele').innerHTML = ordine.map((h) => `<g class="piesa" data-h="${h}"><rect class="atins" x="-104" y="-76" width="208" height="164"/><g transform="translate(-10 62)">${pana(h, 0.52)}</g></g>`).join('');
      lista = [...$('#rampele').children].map((el, i) => ({ el, h: ordine[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
      piese(svg, lista, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < DRUM + 20, pus: monteaza });
      Object.assign(poz, { x: -160, h: 0 });
      mergi(VARF, { duration: 1, ease: 'power2.out', onComplete: () => { apar(lista); cere('rampa-cere'); } });
    }

    // Rampa se ridică sub mașină.
    function monteaza(p) {
      stare = 'montare';
      indiciu.opreste();
      aleasa = p.h;
      gsap.timeline()
        .to(p.el, { x: VARF + 20, y: DRUM - 40, duration: 0.3, ease: 'power2.out' })
        .to(lista.map((q) => q.el), { autoAlpha: 0, duration: 0.2 })
        .call(sunet.prinde)
        .to(poz, { h: p.h, duration: 0.7, ease: 'back.out(1.4)', onUpdate: aseaza })
        .to('#pedala', { autoAlpha: 1, duration: 0.2 })
        .call(() => { stare = 'pornire'; voce.spune('rampa-porneste'); indiciu.asteapta(); });
    }

    function pleaca() {
      if (stare !== 'pornire') return;
      stare = 'merge';
      indiciu.opreste();
      gsap.to('#pedala', { autoAlpha: 0, duration: 0.2 });
      sunet.vruum();
      const c = proba(aleasa), m = { t: 0 };
      gsap.to(m, {
        t: c.timp, duration: c.timp, ease: 'none',
        onUpdate() { poz.x = VARF + c.la(m.t); poz.grade = (((poz.x - VARF) / RAZA) * 180) / Math.PI; aseaza(); sunet.bucla('rulare', Math.sin((Math.PI * m.t) / c.timp)); },
        onComplete: aOprit,
      });
    }

    function aOprit() {
      if (aleasa === INALTIMI[RUNDE[runda]]) {
        sunet.claxon();
        voce.spune('rampa-bine', false);
        gsap.fromTo('#sapca', { y: 0 }, { y: -40, duration: 0.25, yoyo: true, repeat: 3, ease: 'power2.out' });
        gsap.delayedCall(2.4, runda === RUNDE.length - 1 ? cursa : maiDeparte);
        return;
      }
      // Steagul arată până unde a dus-o rampa asta, ca să poată compara.
      const id = poz.x < tinta ? 'rampa-scurt' : 'rampa-lung';
      if (!$(`#steaguri [data-h="${aleasa}"]`)) {
        $('#steaguri').insertAdjacentHTML('beforeend', `<g data-h="${aleasa}" transform="translate(${poz.x} ${DRUM})"><g>${steag(aleasa)}</g></g>`);
        gsap.from($('#steaguri').lastElementChild.firstElementChild, { scaleY: 0, transformOrigin: '0% 100%', duration: 0.4, ease: 'back.out(2)' });
      }
      sunet.buf();
      voce.spune(id);
      gsap.delayedCall(1.6, () => {
        gsap.to(poz, { h: 0, duration: 0.4, onUpdate: aseaza });
        mergi(VARF, {
          duration: 1.3, ease: 'power2.inOut', delay: 0.4,
          onComplete() {
            lista.forEach((p) => gsap.set(p.el, { ...p.acasa, scale: 1 }));
            gsap.to(lista.map((p) => p.el), { autoAlpha: 1, duration: 0.25 });
            stare = 'alege';
            indiciu.asteapta();
          },
        });
      });
    }

    function maiDeparte() {
      sunet.vruum();
      gsap.to(poz, { h: 0, duration: 0.4 });
      mergi(1500, {
        duration: 1.4, ease: 'power2.in',
        onComplete() { runda++; incepe(); },
      });
    }

    // Explicația de la final: toate trei pornesc deodată.
    function cursa() {
      stare = 'cursa';
      svg.insertAdjacentHTML('beforeend', CURSA);
      gsap.from('#cursa', { autoAlpha: 0, duration: 0.4 });
      voce.spune('rampa-cursa', false);
      const benzi = BENZI.map(([h]) => ({ c: proba(h), h, el: $(`#cursa [data-h="${h}"]`) }));
      const arata = ({ el, h }, x) => {
        const sol = (q) => -(q <= VARF ? h : q >= JOS ? 0 : (h * (JOS - q)) / BAZA), s = sol(x - AX), f = sol(x + AX);
        el.querySelector('.alearga').setAttribute('transform', `translate(${x} ${(s + f) / 2 - RAZA}) rotate(${(Math.atan2(f - s, 2 * AX) * 180) / Math.PI})`);
        el.querySelectorAll('.roata').forEach((r) => r.setAttribute('transform', `rotate(${(((x - VARF) / RAZA) * 180) / Math.PI})`));
        el.querySelector('.bara-departe').setAttribute('d', `M${JOS} 16H${Math.max(JOS, x)}`);
      };
      benzi.forEach((b) => arata(b, VARF));
      gsap.fromTo('#cursa .bara-sus', { opacity: 0.2 }, { opacity: 1, duration: 0.35, repeat: 3, yoyo: true, delay: 0.6 });
      const m = { t: 0 }, timp = benzi.at(-1).c.timp;
      gsap.to(m, {
        t: timp, duration: timp, ease: 'none', delay: 2.6,
        onStart: sunet.lemn,
        onUpdate() { benzi.forEach((b) => arata(b, VARF + b.c.la(m.t))); sunet.bucla('rulare', Math.sin((Math.PI * m.t) / timp)); },
        onComplete() {
          sunet.claxon();
          voce.spune('rampa-gata', false);
          gsap.fromTo('#cursa .bara-sus, #cursa .bara-departe', { opacity: 1 }, { opacity: 0.35, duration: 0.35, repeat: 5, yoyo: true });
          gsap.delayedCall(4, gata);
          $('#cursa').addEventListener('pointerup', gata, { once: true });
        },
      });
    }

    $('#pedala').addEventListener('pointerdown', pleaca);
    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'alege') monteaza(lista.find((p) => p.h === INALTIMI[RUNDE[runda]]));
      else pleaca();
    };
    incepe();
  },

  opreste() { indiciu?.opreste(); },
};
