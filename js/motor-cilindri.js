// Motorul cu doi sau patru cilindri, văzut din lateral: fiecare piston împinge pe rând.
import { inaltimePiston, timp, DECALAJE, cineAprinde, urmatoareaScanteie } from './cilindru.js';
import { MANA, URS, DRUM } from './desen.js';
import { desenRoata } from './scene/roti.js';
import { creeazaIndiciu } from './indiciu.js';
import { arataMana, ascundeMana } from './mana.js';
import { sapcaZboara } from './viu.js';
import * as sunet from './sunet.js';
import { rundaGata } from './sarbatoare.js';

export const REPLICI = ['motor-care-2', 'motor-care-4', 'motor-pe-rand'];
const AX = 420, R = 52, BIELA = 132, CHIULASA = 164, CAP = 30, SEMI = 58;
const CULORI = ['#8fd0ee', '#2f8fd0', '#ff8a2b', '#a9b3b6']; // trage, strânge, arde, scoate fum
const VOLANT = { x: 880, y: 400 };

const cilindru = (x) => `<g class="cil" transform="translate(${x} 0)">
  <path class="cilindru" d="M${-SEMI - 6} ${CHIULASA}H${SEMI + 6}V330H${-SEMI - 6}Z"/><rect class="gaz" x="${-SEMI}" y="${CHIULASA}" width="${2 * SEMI}" height="10"/>
  <path class="biela tija"/><g class="pist"><rect class="piston" x="${-SEMI + 2}" y="${-CAP}" width="${2 * SEMI - 4}" height="54" rx="8"/><path class="segment" d="M${-SEMI + 4} -16H${SEMI - 4}M${-SEMI + 4} -5H${SEMI - 4}"/></g>
  <rect class="chiulasa" x="${-SEMI - 12}" y="${CHIULASA - 30}" width="${2 * SEMI + 24}" height="30" rx="6"/><circle class="fus" r="17"/>
  <g class="bujia"><circle class="aura" cy="96" r="52"/><path class="bujie" d="M-13 62H13V102H20V${CHIULASA - 30}H-20V102H-13Z"/><path class="scanteie" transform="translate(0 ${CHIULASA + 26})" d="M6 -26L-18 4H-2L-10 30L20 -6H4Z"/><rect class="atins" x="-74" y="0" width="148" height="${CHIULASA}"/></g></g>`;

let indiciu = null;
export const opreste = () => indiciu?.opreste();

export function porneste(svg, { voce, gata, cilindri }) {
  const decalaje = DECALAJE[cilindri], x = cilindri === 2 ? [270, 470] : [200, 356, 512, 668], cate = cilindri === 2 ? 4 : 6;
  svg.innerHTML = `<rect class="perete" x="-2000" y="-1500" width="5200" height="2000"/><rect class="soclu" x="-2000" y="440" width="5200" height="60"/>
    <rect class="drum" x="-2000" y="${DRUM}" width="5200" height="44"/><rect class="banc" x="-2000" y="544" width="5200" height="2000"/><rect class="muchie" x="-2000" y="544" width="5200" height="10"/>
    <rect class="carter" x="${x[0] - 80}" y="330" width="${x.at(-1) - x[0] + 160}" height="${cilindri === 2 ? 160 : 160}" rx="24"/><path class="arbore" d="M${x[0] - 60} ${AX}H${VOLANT.x}"/>
    ${x.map(cilindru).join('')}
    <g transform="translate(${VOLANT.x} ${VOLANT.y}) scale(1.6)"><g id="volantul">${desenRoata('rotunda')}</g></g>
    <g id="sofer" transform="translate(566 822) scale(1.05)">${URS}</g>
    <g id="fumul">${[0, 1, 2].map(() => '<circle class="fum" r="15"/>').join('')}</g>${MANA}`;
  const $ = (s) => svg.querySelector(s);
  const cil = [...svg.querySelectorAll('.cil')], m = { u: urmatoareaScanteie(200, decalaje) - 1 };
  let stare = 'alege', facute = 0, gresite = 0, aprinse = Math.floor(m.u / 180);

  $('#mirat').style.display = 'none';
  gsap.set(['#mana', '.aura', '.scanteie', '#fumul circle'], { autoAlpha: 0 });

  function aseaza() {
    cil.forEach((el, i) => {
      const u = m.u + decalaje[i], bolt = AX - inaltimePiston(u, R, BIELA), fus = AX - R * Math.cos((u * Math.PI) / 180);
      el.querySelector('.pist').setAttribute('transform', `translate(0 ${bolt})`);
      el.querySelector('.biela').setAttribute('d', `M0 ${bolt}V${fus}`);
      el.querySelector('.fus').setAttribute('cy', fus);
      const gaz = el.querySelector('.gaz');
      gaz.setAttribute('height', Math.max(0, bolt - CAP - CHIULASA));
      gaz.setAttribute('fill', CULORI[timp(u)]);
    });
    $('#volantul').setAttribute('transform', `rotate(${m.u})`);
    // Când merge singur, scânteile vin la timpul lor.
    const k = Math.floor(m.u / 180);
    if (k !== aprinse) { aprinse = k; const c = cineAprinde(k * 180, decalaje); if (stare === 'merge' && c >= 0) aprinde(c, true); }
  }
  function aprinde(i, incet) {
    sunet.poc();
    gsap.fromTo(cil[i].querySelector('.scanteie'), { autoAlpha: 1, scale: 1.4, transformOrigin: '50% 50%' }, { autoAlpha: 0, scale: 0.7, duration: 0.3, overwrite: true });
    gsap.fromTo('#sapca', { y: 0 }, { y: incet ? -10 : -30, duration: 0.12, yoyo: true, repeat: 1, overwrite: true });
  }
  const bun = () => cineAprinde(Math.round(m.u + 1), decalaje);
  const cerere = `motor-care-${cilindri}`;
  function cere() {
    stare = 'alege';
    if (gresite) gsap.fromTo(cil[bun()].querySelector('.aura'), { autoAlpha: 0.2 }, { autoAlpha: 1, duration: 0.5, repeat: -1, yoyo: true });
    if (!facute || gresite) voce.spune(cerere);
    indiciu.asteapta();
  }

  function atinsa(i) {
    if (stare !== 'alege') return;
    if (i !== bun()) {
      // Scânteie fără benzină strânsă: doar un fâs și un nor de fum.
      gresite++;
      sunet.nuPorneste();
      svg.querySelectorAll('#fumul circle').forEach((el, k) => gsap.fromTo(el, { x: x[i] - 20 + k * 20, y: 70, scale: 0.5, autoAlpha: 0.9, transformOrigin: '50% 50%' }, { y: -10 - k * 14, scale: 2, autoAlpha: 0, duration: 0.9, overwrite: true }));
      gsap.fromTo(cil[i], { rotation: -1.5, transformOrigin: '50% 100%' }, { rotation: 1.5, duration: 0.07, repeat: 7, yoyo: true, onComplete: () => gsap.set(cil[i], { rotation: 0 }) });
      if (gresite === 1) cere();
      return;
    }
    gresite = 0;
    facute++;
    stare = 'impinge';
    indiciu.opreste();
    gsap.killTweensOf('.aura');
    gsap.set('.aura', { autoAlpha: 0 });
    aprinde(i);
    if (facute === cate) { mergeSingur(); return; }
    const la = urmatoareaScanteie(Math.round(m.u + 1), decalaje) - 1;
    gsap.to(m, { u: la, duration: 0.7 + (la - m.u) / 600, ease: 'power1.inOut', onUpdate: aseaza, onComplete: cere });
  }
  cil.forEach((el, i) => el.querySelector('.bujia').addEventListener('pointerdown', () => atinsa(i)));

  function mergeSingur() {
    stare = 'merge';
    voce.spune('motor-pe-rand', false);
    const de = m.u, p = { t: 0 };
    gsap.to(p, {
      t: 1, duration: 6, ease: 'power1.in',
      onUpdate() { m.u = de + p.t * 7200; aseaza(); sunet.bucla('motor', p.t); $('#sofer').setAttribute('transform', `translate(566 ${822 + 4 * p.t * Math.sin(this.time() * 40)}) scale(1.05)`); },
      onComplete() { stare = 'gata'; sapcaZboara(svg); rundaGata(svg, gata); gsap.delayedCall(2.6, gata); },
    });
  }

  indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    // Arată pe rând bujiile, nu răspunsul.
    arata: () => { const tl = Math.floor(Math.random() * cilindri); arataMana({ x: x[tl], y: 90 }); },
  });
  svg.onpointerdown = () => indiciu.atins();
  aseaza();
  cere();
  return () => { if (stare === 'alege') atinsa(bun()); };
}
