// Rundele desenate din „Cum merge motorul?”: întâi îl învârți cu mâna, apoi îi dai scânteie, apoi merge singur.
import { inaltimePiston, timp, rotit, unghiDeget, supapa, MOTOR } from './cilindru.js';
import { MANA, MAI_DEPARTE, URS, DRUM } from './desen.js';
import { desenRoata } from './scene/roti.js';
import { amesteca } from './logica.js';
import { gest, piese, apar } from './atinge.js';
import { BIDON } from './reparatii.js';
import * as cilindri from './motor-cilindri.js';
import * as deal from './motor-deal.js';
import { creeazaIndiciu } from './indiciu.js';
import { arataMana, arataRotire, ascundeMana } from './mana.js';
import * as sunet from './sunet.js';
import { raspunsBun, rundaGata } from './sarbatoare.js';

const C = { x: 330, y: MOTOR.ax };      // axul manivelei
const { r: R, biela: BIELA, chiulasa: CHIULASA, cap: CAP } = MOTOR; // capacul cilindrului; de la bolț la fața pistonului
const PISTON = (x) => `<rect class="piston" x="${x - 64}" y="${-CAP}" width="128" height="42" rx="8"/><path class="segment" d="M${x - 62} -5H${x + 62}M${x - 62} 5H${x + 62}"/>`;
const ROATA = { x: 880, y: DRUM - 100 }, SCARA = 100 / 62, PINION = 34;
const BUJIE = { x: C.x, y: 88 };
const SANT = { x0: 270, x1: 700, y: 644 };
const DE_INVARTIT = 900, SCANTEI = 3;
const CULORI = ['#8fd0ee', '#4aa5d0', '#ff8a2b', '#a9b3b6']; // aer și benzină, strâns, aprins, fum

// Bobițele de benzină: locul lor în cilindru, ca fracții.
const BOBITE = Array.from({ length: 16 }, (_, i) => [(i * 0.618) % 1, (i + 0.5) / 16]);

const DESEN = `
  <rect class="perete" x="-2000" y="-1500" width="5200" height="2000"/><rect class="soclu" x="-2000" y="440" width="5200" height="60"/>
  <rect class="drum" x="-2000" y="${DRUM}" width="5200" height="44"/><g id="dungi">${Array.from({ length: 40 }, (_, i) => `<rect class="dunga" x="${(i - 14) * 130}" y="${DRUM + 19}" width="70" height="7" rx="3.5"/>`).join('')}</g>
  <rect class="banc" x="-2000" y="544" width="5200" height="2000"/><rect class="muchie" x="-2000" y="544" width="5200" height="10"/>
  <path class="sasiu-motor" d="M120 446H600L${ROATA.x} ${ROATA.y}"/><g transform="translate(130 450)"><g id="roata-mica"><g transform="scale(.8)">${desenRoata('rotunda')}</g></g></g>
  <g id="sofer" transform="translate(640 474) scale(.95)"><path class="spatar" d="M-100 -60 L-108 -142 Q-108 -154 -96 -154 Q-84 -154 -82 -142 L-76 -76 H40 V-60Z"/>${URS}</g>
  <g transform="translate(${ROATA.x} ${ROATA.y}) scale(${SCARA})"><g id="roata-mare">${desenRoata('rotunda')}</g></g><circle class="pinion" cx="${ROATA.x}" cy="${ROATA.y}" r="${PINION}"/>
  <path class="teava" d="M60 184Q60 130 150 130H280"/><path class="teava evacuare" d="M380 130H470Q520 130 520 180V220"/>
  <circle class="carter" cx="${C.x}" cy="${C.y}" r="112"/>
  <path class="cilindru" d="M${C.x - 72} ${CHIULASA}H${C.x + 72}V322H${C.x - 72}Z"/>
  <rect id="gaz" x="${C.x - 66}" y="${CHIULASA}" width="132" height="10"/><g id="bobite">${BOBITE.map(() => '<circle r="5"/>').join('')}</g>
  <g id="supapa-in"><path class="supapa" d="M${C.x - 40} 96V${CHIULASA + 4}M${C.x - 58} ${CHIULASA + 4}H${C.x - 22}"/></g><g id="supapa-out"><path class="supapa" d="M${C.x + 40} 96V${CHIULASA + 4}M${C.x + 22} ${CHIULASA + 4}H${C.x + 58}"/></g>
  <rect class="chiulasa" x="${C.x - 78}" y="112" width="156" height="34" rx="6"/>
  <g id="piston">${PISTON(C.x)}</g>
  <g id="fumul">${[0, 1, 2].map(() => '<circle class="fum" r="13"/>').join('')}</g>
  <g id="manivela"><circle class="volant" cx="${C.x}" cy="${C.y}" r="88"/><path id="lant" class="lant" d="M${C.x} ${C.y - PINION}L${ROATA.x} ${ROATA.y - PINION}A${PINION} ${PINION} 0 0 1 ${ROATA.x} ${ROATA.y + PINION}L${C.x} ${C.y + PINION}A${PINION} ${PINION} 0 0 1 ${C.x} ${C.y - PINION}"/><circle class="pinion" cx="${C.x}" cy="${C.y}" r="${PINION}"/>
    <path id="biela" class="tija"/><circle id="bila" class="maneta-bila" r="21"/><circle class="atins" cx="${C.x}" cy="${C.y}" r="126"/></g>
  <g id="bujia"><circle id="aura" class="aura" cx="${BUJIE.x}" cy="${BUJIE.y}" r="56"/><path class="bujie-fir" d="M${C.x} 56Q${C.x} 16 ${C.x + 90} 14"/><path class="bujie" d="M${C.x - 13} 54H${C.x + 13}V94H${C.x + 20}V114H${C.x - 20}V94H${C.x - 13}Z"/><path class="supapa" d="M${C.x} 146V156"/>
    <path id="scanteie" class="scanteie" transform="translate(${C.x} 174)" d="M6 -26L-18 4H-2L-10 30L20 -6H4Z"/><rect class="atins" x="${BUJIE.x - 80}" y="0" width="160" height="150"/></g>
  <g id="acceleratie"><path class="sant" d="M${SANT.x0} ${SANT.y}H${SANT.x1}"/><path class="sageata mica" d="M${SANT.x1 + 40} ${SANT.y - 16}L${SANT.x1 + 60} ${SANT.y}L${SANT.x1 + 40} ${SANT.y + 16}"/><g id="maneta"><circle class="atins" r="80"/><circle class="maneta-bila" r="50"/><path class="segment" d="M-14 -20V20M0 -20V20M14 -20V20"/></g></g>
  <g id="inainte" class="piesa" transform="translate(930 ${SANT.y})">${MAI_DEPARTE}</g>${MANA}`;

// Rundele: motorul cu un cilindru; fără benzină; îl montezi tu; doi cilindri; patru; roata dințată la deal.
const RUNDE = [{}, { benzina: true }, { monteaza: true }, { cilindri: 2 }, { cilindri: 4 }, { deal: true }];
const PIESE = {
  // Locurile sunt cele adevărate, cu pistonul jos: așa pornește motorul.
  piston: { loc: { x: C.x, y: C.y + R - BIELA }, desen: PISTON(0) },
  biela: { loc: { x: C.x, y: C.y + R - BIELA / 2 }, scara: 0.84, desen: `<path class="tija" d="M0 ${-BIELA / 2}V${BIELA / 2}"/><circle class="maneta-bila" cy="${BIELA / 2}" r="21"/><circle class="piston" cy="${-BIELA / 2}" r="17"/>` },
  bujia: { loc: BUJIE, desen: '<path class="bujie" d="M-13 -46H13V-6H20V14H-20V-6H-13Z"/><path class="supapa" d="M0 16V40"/>' },
};

let indiciu = null;

export default {
  id: 'motor',
  runde: RUNDE.length,
  replici: ['motor-invarte', 'motor-scanteie', 'motor-maneta', 'motor-gata', 'motor-benzina', 'motor-monteaza', ...cilindri.REPLICI, ...deal.REPLICI],

  porneste(svg, { voce, gata, runda }) {
    const cer = RUNDE[runda];
    if (cer.cilindri) { this.pas = cilindri.porneste(svg, { voce, gata, cilindri: cer.cilindri }); return; }
    if (cer.deal) { this.pas = deal.porneste(svg, { voce, gata }); return; }
    svg.innerHTML = DESEN;
    const $ = (s) => svg.querySelector(s);
    const bobite = [...$('#bobite').children];
    const m = { unghi: 180 };      // pornește cu pistonul jos
    let stare = 'invarte', facut = 0, scantei = 0, viteza = 0, trepte = 0, ultimul = m.unghi, ocupat = false, repede = 0;

    $('#mirat').style.display = 'none';
    gsap.set(['#mana', '#scanteie', '#aura', '#acceleratie', '#inainte', '#fumul circle'], { autoAlpha: 0 });
    gsap.set('#maneta', { x: SANT.x0, y: SANT.y });

    function aseaza() {
      const a = (m.unghi * Math.PI) / 180, t = timp(m.unghi);
      const bila = { x: C.x + R * Math.sin(a), y: C.y - R * Math.cos(a) }, bolt = C.y - inaltimePiston(m.unghi, R, BIELA);
      $('#piston').setAttribute('transform', `translate(0 ${bolt})`);
      $('#biela').setAttribute('d', `M${C.x} ${bolt}L${bila.x} ${bila.y}`);
      $('#bila').setAttribute('cx', bila.x);
      $('#bila').setAttribute('cy', bila.y);
      const loc = bolt - CAP - CHIULASA;
      $('#gaz').setAttribute('height', Math.max(0, loc));
      // Fără scânteie nu arde nimic: cât îl învârți cu mâna, benzina doar se strânge și se întinde la loc.
      const ars = stare !== 'invarte' && stare !== 'pregatire', plin = ars ? t : [0, 1, 1, 0][t];
      $('#gaz').setAttribute('fill', CULORI[plin]);
      bobite.forEach((b, i) => {
        b.setAttribute('cx', C.x - 58 + BOBITE[i][0] * 116);
        b.setAttribute('cy', CHIULASA + 6 + BOBITE[i][1] * Math.max(0, loc - 12));
        b.setAttribute('fill', ['#ef7d22', '#ef7d22', '#fff3b8', '#6a767c'][plin]);
      });
      // Supapa din stânga lasă benzina înăuntru, cea din dreapta scoate fumul.
      $('#supapa-in').setAttribute('transform', `translate(0 ${16 * supapa(m.unghi, 0)})`);
      $('#supapa-out').setAttribute('transform', `translate(0 ${16 * supapa(m.unghi, 3)})`);
      $('#roata-mare').setAttribute('transform', `rotate(${m.unghi})`);
      $('#roata-mica').setAttribute('transform', `rotate(${m.unghi * 2})`);
      $('#lant').setAttribute('stroke-dashoffset', -a * PINION);
      const drum = (((a * 100) % 130) + 130) % 130;
      $('#dungi').setAttribute('transform', `translate(${-drum} 0)`);
      const inainte = Math.floor((ultimul - 360) / 720) < Math.floor((m.unghi - 360) / 720);
      const fum = Math.floor((ultimul - 540) / 720) < Math.floor((m.unghi - 540) / 720);
      if (Math.floor(ultimul / 180) !== Math.floor(m.unghi / 180) && stare === 'invarte') sunet.cioc();
      ultimul = m.unghi;
      if (stare !== 'invarte' && inainte) aprinde();
      if (stare !== 'invarte' && fum) scoateFum();
    }

    function aprinde() {
      if (viteza < 700) sunet.poc();
      gsap.fromTo('#scanteie', { autoAlpha: 1, scale: 1.3, transformOrigin: '50% 50%' }, { autoAlpha: 0, scale: 0.7, duration: 0.25, overwrite: true });
    }
    function scoateFum() {
      svg.querySelectorAll('#fumul circle').forEach((el, i) => gsap.fromTo(el, { x: 520, y: 232, scale: 0.6, autoAlpha: 0.85, transformOrigin: '50% 50%' }, { x: 548 + i * 14, y: 262 + i * 16, scale: 1.8, autoAlpha: 0, duration: 0.7, delay: i * 0.08, overwrite: true }));
    }

    indiciu = creeazaIndiciu({
      repeta: voce.repeta,
      ascunde: ascundeMana,
      arata: () => {
        if (pregatire) pregatire.arata();
        else if (stare === 'invarte') arataRotire(C, R);
        else if (stare === 'scanteie') arataMana(BUJIE);
        else if (gsap.getProperty('#inainte', 'opacity') > 0.5) arataMana({ x: 930, y: SANT.y });
        else arataMana({ x: gsap.getProperty('#maneta', 'x'), y: SANT.y }, { x: SANT.x1, y: SANT.y });
      },
    });
    svg.onpointerdown = () => indiciu.atins();
    function cere(noua, id) { stare = noua; voce.spune(id); indiciu.asteapta(); }

    // 1. Cu mâna. Merge în ambele sensuri.
    function rotitCu(d) {
      m.unghi += d;
      facut += Math.abs(d);
      aseaza();
      if (facut >= DE_INVARTIT && !ocupat) laScanteie();
    }
    function laScanteie() {
      ocupat = true;
      indiciu.opreste();
      // Se oprește cu pistonul sus și benzina strânsă, chiar înainte de scânteie.
      const la = Math.ceil((m.unghi - 359) / 720) * 720 + 359;
      gsap.to(m, {
        unghi: la, duration: 0.4 + (la - m.unghi) / 700, ease: 'power1.inOut', onUpdate: aseaza,
        onComplete() {
          ocupat = false;
          gsap.fromTo('#aura', { autoAlpha: 0.2 }, { autoAlpha: 1, duration: 0.5, repeat: -1, yoyo: true });
          cere('scanteie', 'motor-scanteie');
        },
      });
    }
    let u0 = 0;
    const jumatate = () => {
      if (ocupat || stare !== 'invarte') return;
      ocupat = true;
      const de = m.unghi, p = { t: 0 };
      gsap.to(p, { t: 180, duration: 0.6, ease: 'power1.inOut', onUpdate() { m.unghi = de + p.t; aseaza(); }, onComplete() { ocupat = false; rotitCu(0); } });
      facut += 180;
    };
    gest(svg, $('#manivela'), {
      activ: () => stare === 'invarte' && !ocupat,
      incepe(q) { u0 = unghiDeget(q, C); },
      misca(q) {
        const u = unghiDeget(q, C), d = rotit(u0, u);
        u0 = u;
        if (Math.hypot(q.x - C.x, q.y - C.y) > 16 && Math.abs(d) < 90) rotitCu(d);
      },
      atinge: jumatate,
    });

    // 2. Fiecare scânteie împinge pistonul; volantul îl duce două ture, până la următoarea.
    function scanteie() {
      if (stare !== 'scanteie' || ocupat) return;
      ocupat = true;
      scantei++;
      gsap.fromTo('#sapca', { y: 0 }, { y: -26, duration: 0.15, yoyo: true, repeat: 1 });
      gsap.to(m, {
        unghi: m.unghi + 720, duration: [4.5, 3, 2][scantei - 1], ease: 'sine.out', onUpdate: aseaza,
        onComplete() {
          ocupat = false;
          if (scantei < SCANTEI) return;
          gsap.killTweensOf('#aura');
          gsap.set('#aura', { autoAlpha: 0 });
          mergeSingur();
        },
      });
    }
    $('#bujia').addEventListener('pointerdown', scanteie);

    // 3. Merge singur; maneta îl face mai repede.
    let cat = 0;
    function mergeSingur() {
      gsap.to('#acceleratie', { autoAlpha: 1, duration: 0.3 });
      cere('maneta', 'motor-maneta');
      let t = 0;
      gsap.to({}, {
        duration: 1e4, ease: 'none',
        onUpdate() {
          const dt = Math.min(0.05, this.time() - t);
          t = this.time();
          viteza += (260 + 1100 * cat - viteza) * Math.min(1, dt * 2.5);
          m.unghi += viteza * dt;
          aseaza();
          sunet.bucla('motor', cat);
          $('#sofer').setAttribute('transform', `translate(640 ${474 + 3 * cat * Math.sin(t * 40)}) scale(.95)`);
          repede += cat > 0.6 ? dt : 0;
          if (repede > 2 && stare === 'maneta') {
            stare = 'gata';
            voce.spune('motor-gata');
            rundaGata(svg);
            gsap.to('#inainte', { autoAlpha: 1, duration: 0.3 });
          }
        },
      });
    }
    const muta = (x) => { cat = (x - SANT.x0) / (SANT.x1 - SANT.x0); gsap.set('#maneta', { x }); };
    const treapta = () => {
      trepte = (trepte + 1) % 3;
      const p = { x: gsap.getProperty('#maneta', 'x') };
      gsap.to(p, { x: SANT.x0 + ((SANT.x1 - SANT.x0) * trepte) / 2, duration: 0.3, onUpdate: () => muta(p.x) });
    };
    const mergeAcum = () => stare === 'maneta' || stare === 'gata';
    gest(svg, $('#maneta'), {
      activ: mergeAcum,
      incepe: sunet.clic,
      misca: (q) => { muta(Math.max(SANT.x0, Math.min(SANT.x1, q.x))); trepte = Math.round(cat * 2); },
      atinge: treapta,
    });
    $('#inainte').addEventListener('pointerup', () => { if (stare === 'gata') gata(); });

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (pregatire) pregatire.pas();
      else if (stare === 'invarte') jumatate();
      else if (stare === 'scanteie') scanteie();
      else if (stare === 'gata') gata();
      else if (cat < 1) treapta();
    };

    // ---- înainte de pornire: benzina sau montajul ----
    let pregatire = null;
    const incepe = () => { pregatire = null; $('#pregatire').remove(); cere('invarte', 'motor-invarte'); };
    function benzina() {
      const ACASA = { x: 860, y: 640 }, TURNAT = { x: 128, y: 92 };
      gsap.set(['#gaz', '#bobite'], { opacity: 0 });
      $('#pregatire').innerHTML = `<path id="curge" class="jet benzina" d="M190 92Q196 130 214 130H330V200"/><g id="bidonul"><rect class="atins" x="-80" y="-80" width="160" height="160"/>${BIDON}</g>`;
      gsap.set('#bidonul', { ...ACASA, svgOrigin: '0 0' });
      gsap.set('#curge', { autoAlpha: 0 });
      let varsa = false, plin = false, singur = false;
      const p = { t: 0 };
      const umple = gsap.to(p, {
        t: 1, duration: 2.4, ease: 'none', paused: true,
        onUpdate() { sunet.bucla('apa', 0.5); gsap.set(['#gaz', '#bobite'], { opacity: p.t }); },
        onComplete() { plin = true; toarna(false); sunet.pleosc(); gsap.to('#bidonul', { ...ACASA, rotation: 0, autoAlpha: 0, duration: 0.5, onComplete: incepe }); },
      });
      const toarna = (da) => { if (da === varsa) return; varsa = da; gsap.set('#curge', { autoAlpha: da ? 1 : 0 }); if (da) { indiciu.atins(); umple.play(); } else umple.pause(); };
      const deUnulSingur = () => { if (singur || plin) return; singur = true; gsap.to('#bidonul', { ...TURNAT, rotation: 75, duration: 0.6, ease: 'power2.inOut', onComplete: () => toarna(true) }); };
      gest(svg, $('#bidonul'), {
        activ: () => !plin && !singur,
        incepe() { gsap.killTweensOf('#bidonul'); sunet.ia(); },
        misca(q) { const la = Math.hypot(q.x - 170, q.y - 110) < 150; gsap.set('#bidonul', la ? { ...TURNAT, rotation: 75 } : { ...q, rotation: 0 }); toarna(la); },
        atinge: deUnulSingur,
        lasa() { if (plin) return; toarna(false); gsap.to('#bidonul', { ...ACASA, rotation: 0, duration: 0.4 }); },
      });
      pregatire = { arata: () => arataMana(ACASA, TURNAT), pas: deUnulSingur };
      // Fără benzină motorul doar tușește.
      sunet.nuPorneste();
      cere('pregatire', 'motor-benzina');
    }
    function montaj() {
      const nume = amesteca(Object.keys(PIESE)), TAVI = [270, 566, 862];
      gsap.set(['#gaz', '#bobite', '#piston', '#biela', '#bujia'], { opacity: 0 });
      $('#pregatire').innerHTML = `${Object.entries(PIESE).map(([k, p]) => `<g class="umbra-piesa" data-loc="${k}" transform="translate(${p.loc.x} ${p.loc.y})">${p.desen}</g>`).join('')}
        ${TAVI.map((x) => `<rect class="tava" x="${x - 104}" y="556" width="208" height="164" rx="26"/>`).join('')}
        ${nume.map((k) => `<g class="piesa" data-piesa="${k}"><rect class="atins" x="-104" y="-82" width="208" height="164"/><g transform="scale(${PIESE[k].scara ?? 1})">${PIESE[k].desen}</g></g>`).join('')}`;
      const lista = [...svg.querySelectorAll('[data-piesa]')].map((el, i) => ({ el, k: nume[i], acasa: { x: TAVI[i], y: 638 } }));
      const pune = (p) => {
        p.pusa = true;
        gsap.to(p.el, {
          ...PIESE[p.k].loc, duration: 0.35, ease: 'power2.out', overwrite: true,
          onComplete() {
            sunet.pistol();
            gsap.set(p.el, { autoAlpha: 0 });
            gsap.to(`#${p.k}`, { opacity: 1, duration: 0.2 });
            svg.querySelector(`[data-loc="${p.k}"]`).remove();
            if (!lista.every((q) => q.pusa) || p !== ultima) return;
            gsap.to(['#gaz', '#bobite'], { opacity: 1, duration: 0.6 });
            raspunsBun();
            gsap.delayedCall(0.9, incepe);
          },
        });
        ultima = p;
        indiciu.atins();
      };
      let ultima = null;
      const aproape = (k, q) => Math.hypot(q.x - PIESE[k].loc.x, q.y - PIESE[k].loc.y);
      piese(svg, lista, {
        activ: (p) => stare === 'pregatire' && !p.pusa,
        ridica: sunet.ia,
        laTinta: ({ y }) => y < 520,
        pus(p, loc) {
          // Lăsată la locul altei piese, sare înapoi pe tavă.
          const locuri = lista.filter((q) => !q.pusa).map((q) => q.k);
          if (loc && aproape(p.k, loc) > 90 && locuri.sort((a, b) => aproape(a, loc) - aproape(b, loc))[0] !== p.k) { sunet.boing(); gsap.to(p.el, { ...p.acasa, duration: 0.5, ease: 'back.out(1.6)' }); return; }
          pune(p);
        },
      });
      const urmatoarea = () => lista.find((p) => !p.pusa);
      pregatire = { arata: () => { const p = urmatoarea(); if (p) arataMana(p.acasa, PIESE[p.k].loc); }, pas: () => { const p = urmatoarea(); if (p) pune(p); } };
      apar(lista);
      cere('pregatire', 'motor-monteaza');
    }

    aseaza();
    svg.querySelector('#mana').insertAdjacentHTML('beforebegin', '<g id="pregatire"></g>');
    if (cer.benzina) benzina();
    else if (cer.monteaza) montaj();
    else incepe();
  },

  opreste() { indiciu?.opreste(); cilindri.opreste(); deal.opreste(); },
};
