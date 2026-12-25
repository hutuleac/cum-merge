// Lupa mică din „Ce s-a stricat?”: se plimbă peste mașină și arată mărit ce e sub ea. Se trage sau se atinge locul de verificat.
import { gest } from './atinge.js';
import { arataMana } from './mana.js';
import { LOCURI, locLa } from './defecte.js';
import * as sunet from './sunet.js';

const ACASA = { x: 566, y: 624 }, MARIRE = 1.6, RAZA = 80;

export const LUPA_MICA = `<path class="lupita-maner" d="M62 62L104 104"/><circle class="lupita-rama" r="${RAZA}" style="fill:#eafaff"/><path class="lupita-luciu" d="M-52 -34A62 62 0 0 1 -18 -59"/>`;
// În lupă e chiar mașina din scenă, mărită: orice s-a stricat pe ea se vede și aici.
export const LUPITA = `<g id="bife"></g><g id="cautarea"><rect class="atins" x="150" y="200" width="690" height="344"/>
  <g id="lupita"><clipPath id="rotund"><circle r="${RAZA}"/></clipPath><path class="lupita-maner" d="M62 62L104 104"/>
    <g clip-path="url(#rotund)"><circle class="perete" r="${RAZA}"/><g id="marit"><rect class="soclu" x="0" y="440" width="1133" height="60"/><rect class="drum" x="0" y="500" width="1133" height="44"/><rect class="banc" x="0" y="544" width="1133" height="260"/><use href="#balta"/><use href="#picuri"/><use href="#masina"/><use href="#fum"/></g></g>
    <circle class="lupita-rama" r="${RAZA}"/><path class="lupita-luciu" d="M-52 -34A62 62 0 0 1 -18 -59"/><circle class="atins" r="110"/></g></g>`;

// gasit(loc): lupa a stat puțin peste un loc neverificat sau locul a fost atins.
export function creeazaCautarea(svg, { activ, atins, gasit }) {
  const $ = (s) => svg.querySelector(s);
  const p = { ...ACASA }, bifate = new Set();
  let q0 = ACASA, d0 = null, peste = null, ceas = null;
  function pune() {
    $('#lupita').setAttribute('transform', `translate(${p.x} ${p.y})`);
    $('#marit').setAttribute('transform', `scale(${MARIRE}) translate(${-p.x} ${-p.y})`);
  }
  const mergi = (unde, durata, dupa) => gsap.to(p, { ...unde, duration: durata, ease: 'power2.inOut', overwrite: true, onUpdate: pune, onComplete: dupa });
  const uita = () => { ceas?.kill(); ceas = null; };
  function opreste(loc) {
    uita();
    if (!activ() || bifate.has(loc.id)) return;
    sunet.prinde();
    gasit(loc);
    mergi({ x: loc.x, y: loc.y }, 0.25);
  }
  const ramase = () => LOCURI.filter((l) => !bifate.has(l.id));
  const catre = (loc) => { sunet.ia(); mergi({ x: loc.x, y: loc.y }, 0.35, () => opreste(loc)); };
  gest(svg, $('#cautarea'), {
    activ,
    incepe(q) {
      uita();
      gsap.killTweensOf(p);
      peste = null;
      q0 = q;
      // Prinsă de margine sau de mâner, lupa nu sare sub deget; atinsă în altă parte, vine ea.
      d0 = Math.hypot(q.x - p.x, q.y - p.y) < 130 ? { x: p.x - q.x, y: p.y - q.y } : { x: 0, y: 0 };
      sunet.ia();
    },
    misca(q) {
      atins();
      Object.assign(p, { x: Math.max(60, Math.min(1070, q.x + d0.x)), y: Math.max(130, Math.min(660, q.y + d0.y)) });
      pune();
      const l = locLa(p, 70);
      if (l === peste) return;
      uita();
      peste = l;
      if (l && !bifate.has(l.id)) ceas = gsap.delayedCall(0.4, () => opreste(l));
    },
    atinge() {
      const l = locLa(q0);
      if (l && !bifate.has(l.id)) return catre(l);
      if (l) sunet.hihi(); else if (q0.y > 540) return catre(ramase()[Math.floor(Math.random() * ramase().length)]);
      acasa();
    },
    lasa() { if (!activ()) return; const l = peste; uita(); if (l && !bifate.has(l.id)) opreste(l); else acasa(); },
  });
  const vede = (da) => { gsap.to('#lupita', { autoAlpha: da ? 1 : 0, duration: 0.25 }); $('#cautarea').style.pointerEvents = da ? '' : 'none'; };
  const acasa = () => { vede(true); mergi(ACASA, 0.4); };
  gsap.set('#lupita', { autoAlpha: 0 });
  $('#cautarea').style.pointerEvents = 'none';
  pune();
  return {
    ramase, acasa,
    arata() { gsap.killTweensOf(p); Object.assign(p, ACASA); pune(); vede(true); },
    ascunde() { uita(); vede(false); },
    bifeaza(id) {
      if (bifate.has(id)) return;
      bifate.add(id);
      const l = LOCURI.find((k) => k.id === id);
      $('#bife').insertAdjacentHTML('beforeend', `<g transform="translate(${l.x} ${l.y})"><g class="bifa"><circle r="19"/><path d="M-9 1L-3 8L10 -7"/></g></g>`);
      gsap.fromTo($('#bife').lastElementChild.firstElementChild, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2)' });
    },
    arataGestul() { const r = ramase(); arataMana({ x: p.x, y: p.y }, r[Math.floor(Math.random() * r.length)]); },
    // Pasul merge întâi la un loc stricat, apoi la cele neverificate.
    pas(stricate) { uita(); gsap.killTweensOf(p); const l = ramase().find((k) => k.parti.some((d) => stricate.has(d))) ?? ramase()[0]; opreste(l); },
  };
}
