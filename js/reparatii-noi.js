// Cele patru defecte de la runda a noua încolo: ce se vede pe mașină, piesa de pe tavă și reparația făcută cu mâna.
// Reparațiile primesc același k și întorc același { arata, pas } ca în reparatii.js.
import { gest } from './atinge.js';
import { arataMana } from './mana.js';
import { rotit, unghiDeget } from './cilindru.js';
import { curge } from './explica.js';
import { LAMA, unghiLama, alaltCapat, strans, conturCurea } from './defecte.js';
import * as sunet from './sunet.js';

const PIVOT = 92; // axul ștergătorului, sub mijlocul lupei
const linie = (puncte) => `M${puncte.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
const hexagon = (r) => linie(Array.from({ length: 6 }, (_, i) => [r * Math.cos((i * Math.PI) / 3), r * Math.sin((i * Math.PI) / 3)]));
const picatura = (s, clasa) => `<path class="${clasa}" d="M0 ${-14 * s}Q${12 * s} ${2 * s} 0 ${10 * s}Q${-12 * s} ${2 * s} 0 ${-14 * s}Z"/>`;

export const STERGATOR = '<path class="lama-brat" d="M34 58L0 -8"/><path class="lama-metal" d="M-64 26L58 -46"/><path class="lama-cauciuc" d="M-68 36L62 -41"/><circle class="surub-mare" cx="34" cy="58" r="11"/><circle class="surub-mare" cy="-10" r="7"/>';
export const CHEIE = `<path class="cheie-coada" d="M-26 14L66 -44"/><path class="cap-cheie" fill-rule="evenodd" d="M-66 22A34 34 0 1 1 2 22A34 34 0 1 1 -66 22ZM-14 22L-23 7H-41L-50 22L-41 37H-23Z"/><path class="dop-filet" d="M30 34H58V60H30Z"/><path class="motor-linii" d="M30 43H58M30 52H58"/><rect class="dop" x="20" y="14" width="48" height="22" rx="4"/>`;
export const ARZATOR = '<path class="arzator-teava" d="M8 12L34 48"/><path class="arzator-corp" d="M34 48L66 92"/><path class="flacara-sudura" d="M10 14Q-16 4 -8 -14Q2 -6 18 4Z"/><path class="flacara-miez" d="M9 11Q-3 5 -3 -5Q5 1 13 6Z"/>';
const forma = (dx, dy, r) => `M${-dx} ${-r + dy}H${dx}A${r} ${r} 0 0 1 ${dx} ${r + dy}H${-dx}A${r} ${r} 0 0 1 ${-dx} ${-r + dy}Z`;
export const CUREA = `<path class="curea" d="${forma(38, 0, 32)}"/><path class="curea-dinti" d="${forma(38, 0, 32)}"/>`;
export const TOBA = '<path class="teava-toba" d="M44 2H78M-76 -6H-44M-76 12H-44"/><path class="teava-gura" d="M-78 -13V1M-78 5V19"/><rect class="toba" x="-52" y="-28" width="100" height="62" rx="20"/><path class="toba-luciu" d="M-34 -14H30"/><path class="toba-dunga" d="M-28 -27V33M24 -27V33"/>';

// Sub mașină, în spatele roților: toba, la spate, și rezervorul de ulei cu dopul lui, lângă roata din dreapta-spate, ca la 911-le vechi.
const SUB_MASINA = `<g id="toba"><path class="teava-toba" d="M-280 22H-250M-204 18H-160"/><path class="teava-gura" d="M-281 15V29"/><rect class="toba" x="-262" y="2" width="66" height="34" rx="12"/><path class="toba-dunga" d="M-246 3V35M-212 3V35"/>
    <path id="spartura" class="spartura" d="M-240 36L-236 24L-228 29L-224 18L-217 28L-212 25L-214 35Z"/></g>
  <rect class="baie-ulei" x="-84" y="4" width="46" height="25" rx="5"/><g id="dop"><rect class="dop" x="-70" y="28" width="18" height="10" rx="2"/></g>`;
const SUB_CAPOTA = `<circle class="fulie" cx="-76" cy="72" r="16"/><circle class="fulie" cx="-72" cy="30" r="10"/><path id="cureluta" class="curea subtire"/>`;
const CUREA_BUNA = linie(conturCurea([{ x: -76, y: 72, r: 17 }, { x: -72, y: 30, r: 11 }]));
const CUREA_RUPTA = 'M-61 30Q-58 44 -66 50Q-52 62 -60 82Q-76 98 -92 80Q-98 66 -88 56Q-94 48 -84 40M-88 52L-98 48M-88 56L-98 60M-84 40L-92 32M-61 30L-54 24';

// Drumul văzut prin parbriz, de la volan: apa stă în felii, ca fiecare trecere să lase o urmă curată.
const FELII = 29, PAS = (2 * LAMA.capat) / FELII;
const polar = (r, u) => [r * Math.sin((u * Math.PI) / 180), PIVOT - r * Math.cos((u * Math.PI) / 180)];
const felie = (i) => { const a = -LAMA.capat + i * PAS, b = a + PAS; return linie([polar(26, a), polar(LAMA.lung, a), polar(LAMA.lung, b), polar(26, b)]); };
const STROPI = Array.from({ length: 36 }, (_, i) => ({ u: -54 + ((i * 41) % 109), r: 46 + ((i * 29) % 84), strat: 1 + (i % 3) }));
const SUS = [[-84, -46], [-52, -78], [-20, -66], [-6, -98], [22, -84], [50, -70], [82, -50], [-62, -50], [64, -92], [-34, -104], [106, -26], [-106, -22]];
export const LUPA_GEAM = ({ x, y }) => `<g id="lupa-geam"><path class="lupa-raza" d="M616 330L${x - 118} ${y - 44}L${x - 84} ${y + 94}Z"/><g transform="translate(${x} ${y})">
    <circle class="geam-cer" r="124"/><path class="geam-deal" d="M-122 18Q-70 -24 -14 12T122 18A124 124 0 0 1 -122 18Z"/><path class="drum" d="M-10 18H10L74 99H-74Z"/><path class="geam-dunga" d="M0 26V34M0 42V54M0 64V80"/>
    <g id="apa-geam"><g class="apa-sus">${SUS.map(([a, b]) => `<g transform="translate(${a} ${b})">${picatura(0.8, 'strop-apa')}</g>`).join('')}</g>
      ${Array.from({ length: FELII }, (_, i) => `<path class="apa-felie" d="${felie(i)}"/>`).join('')}
      ${STROPI.map(({ u, r }) => { const [a, b] = polar(r, u); return `<g class="strop-geam" transform="translate(${a.toFixed(1)} ${b.toFixed(1)})">${picatura(0.9, 'strop-apa')}</g>`; }).join('')}</g>
    <g id="lama" transform="translate(0 ${PIVOT}) rotate(${-LAMA.capat})"><path class="lama-brat" d="M0 0V-74"/><g id="lama-buna"><path class="lama-metal" d="M4 -40V-${LAMA.lung - 6}"/><path class="lama-cauciuc" d="M-3 -32V-${LAMA.lung}"/></g>
      <g id="lama-rupta" transform="translate(0 -74) rotate(150)"><path class="lama-cauciuc" d="M0 -6L4 -40L-6 -78"/><path class="lama-metal" d="M7 -8V-34"/></g><circle class="surub-mare" cy="-74" r="6"/></g>
    <path class="geam-bord" d="M-88 88A124 124 0 0 0 88 88Q0 74 -88 88Z"/><circle class="lupa-rama" r="126"/></g></g>`;

// Balta și fumul stau în locuri care nu se ating între ele: balta între roți, fumul în spate, jos, aburul sus.
export const BALTA = `<g id="balta"><path class="ulei" d="M352 519Q360 506 392 509Q420 502 452 507Q500 503 522 516Q534 527 500 531Q470 538 436 533Q392 540 372 531Q346 530 352 519Z"/><path class="ulei-luciu" d="M380 517Q410 510 446 514M466 526Q488 526 502 519"/></g>
  <g id="picuri">${`<g class="pic-ulei">${picatura(0.8, 'ulei')}</g>`.repeat(2)}</g><g id="fum">${'<circle class="fum-toba" r="21"/>'.repeat(5)}</g><path id="scartaie" class="scartaie" d="M226 356L208 348L212 336L192 330M222 376L202 376L200 364L178 366M226 396L208 402L204 392L184 402"/>`;

const PLOAIE = `<g class="ploaie">${Array.from({ length: 9 }, (_, i) => `<path d="M${50 + i * 28} 14l-7 26"/>`).join('')}</g>`;

// Pune pe scenă ce le trebuie defectelor noi și le știe semnele: `arata` strică, `repeta` se aude iar, `scoate` repară.
export function semneNoi(svg, { ploua }) {
  const $ = (s) => svg.querySelector(s), $$ = (s) => svg.querySelectorAll(s);
  $('#masina').insertAdjacentHTML('afterbegin', SUB_MASINA);
  $('#masina').insertAdjacentHTML('beforeend', `<g id="stropi">${[[70, -156], [84, -140], [90, -122], [104, -112], [114, -98]].map(([x, y]) => `<g transform="translate(${x} ${y})">${picatura(0.75, 'strop-apa')}</g>`).join('')}</g>`);
  $('#lupa .motor').insertAdjacentHTML('beforebegin', SUB_CAPOTA);
  $('#cureluta').setAttribute('d', CUREA_BUNA);
  gsap.set(['#balta', '#picuri', '.fum-toba', '#scartaie', '#lupa-geam', '#spartura', '#lama-rupta'], { autoAlpha: 0 });
  const ud = (da) => { $('#stropi').style.display = $('#apa-geam').style.display = da ? '' : 'none'; };
  ud(ploua);
  if (ploua) {
    $('#ferestre').classList.add('ploua');
    $('#lupa-geam').classList.add('ploua');
    $$('#ferestre > g').forEach((g) => g.querySelector('.cercevea').insertAdjacentHTML('beforebegin', PLOAIE));
    $$('.ploaie path').forEach((el, i) => gsap.to(el, { keyframes: { y: [0, 118], x: [0, -30], opacity: [0, 0.9, 0.9, 0] }, duration: 0.65, ease: 'none', repeat: -1, delay: ((i * 37) % 65) / 100 }));
  }
  const lamaRupta = (da) => { gsap.set('#lama-rupta', { autoAlpha: da ? 1 : 0 }); gsap.set('#lama-buna', { autoAlpha: da ? 0 : 1 }); };
  const zdrancane = () => { for (const i of [0, 0.35, 0.7, 1.05]) gsap.delayedCall(i, i % 0.7 ? sunet.poc : sunet.pufait); const m = { t: 0 }; gsap.to(m, { t: 1, duration: 1.4, onUpdate: () => sunet.bucla('motor', 0.55 + 0.45 * Math.abs(Math.sin(m.t * 22))) }); };
  const scartaie = () => { for (const i of [0, 0.4, 0.8]) gsap.delayedCall(i, sunet.scartie); };
  return {
    stergator: {
      arata() { lamaRupta(true); sunet.pleosc(); },
      repeta: sunet.pleosc,
      pune() { lamaRupta(false); },
      scoate() { gsap.to('#stropi', { opacity: 0, duration: 0.4 }); },
      // La revizie, ștergătorul bun face o plimbare.
      merge() { const p = { u: -LAMA.capat }; gsap.to(p, { u: LAMA.capat, duration: 0.55, repeat: 1, yoyo: true, ease: 'sine.inOut', onUpdate: () => $('#lama').setAttribute('transform', `translate(0 ${PIVOT}) rotate(${p.u})`) }); },
    },
    ulei: {
      arata() {
        sunet.pleosc();
        gsap.set('#dop', { y: 5, rotation: 14, svgOrigin: '-61 28' });
        gsap.fromTo('#balta', { autoAlpha: 1, scale: 0.1, svgOrigin: '438 520' }, { scale: 1, duration: 1.4, ease: 'power2.out' });
        gsap.set('#picuri', { autoAlpha: 1 });
        $$('.pic-ulei').forEach((el, i) => gsap.fromTo(el, { x: 440, y: 486, opacity: 1 }, { y: 512, duration: 0.55, delay: i * 0.6, repeat: -1, repeatDelay: 0.65, ease: 'power2.in' }));
      },
      repeta: sunet.pleosc,
      pune() { gsap.to('#dop', { y: 0, rotation: 0, duration: 0.3 }); },
      scoate() { gsap.killTweensOf('.pic-ulei'); gsap.set(['#picuri', '#balta'], { autoAlpha: 0 }); },
    },
    curea: {
      arata() {
        scartaie();
        $('#cureluta').setAttribute('d', CUREA_RUPTA);
        gsap.fromTo('#cureluta', { x: -2 }, { x: 3, duration: 0.09, repeat: -1, yoyo: true });
        gsap.fromTo('#scartaie', { autoAlpha: 1, x: 5 }, { x: -5, duration: 0.12, repeat: -1, yoyo: true });
      },
      repeta: scartaie,
      pune() { gsap.killTweensOf(['#cureluta', '#scartaie']); gsap.to('#scartaie', { autoAlpha: 0, duration: 0.3 }); gsap.set('#cureluta', { x: 0, autoAlpha: 0 }); },
      scoate() { $('#cureluta').setAttribute('d', CUREA_BUNA); gsap.set('#cureluta', { x: 0, autoAlpha: 1 }); },
    },
    toba: {
      arata() {
        zdrancane();
        gsap.set('#spartura', { autoAlpha: 1 });
        gsap.fromTo('#toba', { rotation: 0, svgOrigin: '-190 16' }, { rotation: -13, duration: 0.6, ease: 'bounce.out', onComplete: () => gsap.to('#toba', { rotation: -10, duration: 0.11, repeat: -1, yoyo: true }) });
        $$('.fum-toba').forEach((el, i) => gsap.fromTo(el, { x: 214, y: 474, scale: 0.5, autoAlpha: 0.95, transformOrigin: '50% 50%' }, { x: 66 - (i % 2) * 26, y: 392 + (i % 3) * 14, scale: 2, autoAlpha: 0, duration: 1.7, delay: i * 0.34, repeat: -1, ease: 'power1.out' }));
      },
      repeta: zdrancane,
      pune() { gsap.killTweensOf('#toba'); gsap.to('#toba', { rotation: 0, duration: 0.3 }); gsap.set('#spartura', { autoAlpha: 0 }); },
      scoate() { gsap.killTweensOf('.fum-toba'); gsap.to('.fum-toba', { autoAlpha: 0, duration: 0.4 }); },
    },
  };
}

// Ștergătorul: lama urmează degetul; trei treceri de la un capăt la altul și drumul se vede.
function sterge({ svg, lucru, lupaGeam, activ, indemn, gata }) {
  const TRECERI = 3, ax = { x: lupaGeam.x, y: lupaGeam.y + PIVOT };
  lucru.innerHTML = `<circle id="zona" class="atins" cx="${lupaGeam.x}" cy="${lupaGeam.y}" r="150"/>`;
  const felii = [...svg.querySelectorAll('.apa-felie')], stropi = [...svg.querySelectorAll('.strop-geam')], lama = svg.querySelector('#lama');
  const p = { u: -LAMA.capat };
  let parte = -1, treceri = 0, inainte = p.u;
  function pune() {
    p.u = unghiLama(p.u);
    lama.setAttribute('transform', `translate(0 ${PIVOT}) rotate(${p.u})`);
    // Fiecare trecere ia o treime din apă, doar de unde a trecut lama.
    const a = Math.min(inainte, p.u), b = Math.max(inainte, p.u), ramas = Math.max(0, TRECERI - 1 - treceri);
    felii.forEach((f, i) => { const u = -LAMA.capat + (i + 0.5) * PAS; if (u >= a && u <= b) f.style.opacity = Math.min(f.style.opacity || 1, ramas / TRECERI); });
    stropi.forEach((s, i) => { if (STROPI[i].u >= a && STROPI[i].u <= b && STROPI[i].strat > ramas) s.style.display = 'none'; });
    inainte = p.u;
    if (treceri < TRECERI && alaltCapat(p.u, parte)) {
      parte = -parte;
      treceri++;
      indemn();
      sunet.frane();
      if (treceri === TRECERI) explica();
    }
  }
  function explica() {
    gsap.killTweensOf(p);
    // Merge singur, iar ploaia nu mai apucă să se adune.
    gsap.timeline({ onComplete: gata }).to(p, { u: LAMA.capat, duration: 0.15, onUpdate: pune })
      .to(p, { u: -LAMA.capat, duration: 0.55, repeat: 2, yoyo: true, ease: 'sine.inOut', onUpdate: pune, onRepeat: sunet.frane }, '+=0.15');
  }
  const singur = () => { if (treceri < TRECERI && !gsap.isTweening(p)) gsap.to(p, { u: -parte * LAMA.capat, duration: 0.5, ease: 'sine.inOut', onUpdate: pune }); };
  gest(svg, lucru.querySelector('#zona'), {
    activ: () => activ() && treceri < TRECERI,
    incepe: sunet.ia,
    misca: (q) => gsap.to(p, { u: unghiLama(rotit(0, unghiDeget(q, ax))), duration: 0.1, overwrite: true, onUpdate: pune }),
    atinge: singur,
  });
  const capat = (parteDe) => { const [x, y] = polar(100, parteDe * 52); return { x: lupaGeam.x + x, y: lupaGeam.y + y }; };
  return { arata: () => arataMana(capat(parte), capat(-parte)), pas: singur };
}

const MASA = '<rect class="lupa-fond masa" x="296" y="554" width="540" height="184" rx="28"/>';

// Dopul: cheia cu clichet trage în jos și strânge; în sus doar clănțăne. Cu fiecare tură curge mai puțin.
function strange({ svg, lucru, activ, indemn, gata }) {
  const C = { x: 430, y: 646 }, L = 214, CURSA = 25, TOTAL = 110;
  lucru.innerHTML = `${MASA}<rect class="baie-ulei mare" x="330" y="574" width="196" height="132" rx="20"/><ellipse id="urma-ulei" class="ulei" cx="${C.x}" cy="${C.y + 8}" rx="58" ry="52"/>
    <g id="curg">${`<g class="curg">${picatura(1.3, 'ulei')}</g>`.repeat(2)}</g>
    <g transform="translate(${C.x} ${C.y})"><g id="hexa"><path class="dop" d="${hexagon(30)}"/><path class="dop-semn" d="M0 0L22 0"/></g>
      <g id="cheia"><path class="cheie-coada mare" d="M44 0H${L}"/><path class="cheie-maner" d="M${L - 74} 0H${L}"/><path class="cap-cheie" fill-rule="evenodd" d="M-50 0A50 50 0 1 1 50 0A50 50 0 1 1 -50 0ZM${[0, 1, 2, 3, 4, 5].map((i) => `${(34 * Math.cos((i * Math.PI) / 3)).toFixed(1)} ${(-34 * Math.sin((i * Math.PI) / 3)).toFixed(1)}`).join('L')}Z"/></g></g>
    <path class="sageata-rotire" d="M${C.x + 238} 586Q${C.x + 268} 646 ${C.x + 238} 704M${C.x + 238} 704L${C.x + 266} 694M${C.x + 238} 704L${C.x + 236} 674"/>
    <rect id="zona" class="atins" x="296" y="528" width="540" height="216"/>`;
  const $ = (s) => lucru.querySelector(s);
  const p = { a: -CURSA };
  let facut = 0, inainte = p.a, dinte = 0, u0 = 0, gataStrans = false, singur = false;
  gsap.set('.curg', { x: C.x, y: C.y + 50 });
  gsap.utils.toArray('.curg').forEach((el, i) => gsap.fromTo(el, { y: C.y + 36, opacity: 1 }, { y: C.y + 78, opacity: 0.2, duration: 0.6, delay: i * 0.35, repeat: -1, ease: 'power2.in' }));
  function pune() {
    p.a = Math.max(-CURSA, Math.min(CURSA, p.a));
    $('#cheia').setAttribute('transform', `rotate(${p.a})`);
    facut = Math.min(TOTAL, facut + strans(inainte, p.a));
    inainte = p.a;
    $('#hexa').setAttribute('transform', `rotate(${facut})`);
    const k = 1 - facut / TOTAL;
    $('#curg').style.opacity = k;
    $('#urma-ulei').setAttribute('rx', 32 + 26 * k);
    $('#urma-ulei').setAttribute('ry', 30 + 22 * k);
    if (Math.floor(p.a / 9) !== dinte) { dinte = Math.floor(p.a / 9); sunet.clic(); }
    if (facut === TOTAL && !gataStrans) { gataStrans = true; explica(); }
  }
  function explica() {
    gsap.killTweensOf(p);
    $('.sageata-rotire').remove();
    sunet.prinde();
    gsap.killTweensOf('.pic-ulei');
    gsap.set('#picuri', { autoAlpha: 0 });
    // Nu mai curge; acum balta se șterge cu o cârpă.
    lucru.insertAdjacentHTML('beforeend', '<g id="carpa"><path class="carpa" d="M-38 -18Q-12 -30 14 -20Q36 -26 42 -6Q34 14 40 22Q12 30 -10 22Q-34 30 -44 12Q-34 0 -38 -18Z"/><path class="carpa-cute" d="M-22 -10Q0 -2 -8 14M10 -14Q22 0 12 14"/></g>');
    gsap.fromTo('#carpa', { x: 366, y: 516, autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, delay: 0.4 });
    gsap.timeline({ delay: 0.7, onComplete: gata }).call(sunet.frane).to('#carpa', { x: 520, duration: 0.45, ease: 'sine.inOut', repeat: 2, yoyo: true, onRepeat: sunet.frane })
      .to('#balta', { autoAlpha: 0, duration: 1.2 }, 0.1).to('#carpa', { autoAlpha: 0, duration: 0.25 });
  }
  const urca = (dupa) => gsap.to(p, { a: -CURSA, duration: 0.18, onUpdate: pune, onComplete: dupa });
  function trage() {
    if (gataStrans || singur) return;
    singur = true;
    gsap.killTweensOf(p);
    gsap.to(p, { a: CURSA, duration: 0.4, ease: 'power1.inOut', onUpdate: pune, onComplete: () => { indemn(); if (gataStrans) return; urca(() => { singur = false; }); } });
  }
  gest(svg, $('#zona'), {
    activ: () => activ() && !gataStrans && !singur,
    incepe(q) { gsap.killTweensOf(p); u0 = unghiDeget(q, C); sunet.ia(); },
    misca(q) { const u = unghiDeget(q, C), d = rotit(u0, u); u0 = u; if (Math.abs(d) < 60) { p.a += d; pune(); } },
    atinge: trage,
    lasa() { if (!gataStrans && !singur) urca(); },
  });
  pune();
  const varf = (a) => ({ x: C.x + (L - 30) * Math.cos((a * Math.PI) / 180), y: C.y + (L - 30) * Math.sin((a * Math.PI) / 180) });
  return { arata: () => arataMana(varf(-CURSA), varf(CURSA)), pas: trage };
}

// Cureaua se întinde ca un elastic: prinsă pe roata mare, o tragi pe rând peste celelalte două.
function intinde({ svg, lucru, activ, indemn, gata }) {
  const ROTI = [{ x: 416, y: 660, r: 46 }, { x: 566, y: 600, r: 28 }, { x: 716, y: 656, r: 38 }], LIBER = { x: 512, y: 694, r: 14 };
  const spite = (r) => [0, 60, 120].map((a) => `<path d="M${-r} 0H${r}" transform="rotate(${a})"/>`).join('');
  lucru.innerHTML = `${MASA}${ROTI.map((c, i) => `<g transform="translate(${c.x} ${c.y})"><circle class="fulie${i ? ' goala' : ''}" r="${c.r}"/><g class="invarte-te spite">${spite(c.r - 10)}</g><circle class="butuc-fulie" r="${c.r * 0.28}"/></g>`).join('')}
    <path id="cureaua" class="curea"/><path id="dintii" class="curea-dinti"/><rect id="zona" class="atins" x="296" y="540" width="540" height="204"/>`;
  const $ = (s) => lucru.querySelector(s);
  const prinse = new Set([0]), p = { ...LIBER };
  let trasa = true, gataIntins = false, singur = false;
  function pune() {
    const d = linie(conturCurea([...[...prinse].map((i) => ({ ...ROTI[i], r: ROTI[i].r + 3 })), ...(trasa ? [p] : [])]));
    $('#cureaua').setAttribute('d', d);
    $('#dintii').setAttribute('d', d);
  }
  function prinde(i) {
    prinse.add(i);
    lucru.querySelectorAll('.fulie')[i].classList.remove('goala');
    indemn();
    sunet.prinde();
    if (prinse.size === ROTI.length) { gataIntins = true; trasa = false; explica(); }
  }
  function explica() {
    gsap.killTweensOf(p);
    pune();
    const m = { t: 0 }, r0 = ROTI[0].r;
    // Toate se învârt cu aceeași curea: cea mică, mai repede.
    gsap.to(m, {
      t: 1, duration: 2.2, ease: 'power1.in', delay: 0.3, onComplete: gata,
      onUpdate() {
        sunet.bucla('motor', 0.3 + 0.4 * m.t);
        lucru.querySelectorAll('.invarte-te').forEach((g, i) => g.setAttribute('transform', `rotate(${(m.t * 1000 * r0) / ROTI[i].r})`));
        $('#dintii').setAttribute('stroke-dashoffset', (-m.t * 1000 * Math.PI * r0) / 180);
      },
    });
  }
  const urmatoarea = () => [1, 2].find((i) => !prinse.has(i));
  function singura() {
    if (gataIntins || singur) return;
    singur = true;
    const i = urmatoarea();
    gsap.killTweensOf(p);
    sunet.ia();
    gsap.to(p, { x: ROTI[i].x, y: ROTI[i].y, r: ROTI[i].r, duration: 0.55, ease: 'power2.inOut', onUpdate: pune, onComplete() { singur = false; prinde(i); } });
  }
  gest(svg, $('#zona'), {
    activ: () => activ() && !gataIntins && !singur,
    incepe() { gsap.killTweensOf(p); sunet.ia(); },
    misca(q) {
      const x = Math.max(320, Math.min(812, q.x)), y = Math.max(572, Math.min(722, q.y));
      gsap.to(p, { x, y, r: 14, duration: 0.09, overwrite: true, onUpdate: pune });
      const i = [1, 2].find((k) => !prinse.has(k) && Math.hypot(ROTI[k].x - x, ROTI[k].y - y) < 46);
      if (i) prinde(i);
    },
    atinge: singura,
    lasa() { if (gataIntins || singur) return; const c = ROTI[[...prinse].at(-1)], unde = prinse.size > 1 ? { ...c } : LIBER; gsap.to(p, { ...unde, duration: 0.35, ease: 'back.out(2)', overwrite: true, onUpdate: pune }); },
  });
  pune();
  return { arata: () => { const i = urmatoarea(); if (i) arataMana({ x: p.x, y: p.y }, ROTI[i]); }, pas: singura };
}

// Toba nouă se lipește: unde trece flacăra peste îmbinare rămâne un cordon de metal.
function sudeaza({ svg, lucru, activ, indemn, gata }) {
  const Y = 646, ACASA = { x: 540, y: 612 }, CUSATURI = [690, 432], N = 6;
  const loc = (x, i) => { const t = (i / (N - 1)) * 2 - 1; return { x: x + (x > 500 ? 1 : -1) * 9 * (1 - t * t), y: Y + 46 * t }; };
  const puncte = CUSATURI.flatMap((x, c) => Array.from({ length: N }, (_, i) => ({ ...loc(x, i), c })));
  lucru.innerHTML = `${MASA}<path class="teava-toba mare" d="M694 ${Y}H834M298 ${Y - 24}H440M298 ${Y + 24}H440"/><rect class="toba" x="432" y="${Y - 58}" width="258" height="116" rx="38"/><path class="toba-luciu mare" d="M472 ${Y - 32}H646"/><path class="toba-dunga" d="M494 ${Y - 57}V${Y + 57}M628 ${Y - 57}V${Y + 57}"/>
    <path id="gaze" class="circuit" d="M830 ${Y}H440L300 ${Y - 24}"/>
    ${CUSATURI.map((x) => `<path class="crapatura" d="${Array.from({ length: 13 }, (_, i) => { const q = loc(x, i * (N - 1) / 12); return `${i ? 'L' : 'M'}${(q.x + (i % 2 ? 5 : -5)).toFixed(1)} ${q.y.toFixed(1)}`; }).join('')}"/>`).join('')}
    ${puncte.map((q) => `<circle class="cordon" cx="${q.x}" cy="${q.y}" r="11"/>`).join('')}<g id="scantei">${'<circle class="scanteie-sudura" r="4"/>'.repeat(8)}</g>
    <g id="arzator">${ARZATOR}<rect class="atins" x="-46" y="-40" width="150" height="160"/></g>`;
  const $ = (s) => lucru.querySelector(s), cordoane = [...lucru.querySelectorAll('.cordon')], scantei = [...lucru.querySelectorAll('.scanteie-sudura')];
  gsap.set(cordoane, { opacity: 0 });
  gsap.set(scantei, { opacity: 0 });
  gsap.set('#arzator', { ...ACASA, svgOrigin: '0 0' });
  gsap.fromTo('.flacara-sudura', { scale: 0.85, transformOrigin: '80% 90%' }, { scale: 1.15, duration: 0.09, repeat: -1, yoyo: true });
  let ultima = 0, dx = 0, dy = 0, gataLipit = false, singur = false;
  function arde(x, y) {
    gsap.set('#arzator', { x, y });
    puncte.forEach((q, i) => {
      if (q.lipit || Math.hypot(q.x - x, q.y - y) > 27) return;
      q.lipit = true;
      sunet.zap();
      gsap.fromTo(cordoane[i], { opacity: 1, fill: '#ffd84d' }, { fill: '#aeb9bd', duration: 1.1 });
      for (let k = 0; k < 2; k++) { const s = scantei[ultima++ % scantei.length], a = Math.random() * 6.28; gsap.fromTo(s, { x: q.x, y: q.y, opacity: 1 }, { x: q.x + 46 * Math.cos(a), y: q.y + 34 * Math.sin(a) + 22, opacity: 0, duration: 0.45, overwrite: true }); }
    });
    const lipite = puncte.filter((q) => q.lipit).length;
    if (lipite && lipite % 3 === 0) indemn();
    if (lipite === puncte.length && !gataLipit) { gataLipit = true; explica(); }
  }
  function explica() {
    gsap.to('#arzator', { ...ACASA, autoAlpha: 0, duration: 0.4, overwrite: true });
    sunet.prinde();
    // Gazele ies acum doar pe țeava din spate, încet.
    gsap.delayedCall(0.7, () => { sunet.vruum(); curge($('#gaze'), { n: 9, raza: 7, culoare: () => '#c9d2d5', durata: 1.3, ture: 1.6 }); });
    gsap.delayedCall(2.8, gata);
  }
  function cusatura() {
    if (gataLipit || singur) return;
    singur = true;
    const { c } = puncte.find((q) => !q.lipit), a = loc(CUSATURI[c], 0), m = { i: 0 };
    gsap.killTweensOf('#arzator');
    gsap.timeline({ onComplete() { singur = false; if (!gataLipit) gsap.to('#arzator', { ...ACASA, duration: 0.35 }); } })
      .to('#arzator', { ...a, duration: 0.35, ease: 'power2.inOut' })
      .to(m, { i: N - 1, duration: 0.8, ease: 'none', onUpdate() { const q = loc(CUSATURI[c], m.i); arde(q.x, q.y); } });
  }
  gest(svg, $('#arzator'), {
    activ: () => activ() && !gataLipit && !singur,
    incepe(q) { gsap.killTweensOf('#arzator'); dx = gsap.getProperty('#arzator', 'x') - q.x; dy = gsap.getProperty('#arzator', 'y') - q.y; sunet.ia(); },
    misca: (q) => arde(q.x + dx, q.y + dy),
    atinge: cusatura,
    lasa() { if (!gataLipit && !singur) gsap.to('#arzator', { ...ACASA, duration: 0.4 }); },
  });
  return { arata() { const q = puncte.find((k) => !k.lipit); if (q) arataMana({ x: ACASA.x + 50, y: ACASA.y + 70 }, { x: q.x + 50, y: q.y + 70 }); }, pas: cusatura };
}

export const REPARATII_NOI = {
  stergator: { cere: 'defect-sterge', fa: sterge },
  ulei: { cere: 'defect-strange', fa: strange },
  curea: { cere: 'defect-intinde', fa: intinde },
  toba: { cere: 'defect-sudeaza', fa: sudeaza },
};
