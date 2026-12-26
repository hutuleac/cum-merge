// „Remorca”, rundele 11–16: `leaga` (alegi remorca potrivită) și `compara` (care tren are mai multe roți, și cu câte).
import { OPTIUNI, OISTE, remorca, tren, rotile, pePerechi, cunoscute } from './trenuri.js';
import { cuRoti, remorcaCuRoti, roataSus } from './desen-sus.js';
import { asazaVehiculul, salta, intraVehiculul, pleaca, altul, CX, CY, LAZI, LADA_Y, REPLICI_PLECARE } from './atelier.js';
import { piese, apar } from './atinge.js';
import { amesteca, variante } from './logica.js';
import { masa, nodNou, disc, suna, ruleaza } from './aduna-comun.js';
import { raspunsBun } from './sarbatoare.js';
import * as sunet from './sunet.js';

export const REPLICI_REMORCI = ['remorca-doua', 'remorca-doua-10', 'remorca-doua-12', 'remorca-tinta-8', 'remorca-tinta-10', 'remorca-tinta-12', 'remorca-care', 'remorca-cu-cate', 'remorca-tren-gata', ...REPLICI_PLECARE];

const MIC = 0.6; // remorcile de pe banc
const TINTA = { 8: { cere: 'remorca-tinta-8' }, 10: { cere: 'remorca-tinta-10' }, 12: { cere: 'remorca-tinta-12' } };

export function leaga(svg, { voce, gata, date }) {
  const { cap, remorci, tinta } = altul(date.variante), gol = remorci.indexOf(null), doua = remorci.length > 1, FATA = doua ? 535 : 430;
  const asezat = (r) => tren(cap, remorci.map((q) => q ?? r), FATA);
  const fix = tren(cap, remorci.slice(0, gol), FATA), dinainte = [cap, ...remorci.slice(0, gol)];
  const loc = FATA - dinainte.reduce((t, b) => t + b.lung + OISTE, 0); // unde vine botul remorcii care lipsește
  const coada = remorci.slice(gol + 1), xCoada = (r) => asezat(r).remorci[gol + 1].x;
  const J = masa(svg, voce, `<g id="vehicul">${coada.map((r) => `<g class="coada">${remorcaCuRoti(r)}</g>`).join('')}<g class="lipsa"><rect class="gol" x="${loc - 190}" y="-84" width="190" height="168" rx="12"/></g><g class="noua"></g>
    ${cuRoti(fix, pePerechi(fix.osii))}<g class="numere"></g><g id="total"><circle class="eticheta" r="50"/><text class="cifra" dy=".35em"></text></g></g><g id="degete"></g><g id="lazile"></g>`);
  const { $, dupa } = J, poz = { x: CX, y: CY, rot: 0, s: 1 }, aseaza = () => asazaVehiculul(svg, poz);
  const stiute = cunoscute({ cap, remorci });
  let lista = [], umple = null;

  gsap.set('#total', { x: FATA - cap.lung + (cap.lung - 146) / 2, autoAlpha: 0 });
  gsap.set('.lipsa', { autoAlpha: 0 });
  intraVehiculul(poz, aseaza, 'camion');
  if (coada.length) gsap.set($('.coada'), { x: xCoada(remorca(6)) });
  const tine = doua ? 0 : numaraStiute();
  dupa(1.4 + tine, () => {
    $('.numere').replaceChildren();
    $('#total text').textContent = tinta;
    gsap.fromTo('#total', { autoAlpha: 1, scale: 1.6, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5 });
    gsap.to('.lipsa', { autoAlpha: 1, duration: 0.3 });
    puneRemorcile();
    cere();
  });
  // Cu o singură remorcă, roțile camionului se numără împreună; cu două, le aduni tu.
  function numaraStiute() {
    dupa(1.3, () => J.numara($('.numere'), pePerechi(fix.osii)));
    return stiute * 0.42 + 0.6;
  }
  const cere = () => J.cere('leaga', TINTA[tinta].cere, () => lista.map((p) => [{ x: p.acasa.x, y: LADA_Y }, { x: CX + loc - 95, y: CY + 20 }]));

  function puneRemorcile() {
    const marfuri = amesteca(['nisip', 'tevi', 'busteni', 'cutie']);
    const r = amesteca(OPTIUNI).map((n, i) => remorca(n, marfuri[i]));
    $('#lazile').innerHTML = r.map((q) => `<g class="piesa" data-cifra="${q.roti}"><rect class="atins" x="-140" y="-84" width="280" height="168"/><g transform="translate(${(q.lung * MIC) / 2} 0) scale(${MIC})">${remorcaCuRoti(q)}</g></g>`).join('');
    lista = r.map((q, i) => ({ el: $('#lazile').children[i], r: q, acasa: { x: LAZI[i], y: LADA_Y } }));
    apar(lista);
    piese(svg, lista, { activ: () => J.stare === 'leaga', ridica: sunet.ia, laTinta: ({ y }) => y < 520, pus: prinde });
  }

  function prinde(p) {
    J.taci();
    const el = nodNou(remorcaCuRoti(p.r)), xy = (q) => ({ x: q.x - CX + (p.r.lung * MIC) / 2, y: q.y - CY });
    $('.noua').replaceChildren(el);
    gsap.set(el, { ...xy({ x: gsap.getProperty(p.el, 'x'), y: gsap.getProperty(p.el, 'y') }), scale: MIC, svgOrigin: '0 0' });
    p.el.style.display = 'none';
    gsap.to('.lipsa', { autoAlpha: 0, duration: 0.2 });
    gsap.to(el, { x: loc - (coada.length ? 0 : 40), y: 0, scale: 1, duration: 0.5, ease: 'power2.out' });
    ruleaza(el, loc, { duration: 0.35, delay: 0.55, ease: 'power1.in' });
    if (coada.length) ruleaza($('.coada'), xCoada(p.r), { duration: 0.6, delay: 0.6, ease: 'power2.inOut' });
    dupa(0.9, sunet.pistol);
    dupa(1.5, () => {
      umple = J.sir(tinta);
      const v = asezat(p.r), cate = rotile(v), tine = J.numara($('.numere'), pePerechi(v.osii), { laFiecare: umple });
      dupa(tine + 0.3, () => (cate === tinta ? bine(v, p) : nuEBine(p, el, cate, xy)));
    });
  }

  function bine(v, p) {
    J.doar(lista, p);
    gsap.fromTo('#total', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
    J.bravo(gata);
    salta(poz, aseaza);
    dupa(2.4, () => { $('.numere').replaceChildren(); gsap.to('#sirul', { autoAlpha: 0, duration: 0.3 }); pleaca(svg, v, poz, aseaza, J.spune, gata); });
  }

  // Prea puține: se văd locurile goale din șir. Prea multe: au sărit deja peste capăt. Remorca se desprinde și fuge înapoi.
  function nuEBine(p, el, cate, xy) {
    J.spune(cate < tinta ? 'cate-lipsa' : 'cate-plus');
    if (cate < tinta) gsap.fromTo([...$('#sirul').children].slice(cate), { attr: { r: 20 } }, { attr: { r: 14 }, duration: 0.4, repeat: 3 });
    dupa(1.7, () => {
      $('.numere').replaceChildren();
      sunet.claxonSlab();
      ruleaza(el, loc - 70, { duration: 0.4, ease: 'power2.out' });
      if (coada.length) ruleaza($('.coada'), xCoada(remorca(6)), { duration: 0.7, ease: 'power2.inOut' });
      gsap.to(el, { ...xy(p.acasa), scale: MIC, duration: 0.5, delay: 0.45, ease: 'power2.in' });
    });
    dupa(2.8, () => {
      el.remove();
      gsap.set(p.el, p.acasa);
      p.el.style.display = '';
      gsap.to('.lipsa', { autoAlpha: 1, duration: 0.3 });
      umple = J.sir(tinta);
      for (let n = 1; n <= stiute; n++) umple(n);
      cere();
    });
  }

  return { indiciu: J.indiciu, pas: () => { if (J.stare === 'leaga') prinde(lista.find((p) => p.r.roti === tinta - stiute)); } };
}

// ---- două trenuri ----
const SCARA = 0.58, FATA_X = 950, RANDURI = [198, 353], FATA_IN_FATA = [466, 512];
const PODEA_DOUA = `<g id="podea"><rect class="podea" x="-2000" y="-1500" width="5200" height="4000"/><path class="marcaj" d="M-2000 275.5H3200"/></g><rect class="banc" x="-2000" y="544" width="5200" height="2000"/><rect class="muchie" x="-2000" y="544" width="5200" height="10"/>`;

export function compara(svg, { voce, gata, date }) {
  const trenuri = amesteca(altul(date.variante)), roti = trenuri.map((v) => pePerechi(v.osii).map((l) => ({ ...l, x: l.x - v.lung / 2 })));
  const mare = roti[0].length > roti[1].length ? 0 : 1, minim = roti[1 - mare].length, cate = roti[mare].length - minim;
  const J = masa(svg, voce, `<g id="fata"></g><g id="trenuri">${trenuri.map((v) => `<g class="piesa"><rect class="atins" x="-800" y="-77" width="830" height="154"/><g class="trenul"><g transform="scale(${SCARA}) translate(${-v.lung / 2} 0)">${cuRoti(v, pePerechi(v.osii))}</g></g></g>`).join('')}</g><g id="lazile"></g>`, { podea: PODEA_DOUA });
  const { $, dupa } = J, lista = [...$('#trenuri').children].map((el, i) => ({ el, i, tren: el.lastElementChild, acasa: { x: FATA_X, y: RANDURI[i] } }));
  let lazi = null, puseInFata = false;

  lista.forEach((p, i) => {
    gsap.set(p.el, p.acasa);
    gsap.set(p.tren, { x: -1200 });
    ruleaza(p.tren, 0, { duration: 1.2, delay: i * 0.25, ease: 'power2.out' });
    p.el.addEventListener('pointermove', () => { p.el.style.strokeDashoffset = -(gsap.getProperty(p.el, 'x') - p.acasa.x) / SCARA; });
  });
  sunet.camion();
  // Trenul ales se atinge sau se trage înainte.
  piese(svg, lista, { activ: () => J.stare === 'care', ridica: sunet.ia, laTinta: ({ x }) => x > FATA_X + 40, pus: alege });
  const care = () => J.cere('care', 'remorca-care', () => lista.map((p) => [{ x: FATA_X - 200, y: p.acasa.y + 20 }]));
  dupa(1.6, care);

  function alege(p) {
    J.taci();
    gsap.to(p.el, { ...p.acasa, duration: 0.35 });
    if (p.i !== mare) {
      // Vrea să plece primul, dar se oprește: celălalt are roți rămase fără pereche.
      sunet.claxonSlab();
      gsap.to(p.tren, { x: 26, duration: 0.25, yoyo: true, repeat: 3 });
      dupa(0.9, () => fataInFata(() => dupa(0.8, care)));
      return;
    }
    raspunsBun();
    gsap.to(p.tren, { y: -8, duration: 0.15, yoyo: true, repeat: 3 });
    if (date.intai) dupa(0.7, () => fataInFata(cuCate)); else dupa(0.9, cuCate);
  }

  const latime = 62, x0 = CX - ((roti[mare].length - 1) * latime) / 2;
  // Unu la unu: din fiecare tren vine câte o roată. Ce rămâne singură e în plus.
  function fataInFata(apoi) {
    if (puseInFata) { apoi(); return; }
    puseInFata = true;
    roti[mare].forEach((_, k) => dupa(k * 0.32, () => {
      for (const t of [0, 1]) {
        const l = roti[t][k];
        if (!l) continue;
        const el = nodNou(roataSus());
        $('#fata').append(el);
        gsap.set(el, { x: FATA_X + l.x * SCARA, y: RANDURI[t] + l.y * SCARA, scale: SCARA, svgOrigin: '0 0' });
        gsap.to(el, { x: x0 + k * latime, y: FATA_IN_FATA[t], duration: 0.45, ease: 'power2.inOut', onComplete() { if (k >= minim) { el.firstElementChild.style.fill = '#ffd84d'; sunet.boing(); gsap.to(el, { y: '-=8', duration: 0.18, yoyo: true, repeat: 5 }); } else if (!t) sunet.clic(); } });
      }
      if (k < minim) $('#fata').insertAdjacentHTML('afterbegin', `<path stroke="#23606b" stroke-width="6" stroke-linecap="round" d="M${x0 + k * latime} ${FATA_IN_FATA[0]}V${FATA_IN_FATA[1]}"/>`);
    }));
    dupa(roti[mare].length * 0.32 + 1.2, apoi);
  }

  function cuCate() {
    lazi ??= J.lazi(variante(cate, Math.random, 1, 8), 'cate', (p, toate) => {
      const bun = p.cifra === cate;
      if (bun) { raspunsBun(); J.doar(toate, p); }
      fataInFata(() => {
        $('#cifre').replaceChildren();
        const tine = J.numara($('#cifre'), Array.from({ length: cate }, (_, k) => ({ x: x0 + (minim + k) * latime, y: FATA_IN_FATA[mare] })), { ritm: 0.6 });
        dupa(tine + 0.5, bun ? final : cuCate);
      });
    });
    J.cere('cate', 'remorca-cu-cate', lazi.mana);
  }

  // La sfârșit, fiecare tren își arată totalul, iar cel cu mai multe roți pleacă primul.
  function final() {
    lista.forEach((p) => {
      const n = roti[p.i].length, v = trenuri[p.i], el = nodNou(`<g transform="scale(1.15)">${disc(n)}</g>`);
      p.tren.append(el);
      gsap.set(el, { x: (v.camion.x - 73 - v.lung / 2) * SCARA });
      gsap.from(el, { autoAlpha: 0, duration: 0.3 });
    });
    suna(12);
    J.bravo(gata);
    J.spune('remorca-tren-gata');
    [mare, 1 - mare].forEach((i, k) => ruleaza(lista[i].tren, 1700, { duration: 2, delay: 2 + k * 0.7, ease: 'power2.in' }));
    dupa(2, sunet.camion);
    dupa(4.3, gata);
  }

  return { indiciu: J.indiciu, pas: () => { if (J.stare === 'care') alege(lista[mare]); else if (J.stare === 'cate') lazi.alege(cate); } };
}
