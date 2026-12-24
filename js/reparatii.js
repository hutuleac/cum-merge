// Reparațiile din „Ce s-a stricat?”, făcute cu mâna. Fiecare gest merge și din atingeri.
// k: { svg, lucru, poz, aseaza, lupa, roata, far, capota, activ, indemn, gata }
// Întoarce { arata: indiciul cu mâna, pas: un pas făcut singur, pentru probe }.
import { gest, piese, apar } from './atinge.js';
import { arataMana, arataRotire } from './mana.js';
import { rotit, unghiDeget } from './cilindru.js';
import { curge } from './explica.js';
import * as sunet from './sunet.js';

const aproape = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) < d;
const intre = (v, min, max) => Math.max(min, Math.min(max, v));

export const BEC = '<circle class="bec-sticla" cy="-14" r="42"/><path class="fir" d="M-14 16 L-12 -14 L-4 -4 L4 -14 L12 -4 L14 16"/><path class="bec-soclu" d="M-20 26H20V56Q0 70 -20 56Z"/><path class="fir" d="M-20 36H20M-20 47H20"/>';
export const BIDON = '<path class="bidon" d="M-46 -34 Q-46 -46 -34 -46 H8 L22 -62 H42 V-40 L50 -28 V56 Q50 68 38 68 H-34 Q-46 68 -46 56Z"/><path class="bidon-gol" d="M-30 -30 H0 V-14 H-30Z"/><path class="picatura" d="M2 -4 Q26 26 2 40 Q-22 26 2 -4Z"/>';
export const POMPA = '<path class="furtun-pompa" d="M20 44Q74 52 62 6"/><rect class="pompa-corp" x="-18" y="-28" width="36" height="80" rx="6"/><rect class="pompa-talpa" x="-44" y="48" width="88" height="14" rx="7"/><path class="pompa-tija" d="M0 -28V-52"/><path class="pompa-maner" d="M-34 -54H34"/>';

// Pompa: mânerul în jos împinge aer în roată; patru apăsări.
function umfla({ svg, lucru, poz, aseaza, roata, activ, indemn, gata }) {
  const X = 566, SUS = 572, CURSA = 62, APASARI = 4;
  lucru.innerHTML = `<path id="furtun" class="furtun-pompa" d="M${X + 20} 700C${X + 210} 740 ${roata.x + 150} 560 ${roata.x + 28} ${roata.y + 26}"/>
    <g id="maner"><path class="pompa-tija" d="M${X} ${SUS}V${SUS + 90}"/><path class="pompa-maner mare" d="M${X - 62} ${SUS}H${X + 62}"/></g>
    <rect class="pompa-corp" x="${X - 26}" y="640" width="52" height="74" rx="8"/><rect class="pompa-talpa" x="${X - 76}" y="706" width="152" height="20" rx="10"/>
    <rect id="zona" class="atins" x="${X - 120}" y="544" width="240" height="196"/>`;
  const $ = (s) => lucru.querySelector(s);
  const p = { s: 0 };
  let facute = 0, sus = true, y0 = 0, s0 = 0;
  const pune = () => $('#maner').setAttribute('transform', `translate(0 ${p.s})`);
  function apasat() {
    if (facute === APASARI) return;
    facute++;
    indemn();
    sunet.pompa();
    curge($('#furtun'), { n: 5, raza: 6, culoare: () => '#fff', durata: 0.5, ture: 1 });
    gsap.to(poz, { pana: 1 - facute / APASARI, duration: 0.45, delay: 0.25, ease: 'back.out(2)', onUpdate: aseaza, onComplete: () => { if (facute === APASARI) gata(); } });
  }
  function singur() {
    if (facute === APASARI) return;
    gsap.killTweensOf(p);
    gsap.timeline().to(p, { s: CURSA, duration: 0.2, onUpdate: pune }).call(apasat).to(p, { s: 0, duration: 0.25, onUpdate: pune });
  }
  gest(svg, $('#zona'), {
    activ: () => activ() && facute < APASARI,
    incepe(q) { gsap.killTweensOf(p); y0 = q.y; s0 = p.s; },
    misca(q) {
      p.s = intre(s0 + q.y - y0, 0, CURSA);
      pune();
      if (p.s > CURSA - 6 && sus) { sus = false; apasat(); }
      if (p.s < 14) sus = true;
    },
    atinge: singur,
    lasa() { sus = true; gsap.to(p, { s: 0, duration: 0.25, onUpdate: pune }); },
  });
  return { arata: () => arataMana({ x: X, y: SUS }, { x: X, y: SUS + CURSA }), pas: singur };
}

// Apa: cât ții bidonul deasupra radiatorului, curge. Apoi se vede cum plimbă căldura.
function toarna({ svg, lucru, lupa, activ, indemn, gata }) {
  const ACASA = { x: 566, y: 640 }, GURA = { x: lupa.x + 68, y: lupa.y - 48 };
  const TURNAT = { x: GURA.x - 62, y: GURA.y - 30 };
  lucru.innerHTML = `<path id="jet" class="jet" d="M${GURA.x} ${GURA.y - 12}V${GURA.y + 116}"/><g id="bidonul"><rect class="atins" x="-80" y="-80" width="160" height="160"/>${BIDON}</g>`;
  const $ = (s) => svg.querySelector(s);
  gsap.set('#bidonul', { ...ACASA, svgOrigin: '0 0' });
  gsap.set('#jet', { autoAlpha: 0 });
  let plin = false, curgeApa = false, singur = false;
  const umple = gsap.fromTo('#nivel', { scaleY: 0.06, transformOrigin: '50% 100%' }, {
    scaleY: 1, duration: 2.6, ease: 'none', paused: true,
    onUpdate: () => sunet.bucla('apa', 0.5),
    onComplete() { plin = true; varsa(false); gsap.to('#bidonul', { ...ACASA, rotation: 0, autoAlpha: 0, duration: 0.5 }); explica(); },
  });
  function varsa(da) {
    if (da === curgeApa) return;
    curgeApa = da;
    gsap.set('#jet', { autoAlpha: da ? 1 : 0 });
    if (da) { indemn(); umple.play(); } else umple.pause();
  }
  function explica() {
    gsap.to('#lupa .motor', { fill: '#9aa8ae', duration: 2.6 });
    curge($('#circuit'), { n: 12, raza: 6, durata: 1.9, ture: 2, culoare: (f) => (f > 0.12 && f < 0.52 ? '#3da5dc' : '#ef5a3c') }).eventCallback('onStart', sunet.lumina);
    gsap.delayedCall(3.8, gata);
  }
  function deUnulSingur() {
    if (singur || plin) return;
    singur = true;
    gsap.to('#bidonul', { ...TURNAT, rotation: 75, duration: 0.6, ease: 'power2.inOut', onComplete: () => varsa(true) });
  }
  gest(svg, $('#bidonul'), {
    activ: () => activ() && !plin && !singur,
    incepe() { gsap.killTweensOf('#bidonul'); sunet.ia(); },
    misca(q) {
      const la = aproape(q, { x: GURA.x - 40, y: GURA.y }, 130);
      gsap.set('#bidonul', la ? { ...TURNAT, rotation: 75 } : { ...q, rotation: 0 });
      varsa(la);
    },
    atinge: deUnulSingur,
    lasa() { if (plin || singur) return; varsa(false); gsap.to('#bidonul', { ...ACASA, rotation: 0, duration: 0.4 }); },
  });
  return { arata: () => arataMana(ACASA, TURNAT), pas: deUnulSingur };
}

// Becul: două ture și filamentul face contact.
function insurubeaza({ svg, lucru, lupa, activ, indemn, gata }) {
  const TURE = 720;
  lucru.innerHTML = `<g transform="translate(${lupa.x} ${lupa.y})"><path class="lupa-raza" d="M-123 176L-104 62L-20 122Z"/><circle class="lupa-fond" r="121"/><path class="sageata-rotire" d="M-62 -72A95 95 0 0 1 62 -72M62 -72L64 -98M62 -72L36 -74"/>
    <g id="becul">${BEC}<ellipse id="luciu" class="luciu" cy="-22" rx="7" ry="16"/></g>
    <path class="soclu-bec" d="M-34 44H34V84Q34 96 22 96H-22Q-34 96 -34 84Z"/><path class="motor-linii" d="M-26 58H26M-26 72H26"/>
    <path id="fir-curent" class="fir-curent" d="M-112 66Q-70 104 0 92V28L-14 16L-12 -14L-4 -4L4 -14L12 -4L14 16"/><circle class="lupa-rama" r="126"/><circle id="zona" class="atins" r="134"/></g>`;
  const $ = (s) => lucru.querySelector(s);
  const p = { a: 0 };
  let facut = 0, gataRotit = false, u0 = 0, sfert = 0;
  $('#fir-curent').style.opacity = 0;
  function pune() {
    facut = Math.max(-90, Math.min(TURE, facut)); // învârtit invers, becul iese puțin din filet
    $('#becul').setAttribute('transform', `translate(0 ${-40 * (1 - facut / TURE)})`);
    const a = (p.a * Math.PI) / 180;
    $('#luciu').setAttribute('cx', 26 * Math.sin(a));
    $('#luciu').setAttribute('opacity', Math.cos(a) > 0 ? 0.9 : 0);
    const s = Math.floor(facut / 90);
    if (s > sfert) { sfert = s; sunet.clic(); indemn(); }
    if (facut === TURE && !gataRotit) { gataRotit = true; explica(); }
  }
  function explica() {
    $('.sageata-rotire').remove();
    $('#fir-curent').style.opacity = 1;
    curge($('#fir-curent'), { n: 9, raza: 6, culoare: () => '#ffd84d', durata: 1.3, ture: 2 });
    gsap.delayedCall(1, () => { sunet.lumina(); $('#becul').classList.add('aprins'); });
    gsap.delayedCall(2.7, gata);
  }
  function jumatate() {
    if (gataRotit) return;
    const de = facut, a = p.a, m = { t: 0 };
    gsap.to(m, { t: 180, duration: 0.45, ease: 'power1.inOut', onUpdate() { facut = Math.max(facut, de + m.t); p.a = a + m.t; pune(); } });
  }
  let ocupat = false;
  const tura = () => { if (ocupat) return; ocupat = true; jumatate(); gsap.delayedCall(0.5, () => { ocupat = false; }); };
  gest(svg, $('#zona'), {
    activ: () => activ() && !gataRotit && !ocupat,
    incepe(q) { u0 = unghiDeget(q, lupa); },
    misca(q) {
      const u = unghiDeget(q, lupa), d = rotit(u0, u);
      u0 = u;
      // Lângă mijloc unghiul sare; acolo nu socotim.
      if (aproape(q, lupa, 18) || Math.abs(d) > 90) return;
      p.a += d;
      facut += d;
      pune();
    },
    atinge: tura,
  });
  pune();
  return { arata: () => arataRotire(lupa, 84), pas: tura };
}

// Bateria: cleștele roșu la borna roșie, cel negru la cea neagră.
function leaga({ svg, lucru, capota, activ, indemn, gata }) {
  const BORNE = { rosu: { x: 652, y: 600 }, negru: { x: 480, y: 600 } };
  const cleste = (c) => `<g class="piesa" data-cleste="${c}"><rect class="atins" x="-70" y="-66" width="140" height="140"/><path class="cleste ${c}" d="M-26 -34Q-34 4 -12 26M26 -34Q34 4 12 26"/><rect class="cleste-corp ${c}" x="-20" y="-52" width="40" height="42" rx="10"/></g>`;
  lucru.innerHTML = `<path id="cablu-rosu" class="cablu-gros rosu"/><path id="cablu-negru" class="cablu-gros negru"/>
    <rect class="borna-mare negru" x="452" y="612" width="56" height="34" rx="6"/><rect class="borna-mare rosu" x="624" y="612" width="56" height="34" rx="6"/>
    <rect class="baterie" x="430" y="636" width="272" height="98" rx="16"/><path class="semn" d="M456 686H504M628 686H676M652 662V710"/>
    ${cleste('rosu')}${cleste('negru')}`;
  const $ = (s) => svg.querySelector(s);
  const lista = [...lucru.querySelectorAll('[data-cleste]')].map((el) => ({ el, fel: el.dataset.cleste, acasa: { x: el.dataset.cleste === 'rosu' ? 250 : 882, y: 640 } }));
  function cabluri() {
    lista.forEach((c) => {
      const x = gsap.getProperty(c.el, 'x'), y = gsap.getProperty(c.el, 'y') - 50, x0 = capota.x + (c.fel === 'rosu' ? 14 : -14);
      $(`#cablu-${c.fel}`).setAttribute('d', `M${x0} ${capota.y}C${x0} ${capota.y + 90} ${x} ${y - 150} ${x} ${y}`);
    });
  }
  apar(lista);
  cabluri();
  const urmareste = gsap.to({}, { duration: 1e4, onUpdate: cabluri });
  function pune(c, loc) {
    const departe = (f) => Math.hypot(loc.x - BORNE[f].x, loc.y - BORNE[f].y);
    const borna = !loc ? c.fel : departe('rosu') < departe('negru') ? 'rosu' : 'negru';
    if (borna !== c.fel) {
      sunet.zap();
      gsap.timeline().to(c.el, { ...BORNE[borna], duration: 0.12 }).to(c.el, { ...c.acasa, duration: 0.5, ease: 'back.out(1.4)' });
      return;
    }
    c.pus = true;
    indemn();
    gsap.to(c.el, { ...BORNE[c.fel], duration: 0.3, ease: 'power2.out', onComplete: sunet.prinde });
    if (lista.every((q) => q.pus)) gsap.delayedCall(0.6, explica);
  }
  function explica() {
    cabluri();
    urmareste.kill();
    // Curentul pleacă din baterie prin cablul roșu și se întoarce prin cel negru.
    for (const c of ['rosu', 'negru']) curge($(`#cablu-${c}`), { invers: c === 'rosu', n: 8, raza: 6, durata: 1.2, ture: 2, culoare: () => '#ffd84d' }).eventCallback('onStart', sunet.lumina);
    gsap.killTweensOf('#liniute rect');
    gsap.set('#liniute rect', { opacity: 0.15 });
    $('#liniute').classList.remove('goala');
    gsap.to('#liniute rect', { opacity: 1, duration: 0.2, stagger: 0.45 });
    gsap.delayedCall(2.5, gata);
  }
  piese(svg, lista, {
    activ: (c) => activ() && !c.pus,
    ridica: sunet.ia,
    laTinta: (loc) => Object.values(BORNE).some((b) => aproape(loc, b, 110)),
    pus: pune,
  });
  const urmator = () => lista.find((c) => !c.pus);
  return { arata: () => { const c = urmator(); if (c) arataMana(c.acasa, BORNE[c.fel]); }, pas: () => { const c = urmator(); if (c) pune(c, null); } };
}

export const REPARATII = {
  roata: { cere: 'defect-umfla', fa: umfla },
  apa: { cere: 'defect-toarna', fa: toarna },
  bec: { cere: 'defect-insurubeaza', fa: insurubeaza },
  baterie: { cere: 'defect-leaga', fa: leaga },
};
