// Roata dințată de la motor: mică urcă dealul, încet; mare merge repede pe drum drept, dar nu urcă.
import { DEAL, catUrca } from './cilindru.js';
import { amesteca } from './logica.js';
import { FUNDAL, MANA, DRUM } from './desen.js';
import { VACA } from './desen-drum.js';
import { MASINA, desenRoata } from './scene/roti.js';
import { piese, apar } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import { arataMana, ascundeMana } from './mana.js';
import { atingeri, sapcaZboara } from './viu.js';
import * as sunet from './sunet.js';
import { raspunsBun, rundaGata } from './sarbatoare.js';

export const REPLICI = ['motor-deal', 'motor-deal-nu', 'motor-deal-gata', 'motor-intrece', 'motor-vaca', 'motor-rapid-gata'];
const MARIMI = [18, 30, 44], SPATE = 44, TAVI = [270, 566, 862], TAVA_Y = 632;
const SCARA = 0.34, AX = 150 * SCARA, RAZA = 62 * SCARA, PLECARE = 200, FINIS = 930;
const LUPA = { x: 330, y: 170 };

const dintata = (r) => {
  const n = Math.round(r / 2.4), p = Array.from({ length: n * 4 }, (_, i) => { const a = (i * Math.PI) / (2 * n), k = i % 4 < 2 ? r + 4 : r - 3; return `${(k * Math.cos(a)).toFixed(1)},${(k * Math.sin(a)).toFixed(1)}`; });
  return `<polygon class="pinion" points="${p.join(' ')}"/><circle class="butuc" r="${Math.max(5, r / 5)}"/>`;
};
const lant = (x1, r1, x2, r2) => `<path class="lant" d="M${x1} ${-r1 - 4}L${x2} ${-r2 - 4}M${x1} ${r1 + 4}L${x2} ${r2 + 4}"/>`;
const COAMA = Array.from({ length: 41 }, (_, i) => { const f = i / 40; return `L${DEAL.x0 + f * (DEAL.x1 - DEAL.x0)} ${DRUM - (DEAL.urca * (1 - Math.cos(Math.PI * f))) / 2}`; }).join('');
const DEALUL = `<g id="deal"><path class="deal-verde" d="M${DEAL.x0} ${DRUM}${COAMA}H3200V${DRUM + 44}H${DEAL.x0}Z"/><path class="deal-drum" d="M${DEAL.x0} ${DRUM + 7}${COAMA.replace(/ ([\d.]+)/g, (_, y) => ` ${+y + 7}`)}H3200"/></g>`;
const STEAG = '<path class="bat" d="M0 0V-110"/><path class="fanion" d="M0 -112H70L52 -86L70 -60H0Z"/><path fill="#23404a" d="M8 -104H28V-86H8ZM28 -86H48V-68H28Z"/>';

let indiciu = null;
export const opreste = () => indiciu?.opreste();

export function porneste(svg, { voce, gata }) {
  svg.innerHTML = `${FUNDAL}${DEALUL}<g id="steag">${STEAG}</g>
    <g transform="translate(${LUPA.x} ${LUPA.y})"><circle class="lupa-fond" r="112"/><g id="transmisia"></g><circle class="lupa-rama" r="112"/></g>
    ${TAVI.map((x) => `<rect class="tava" x="${x - 104}" y="${TAVA_Y - 76}" width="208" height="164" rx="26"/>`).join('')}
    <g id="vaca">${VACA}</g><g>${MASINA}</g><g id="piesele"></g>${MANA}`;
  const $ = (s) => svg.querySelector(s);
  const poz = { x: -160, grade: 0 };
  let stare = 'asteapta', eDeal = true, lista = [], aleasa = MARIMI[1];

  $('#osii').style.display = $('#mirat').style.display = 'none';
  for (const id of ['#roata-spate', '#roata-fata']) $(id).innerHTML = desenRoata('rotunda');
  gsap.set(['#mana', '#vaca'], { autoAlpha: 0 });
  gsap.set('#steag', { x: FINIS, y: DRUM - DEAL.urca });
  atingeri(svg, { activ: () => stare === 'alege', mica: true });

  function sol(x) {
    if (!eDeal) return DRUM;
    const f = Math.max(0, Math.min(1, (x - DEAL.x0) / (DEAL.x1 - DEAL.x0)));
    return DRUM - (DEAL.urca * (1 - Math.cos(Math.PI * f))) / 2;
  }
  function aseaza() {
    const s = sol(poz.x - AX), f = sol(poz.x + AX);
    $('#masina').setAttribute('transform', `translate(${poz.x} ${(s + f) / 2 - RAZA}) rotate(${(Math.atan2(f - s, 2 * AX) * 180) / Math.PI}) scale(${SCARA})`);
    for (const [id, x] of [['#roata-spate', -150], ['#roata-fata', 150]]) $(id).setAttribute('transform', `translate(${x} 0) rotate(${poz.grade})`);
    // Lanțul leagă roțile dințate: cea mică se învârte de mai multe ori la o tură a celei mari.
    $('#tm')?.setAttribute('transform', `translate(-52 0) rotate(${(poz.grade * SPATE) / aleasa / 3})`);
    $('#ts')?.setAttribute('transform', `translate(48 0) rotate(${poz.grade / 3})`);
  }
  function transmisia(r) {
    aleasa = r;
    $('#transmisia').innerHTML = `${lant(-52, r, 48, SPATE)}<g id="tm">${dintata(r)}</g><g id="ts">${dintata(SPATE)}</g>`;
    aseaza();
  }
  function mergi(x, altele, motor = 0.5) {
    const x0 = poz.x, g0 = poz.grade;
    return gsap.to(poz, { x, ...altele, onUpdate() { poz.grade = g0 + (((poz.x - x0) / RAZA) * 180) / Math.PI; aseaza(); if (motor) sunet.bucla('motor', motor); } });
  }

  function cere(id) { stare = 'alege'; voce.spune(id); indiciu.asteapta(); }
  function ofera(id) {
    const ordine = amesteca(MARIMI);
    $('#piesele').innerHTML = ordine.map((r) => `<g class="piesa" data-r="${r}"><rect class="atins" x="-104" y="-76" width="208" height="164"/><g transform="translate(0 6) scale(1.45)">${dintata(r)}</g></g>`).join('');
    lista = [...$('#piesele').children].map((el, i) => ({ el, r: ordine[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
    piese(svg, lista, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < DRUM + 20, pus: monteaza });
    apar(lista);
    cere(id);
  }
  function monteaza(p) {
    stare = 'merge';
    indiciu.opreste();
    gsap.timeline()
      .to(p.el, { x: LUPA.x - 52, y: LUPA.y, scale: 0.7, duration: 0.4, ease: 'power2.out' })
      .to(lista.map((q) => q.el), { autoAlpha: 0, duration: 0.2 })
      .call(() => { sunet.prinde(); transmisia(p.r); })
      .call(() => (eDeal ? urca(p.r) : intrece(p.r)), null, '+=0.5');
  }
  function dinNou(id) {
    voce.spune(id, false);
    sapcaZboara(svg);
    gsap.delayedCall(2.4, () => {
      lista.forEach((p) => gsap.set(p.el, { ...p.acasa, scale: 1 }));
      gsap.to(lista.map((p) => p.el), { autoAlpha: 1, duration: 0.25 });
      stare = 'alege';
      indiciu.asteapta();
    });
  }

  function urca(r) {
    const f = catUrca(r), pana = f === 1 ? FINIS - 60 : DEAL.x0 + f * (DEAL.x1 - DEAL.x0) - AX;
    sunet.vruum();
    if (f === 1) {
      mergi(pana, { duration: 5, ease: 'power1.inOut', onComplete() { raspunsBun(svg, { x: poz.x, y: sol(poz.x) - 120 }); voce.spune('motor-deal-gata', false); sapcaZboara(svg); gsap.delayedCall(3, drumDrept); } }, 0.9);
      return;
    }
    // Se oprește unde panta o învinge, tremură și alunecă înapoi.
    mergi(pana, {
      duration: 1.6, ease: 'power2.out',
      onComplete() {
        sunet.nuPorneste();
        gsap.fromTo(poz, { x: pana - 3 }, { x: pana + 3, duration: 0.07, repeat: 9, yoyo: true, onUpdate: aseaza, onComplete() { sunet.jos(); mergi(PLECARE, { duration: 1.1, ease: 'power2.in', onComplete: () => { sunet.boing(); dinNou('motor-deal-nu'); } }, 0); } });
      },
    });
  }

  function drumDrept() {
    mergi(1500, {
      duration: 1.2, ease: 'power2.in',
      onComplete() {
        eDeal = false;
        $('#deal').style.display = 'none';
        $('#transmisia').replaceChildren();
        gsap.set('#steag', { y: DRUM });
        poz.x = -160;
        gsap.set('#vaca', { x: -160, y: DRUM - 46, scale: 1.1 });
        gsap.to('#vaca', { autoAlpha: 1, duration: 0.2 });
        gsap.to('#vaca', { x: PLECARE - 120, duration: 1.4, onComplete: sunet.vaca });
        mergi(PLECARE, { duration: 1.4, ease: 'power2.out', onComplete: () => gsap.delayedCall(0.6, () => ofera('motor-intrece')) });
      },
    });
  }
  // Viteza mașinii e pe măsura roții dințate; vaca aleargă la fel de fiecare dată.
  function intrece(r) {
    const drum = FINIS - PLECARE, timpMasina = 88 / r, timpVaca = 2.6, castiga = timpMasina < timpVaca;
    sunet.vruum();
    if (castiga) sunet.scrasnet();
    gsap.to('#vaca', { x: FINIS - 40 + (castiga ? 0 : 110), duration: timpVaca, ease: 'none' });
    gsap.to('#vaca', { y: DRUM - 74, duration: 0.16, repeat: Math.floor(timpVaca / 0.16) | 1, yoyo: true, ease: 'power1.out' });
    mergi(FINIS + (castiga ? 60 : -90), {
      duration: castiga ? timpMasina : Math.max(timpMasina * ((drum - 90) / drum), timpVaca + 0.3), ease: 'none',
      onComplete() {
        if (castiga) {
          rundaGata(svg, gata);
          voce.spune('motor-rapid-gata', false);
          sapcaZboara(svg);
          gsap.delayedCall(3.4, gata);
          return;
        }
        sunet.vaca();
        gsap.fromTo('#vaca', { rotation: -10, transformOrigin: '50% 90%' }, { rotation: 10, duration: 0.15, repeat: 9, yoyo: true, onComplete: () => gsap.set('#vaca', { rotation: 0 }) });
        gsap.delayedCall(1.6, () => {
          gsap.to('#vaca', { x: PLECARE - 120, duration: 1 });
          mergi(PLECARE, { duration: 1, ease: 'power2.inOut' }, 0);
        });
        dinNou('motor-vaca');
      },
    }, r / 44);
  }

  indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata: () => arataMana(lista[Math.floor(Math.random() * 3)].acasa, LUPA),
  });
  svg.onpointerdown = () => indiciu.atins();
  mergi(PLECARE, { duration: 1.4, ease: 'power2.out', onComplete: () => ofera('motor-deal') });
  return () => { if (stare === 'alege') monteaza(lista.find((p) => p.r === (eDeal ? 18 : 44))); };
}
