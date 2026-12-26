// „Proba pe rampă”: cu cât rampa e mai înaltă, cu atât mașina merge mai departe. Trebuie oprită în garaj.
import { amesteca } from '../logica.js';
import { RUNDE, VARF, BAZA, JOS, SCARA, AX, RAZA, proba, oprire } from '../rampe.js';
import { pana, petic, rampaCuDrum, GARAJ_SPATE, GARAJ_FATA, SUPRAFATA } from '../desen-rampa.js';
import * as probe from '../rampa-probe.js';
import { peDrum, rulat } from '../roata.js';
import { MANA, FUNDAL, DRUM } from '../desen.js';
import { MASINA, MASINA_MICA, desenRoata } from './roti.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataUna, ascundeMana } from '../mana.js';
import { atingeri, sapcaZboara } from '../viu.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';
import { deAles } from '../alegere.js';

const TAVI = [270, 566, 862], TAVA_Y = 632;

// Rampa înaltă de h, apoi drumul drept.
const panta = (h) => (x) => (x <= VARF ? h : x >= JOS ? 0 : (h * (JOS - x)) / BAZA);
const GRADE = 180 / Math.PI;
const cheie = (p) => `${p.h}-${p.drum}`;
const steag = (p, { alegeDrumul, amandoua }) => `<path class="bat" d="M0 0V-96"/><path class="fanion" d="M0 -98H76V-46H0Z"/>${amandoua ? `<g transform="translate(38 -55) scale(.38 .13)">${petic(p.drum)}</g><g transform="translate(34 -64) scale(.17)">${pana(p.h)}</g>` : alegeDrumul ? `<g transform="translate(38 -74) scale(.38)">${petic(p.drum)}</g>` : `<g transform="translate(34 -52) scale(.17)">${pana(p.h)}</g>`}`;

// Cele trei rampe una sub alta; bara portocalie arată cât de sus și cât de departe.
const BENZI = [[80, 176], [130, 372], [180, 620]];
const CURSA = `<g id="cursa"><rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/>${BENZI.map(([h, y]) => `
  <rect class="drum" x="-2000" y="${y}" width="5200" height="26"/><g transform="translate(120 ${y}) scale(.85)" data-h="${h}">
    <g transform="translate(${VARF} 0)">${pana(h)}<path class="bara-sus" d="M-130 -6V${-h + 6}"/></g>
    <path class="bara-departe" d="M${JOS} 16H${JOS}"/><g class="alearga"><g transform="scale(${SCARA})">${MASINA_MICA}</g></g></g>`).join('')}</g>`;

let indiciu = null;

export default {
  id: 'rampa',
  runde: RUNDE.length,
  replici: ['rampa-cere', 'rampa-gheata', 'rampa-nisip', 'rampa-drum', 'rampa-aluneca', 'rampa-scurt', 'rampa-lung', 'rampa-scurt-drum', 'rampa-lung-drum', 'rampa-bine', 'rampa-cursa', 'rampa-gata',
    'rampa-amandoua', 'rampa-ridica', 'rampa-steag', 'rampa-incarca', 'rampa-plina', 'rampa-deal', 'rampa-inapoi', 'rampa-sari', 'rampa-sari-steag', 'rampa-pleosc'],

  porneste(svg, { voce, gata, runda }) {
    const cer = RUNDE[runda];
    if (cer.fel) { this.pas = probe.porneste(svg, { voce, gata, cer }); return; }
    const buna = cer.piese[cer.buna], tinta = oprire(buna);
    let stare = 'asteapta', lista = [], aleasa = null;
    const poz = { x: -160, h: 0, grade: [0, 0] }; // cât s-a rotit fiecare roată: spate, față
    let stat = null;
    svg.innerHTML = `${FUNDAL}${SUPRAFATA}${TAVI.map((x) => `<rect class="tava" x="${x - 104}" y="${TAVA_Y - 76}" width="208" height="164" rx="26"/>`).join('')}
      <g id="garaj-spate">${GARAJ_SPATE}</g><g id="steaguri"></g><g id="rampa"></g><g id="mica">${MASINA}</g><g id="garaj-fata">${GARAJ_FATA}</g>
      <g id="rampele"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    $('#osii').style.display = $('#mirat').style.display = 'none';
    for (const id of ['#roata-spate', '#roata-fata']) $(id).innerHTML = desenRoata('rotunda');
    gsap.set('#mana', { autoAlpha: 0 });
    atingeri(svg, { activ: () => stare === 'alege', mica: true });

    const drumul = (d) => { $('#suprafata').setAttribute('class', `suprafata ${d}`); };
    drumul(cer.alegeDrumul || cer.amandoua ? 'normal' : buna.drum);

    function aseaza() {
      const p = peDrum(panta(poz.h), poz.x, AX, RAZA), rot = -p.unghi * GRADE;
      if (stat && stat.x !== poz.x) poz.grade = poz.grade.map((g, i) => g + (rulat(stat.roti[i], p.roti[i]) / RAZA) * GRADE);
      stat = { x: poz.x, roti: p.roti };
      $('#masina').setAttribute('transform', `translate(${poz.x} ${DRUM - p.y}) rotate(${rot}) scale(${SCARA})`);
      $('#roata-spate').setAttribute('transform', `translate(-150 0) rotate(${poz.grade[0] - rot})`);
      $('#roata-fata').setAttribute('transform', `translate(150 0) rotate(${poz.grade[1] - rot})`);
      $('#rampa').innerHTML = poz.h > 1 ? `<g transform="translate(${VARF} ${DRUM})">${pana(poz.h)}</g>` : '';
    }
    function mergi(x, altele) {
      return gsap.to(poz, { x, ...altele, onUpdate: aseaza });
    }

    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: ascundeMana,
      arata: () => arataUna(lista.map((p) => p.acasa), { x: 170, y: DRUM - 40 }),
    });
    svg.onpointerdown = () => indiciu.atins();

    function cere(id) {
      stare = 'alege';
      voce.spune(id);
      indiciu.asteapta();
    }

    function incepe() {
      for (const id of ['#garaj-spate', '#garaj-fata']) gsap.fromTo(id, { x: tinta, y: DRUM, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 });
      const ordine = amesteca(cer.piese);
      $('#rampele').innerHTML = ordine.map((p) => `<g class="piesa" data-h="${p.h}"><rect class="atins" x="-104" y="-76" width="208" height="164"/>${cer.amandoua ? rampaCuDrum(p) : cer.alegeDrumul ? petic(p.drum) : `<g transform="translate(-10 62)">${pana(p.h, 0.52)}</g>`}</g>`).join('');
      lista = [...$('#rampele').children].map((el, i) => ({ el, ...ordine[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
      gsap.set(lista.map((p) => p.el), { autoAlpha: 0 }); // până vin pe tăvi
      piese(svg, lista, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < DRUM + 20, pus: monteaza });
      // Când alegi drumul, rampa e deja pusă.
      if (cer.alegeDrumul) gsap.to(poz, { h: buna.h, duration: 0.5, delay: 1 });
      mergi(VARF, { duration: 1.6, ease: 'power2.out', onComplete: () => { apar(lista); cere(cer.amandoua ? 'rampa-amandoua' : cer.alegeDrumul ? 'rampa-drum' : buna.drum === 'normal' ? 'rampa-cere' : `rampa-${buna.drum}`); } });
    }

    // Rampa se ridică sub mașină.
    function monteaza(p) {
      stare = 'montare';
      indiciu.opreste();
      aleasa = p;
      gsap.timeline()
        .to(p.el, { x: VARF + 20, y: DRUM - 40, duration: 0.3, ease: 'power2.out' })
        .to(lista.map((q) => q.el), { autoAlpha: 0, duration: 0.2 })
        .call(() => { sunet.prinde(); drumul(p.drum); })
        .to(poz, { h: p.h, duration: 0.7, ease: 'back.out(1.4)', onUpdate: aseaza })
        .call(pleaca, null, '+=0.4');
    }

    function pleaca() {
      stare = 'merge';
      if (aleasa.drum === 'gheata') { sunet.sus(); gsap.delayedCall(1, () => voce.spune('rampa-aluneca', false)); } else sunet.vruum();
      const c = proba(aleasa.h, aleasa.drum), m = { t: 0 };
      gsap.to(m, {
        t: c.timp, duration: c.timp, ease: 'none',
        onUpdate() { poz.x = VARF + c.la(m.t); aseaza(); sunet.bucla('rulare', Math.sin((Math.PI * m.t) / c.timp)); },
        onComplete: aOprit,
      });
    }

    function aOprit() {
      if (cheie(aleasa) === cheie(buna)) {
        sunet.claxon();
        voce.spune('rampa-bine', false);
        sapcaZboara(svg, 0.3);
        if (cer.cursa) { raspunsBun(); gsap.delayedCall(2.1, cursa); return; }
        gsap.delayedCall(0.4, () => deAles(svg, { tinta: { x: tinta, y: DRUM - 90 } }, () => { rundaGata(svg, gata); gsap.delayedCall(1.7, pleacaAcasa); }));
        return;
      }
      // Steagul arată până unde a dus-o rampa asta, ca să poată compara.
      const id = (poz.x < tinta ? 'rampa-scurt' : 'rampa-lung') + (cer.alegeDrumul ? '-drum' : '');
      if (!$(`#steaguri [data-p="${cheie(aleasa)}"]`)) {
        $('#steaguri').insertAdjacentHTML('beforeend', `<g data-p="${cheie(aleasa)}" transform="translate(${poz.x} ${DRUM})"><g>${steag(aleasa, cer)}</g></g>`);
        gsap.from($('#steaguri').lastElementChild.firstElementChild, { scaleY: 0, transformOrigin: '0% 100%', duration: 0.4, ease: 'back.out(2)' });
      }
      // Cât a lipsit sau cât a trecut: o săgeată de la mașină la garaj.
      $('#steaguri').insertAdjacentHTML('beforebegin', `<path id="cat-lipseste" class="balon-lipsa" d="M${poz.x} ${DRUM - 90}Q${(poz.x + tinta) / 2} ${DRUM - 300} ${tinta} ${DRUM - 196}M${tinta - (poz.x < tinta ? 24 : -24)} ${DRUM - 222}L${tinta} ${DRUM - 196}L${tinta - (poz.x < tinta ? 32 : -32)} ${DRUM - 188}"/>`);
      gsap.from('#cat-lipseste', { opacity: 0, duration: 0.3, repeat: 2, yoyo: true });
      if (poz.x < tinta) sunet.jos(); else sunet.scrasnet();
      voce.spune(id, false);
      gsap.delayedCall(2.2, () => {
        $('#cat-lipseste')?.remove();
        if (cer.amandoua) drumul('normal');
        if (!cer.alegeDrumul) gsap.to(poz, { h: 0, duration: 0.4, onUpdate: aseaza });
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

    function pleacaAcasa() {
      sunet.vruum();
      mergi(1500, { duration: 1.4, ease: 'power2.in', onComplete: gata });
    }

    // Explicația de la final: toate trei pornesc deodată.
    function cursa() {
      stare = 'cursa';
      svg.insertAdjacentHTML('beforeend', CURSA);
      gsap.from('#cursa', { autoAlpha: 0, duration: 0.4 });
      voce.spune('rampa-cursa', false);
      const benzi = BENZI.map(([h]) => ({ c: proba(h), h, grade: [0, 0], el: $(`#cursa [data-h="${h}"]`) }));
      const arata = (b, x) => {
        const { el, h } = b, p = peDrum(panta(h), x, AX, RAZA), rot = -p.unghi * GRADE;
        if (b.roti) b.grade = b.grade.map((g, i) => g + (rulat(b.roti[i], p.roti[i]) / RAZA) * GRADE);
        b.roti = p.roti;
        el.querySelector('.alearga').setAttribute('transform', `translate(${x} ${-p.y}) rotate(${rot})`);
        el.querySelectorAll('.roata').forEach((r, i) => r.setAttribute('transform', `rotate(${b.grade[i] - rot})`));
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
          rundaGata(svg, gata);
          voce.spune('rampa-gata', false);
          gsap.fromTo('#cursa .bara-sus, #cursa .bara-departe', { opacity: 1 }, { opacity: 0.35, duration: 0.35, repeat: 5, yoyo: true });
          gsap.delayedCall(3, gata);
        },
      });
    }

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'alege') monteaza(lista.find((p) => cheie(p) === cheie(buna)));
    };
    incepe();
  },

  opreste() { indiciu?.opreste(); probe.opreste(); },
};
