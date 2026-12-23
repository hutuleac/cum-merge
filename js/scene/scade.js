// „Câte rămân?”: numărăm roțile, le scoți pe cele dezumflate, spui câte au rămas, apoi pui altele noi.
// Locurile goale rămân desenate: scăderea se vede. În ultima rundă știi câte au rămas și afli câte am scos.
import { amesteca, variante } from '../logica.js';
import { SCADERI, locuri, celMaiAproape } from '../vehicule.js';
import { desenVehicul, roataSus, roataMoaleSus } from '../desen-sus.js';
import { CX, CY, LAZI, LADA_Y, PODEA, BANC, NUMERE, REPLICI_PLECARE, lada, altul, intraVehiculul, pleaca } from '../atelier.js';
import { piese, apar } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { MANA } from '../desen.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const RIDICAT = 1.05; // pe cric, vehiculul e mai aproape de noi
const LADA_GOALA = `<g id="lada-veche" transform="translate(${CX} ${LADA_Y})"><rect class="lada" x="-190" y="-80" width="380" height="164" rx="16"/><rect x="-172" y="-62" width="344" height="128" rx="10" fill="#8a5f2c"/></g>`;
let indiciu = null;

export default {
  id: 'scade',
  runde: SCADERI.length,
  replici: [
    'scade-scoate-una', 'scade-scoate', 'scade-cate', 'scade-numara', 'scade-scos', 'scade-goale', 'scade-pune-una', 'scade-pune', 'scade-gata',
    ...new Set(SCADERI.map((r) => r.fac)), ...REPLICI_PLECARE, ...NUMERE,
  ],

  porneste(svg, { voce, gata, runda }) {
    const cer = SCADERI[runda], rest = cer.din - cer.scoate, raspunsul = cer.invers ? cer.scoate : rest;
    svg.innerHTML = `${PODEA}${BANC}<g id="lazile"></g><g id="vehicul"></g><g id="degete"></g><g id="vechi"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false); // reacție, nu cerință
    const poz = { x: CX, y: CY, rot: 0, s: 1 };
    const aseaza = () => $('#vehicul').setAttribute('transform', `translate(${poz.x} ${poz.y}) rotate(${poz.rot}) scale(${poz.s})`);
    const peEcran = (l) => ({ x: CX + l.x * RIDICAT, y: CY + l.y * RIDICAT });
    const v = altul(cer.vehicule), toate = locuri(v), scoase = amesteca(toate).slice(0, cer.scoate);
    const ramase = () => toate.filter((l) => !scoase.includes(l));
    let stare = 'asteapta', vechi = [], noi = [], lazi = []; // asteapta → scoate → alege → pune → pleaca

    gsap.set('#mana', { autoAlpha: 0 });
    indiciu = creeazaIndiciu({
      repeta: voce.repeta, ascunde: ascundeMana,
      arata() {
        if (stare === 'scoate') arataMana(vechi.find((p) => !p.pusa).acasa, { x: CX, y: LADA_Y });
        else if (stare === 'pune') arataMana(noi.find((p) => !p.pusa).acasa, peEcran(scoase.find((l) => !l.facut)));
        else arataMana(lazi[Math.floor(Math.random() * 3)].acasa);
      },
    });
    svg.onpointerdown = () => indiciu.atins();
    function cere(noua, id) { stare = noua; voce.spune(id); indiciu.asteapta(); }
    function sta() { stare = 'asteapta'; indiciu.opreste(); }

    // ---- 1. vine cu toate roțile și le numărăm ----
    function roata(l, de = l) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      el.innerHTML = `<g${l.vireaza ? ' class="vireaza"' : ''}>${roataSus()}</g>`;
      $('#vehicul .roti').append(el);
      gsap.set(el, { x: de.x, y: de.y });
      l.roata = el;
      return el;
    }
    function incepe() {
      $('#vehicul').innerHTML = `${desenVehicul(v, toate)}<g id="cifre"></g><g id="total"><circle class="eticheta" r="50"/><text class="cifra" dy=".35em"></text></g><g id="prelata"><rect x="${-v.lung / 2 - 40}" y="-165" width="${v.lung + 80}" height="330" rx="26" fill="#2f7fc1"/><path fill="none" stroke="#1f5f96" stroke-width="7" stroke-linecap="round" d="${[-0.3, -0.1, 0.1, 0.3].map((k) => `M${k * v.lung} -140Q${k * v.lung + 26} 0 ${k * v.lung} 140`).join('')}"/></g>`;
      gsap.set(['#total', '#prelata'], { autoAlpha: 0 });
      const goale = svg.querySelectorAll('#vehicul .locuri > g');
      toate.forEach((l, i) => { l.el = goale[i]; l.el.setAttribute('class', 'ocupat'); roata(l); });
      $('#degete').innerHTML = toate.map((l) => { const p = peEcran(l); return `<rect class="atins" x="${p.x - 64}" y="${p.y - 64}" width="128" height="128"/>`; }).join('');
      [...$('#degete').children].forEach((el, i) => el.addEventListener('pointerdown', () => atinsLoc(toate[i])));
      intraVehiculul(poz, aseaza);
      dupa(1.3, () => { sunet.aer(); gsap.to(poz, { s: RIDICAT, duration: 0.7, ease: 'power2.inOut', onUpdate: aseaza }); });
      toate.forEach((l, i) => dupa(2.2 + i * 0.7, () => {
        gsap.fromTo(l.roata.firstElementChild.firstElementChild, { fill: '#ffd84d' }, { fill: '#2f3437', duration: 0.7 });
        arataTotal(i + 1);
        spune(`nr-${i + 1}`);
      }));
      dupa(2.2 + cer.din * 0.7 + 0.5, cer.invers ? prelata : dezumfla);
    }
    function arataTotal(t) {
      $('#total text').textContent = t;
      gsap.set('#total', { autoAlpha: 1 });
      gsap.fromTo('#total', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
    }

    // ---- 2. scoți roțile dezumflate ----
    function dezumfla() {
      gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
      $('#lazile').innerHTML = LADA_GOALA;
      gsap.from('#lada-veche', { autoAlpha: 0, duration: 0.3 });
      $('#vechi').innerHTML = scoase.map(() => `<g class="piesa"><rect class="atins" x="-64" y="-64" width="128" height="128"/>${roataMoaleSus()}</g>`).join('');
      vechi = [...$('#vechi').children].map((el, i) => ({ el, l: scoase[i], acasa: peEcran(scoase[i]) }));
      vechi.forEach((p, i) => {
        gsap.set(p.el, { ...p.acasa, autoAlpha: 0 });
        dupa(0.4 + i * 0.35, () => {
          sunet.fas();
          p.l.roata.remove();
          gsap.set(p.el, { autoAlpha: 1 });
          gsap.fromTo(p.el, { scale: 1.25 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
        });
      });
      piese(svg, vechi, { activ: (p) => stare === 'scoate' && !p.pusa, ridica: sunet.ia, laTinta: ({ y }) => y > 510, pus: arunca });
      dupa(0.9 + cer.scoate * 0.35, () => cere('scoate', cer.scoate === 1 ? 'scade-scoate-una' : 'scade-scoate'));
    }
    function arunca(p) {
      p.pusa = true;
      const k = vechi.filter((q) => q.pusa).length - 1, ultima = vechi.every((q) => q.pusa);
      p.l.el.setAttribute('class', '');
      if (ultima) sta();
      gsap.to(p.el, { x: CX - 111 + k * 74, y: LADA_Y + (k % 2 ? 16 : -12), scale: 0.72, rotation: k % 2 ? -14 : 18, duration: 0.4, ease: 'power2.in', overwrite: true, onComplete: sunet.buf });
      if (ultima) dupa(1.1, () => { gsap.to(['#lada-veche', '#vechi'], { autoAlpha: 0, duration: 0.3 }); dupa(0.4, intreaba); });
    }

    // ---- 2b. invers: sub prelată dispar câteva roți ----
    function prelata() {
      sunet.sus();
      gsap.set('#prelata', { autoAlpha: 1 });
      gsap.fromTo('#prelata', { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' });
      dupa(1, () => { sunet.pistol(); scoase.forEach((l) => { l.roata.remove(); l.el.setAttribute('class', ''); }); gsap.fromTo('#prelata', { y: 0 }, { y: -10, duration: 0.09, repeat: 7, yoyo: true }); });
      dupa(2.1, () => { sunet.jos(); gsap.to('#prelata', { scaleX: 0, transformOrigin: '100% 50%', duration: 0.7, ease: 'power2.inOut', onComplete: () => gsap.set('#prelata', { autoAlpha: 0 }) }); });
      dupa(3, intreaba);
    }

    // ---- 3. câte au rămas (sau câte am scos) ----
    const cerinta = cer.invers ? 'scade-scos' : 'scade-cate';
    function intreaba() {
      const ordine = variante(raspunsul, Math.random, 1, Math.max(6, raspunsul + 2));
      $('#lazile').innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}</g>`).join('');
      lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
      apar(lazi);
      piese(svg, lazi, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < 500, pus: raspuns });
      cere('alege', cerinta);
    }
    function raspuns(p) {
      sta();
      gsap.to(p.el, { ...p.acasa, duration: 0.3 });
      $('#cifre').replaceChildren();
      if (p.cifra !== raspunsul) { numara(); return; }
      sunet.prinde();
      raspunsBun(svg, p.acasa);
      gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
      if (!cer.invers) arataTotal(rest);
      dupa(0.4, () => spune(cer.fac));
      dupa(3, roti);
    }
    // Numărăm împreună ce se vede: roțile rămase sau locurile goale.
    function numara() {
      const lista = cer.invers ? toate.filter((l) => scoase.includes(l)) : ramase();
      sunet.scartie();
      spune(cer.invers ? 'scade-goale' : 'scade-numara');
      lista.forEach((l, i) => dupa(1.8 + i * 0.75, () => {
        $('#cifre').insertAdjacentHTML('beforeend', `<g transform="translate(${l.x} ${l.y})"><circle class="disc" r="27"/><text class="cifra mica" dy=".35em">${i + 1}</text></g>`);
        spune(`nr-${i + 1}`);
      }));
      dupa(1.8 + lista.length * 0.75 + 0.5, () => cere('alege', cerinta));
    }

    // ---- 4. pui roți noi și pleacă întreg ----
    function roti() {
      gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
      $('#lazile').innerHTML = scoase.map(() => `<g class="piesa"><rect class="atins" x="-70" y="-64" width="140" height="128"/>${roataSus()}</g>`).join('');
      noi = [...$('#lazile').children].map((el, i) => ({ el, acasa: { x: CX + (i - (cer.scoate - 1) / 2) * 150, y: LADA_Y } }));
      apar(noi);
      piese(svg, noi, {
        activ: (p) => stare === 'pune' && !p.pusa, ridica: sunet.ia, laTinta: ({ y }) => y < 500,
        pus: (p, unde) => pune(p, unde ? celMaiAproape(scoase, { x: unde.x - CX, y: unde.y - CY }) : scoase.find((l) => !l.facut)),
      });
      scoase.forEach((l) => l.el.setAttribute('class', 'activ'));
      cere('pune', cer.scoate === 1 ? 'scade-pune-una' : 'scade-pune');
    }
    function pune(p, l) {
      p.pusa = l.facut = true;
      const de = { x: (gsap.getProperty(p.el, 'x') - CX) / RIDICAT, y: (gsap.getProperty(p.el, 'y') - CY) / RIDICAT }, ultima = scoase.every((q) => q.facut);
      if (ultima) sta();
      gsap.killTweensOf(p.el);
      p.el.style.display = 'none';
      gsap.to(roata(l, de), { x: l.x, y: l.y, duration: 0.45, ease: 'power2.out', onComplete() { sunet.pistol(); l.el.setAttribute('class', 'ocupat'); if (ultima) dupa(0.4, intreg); } });
    }
    function intreg() {
      stare = 'pleaca';
      rundaGata(svg, gata);
      spune('scade-gata');
      gsap.to(poz, { s: 1, duration: 0.6, ease: 'bounce.out', onUpdate: aseaza, onComplete: sunet.buf });
      dupa(2.6, () => pleaca(svg, v, poz, aseaza, spune, gata));
    }

    // Un loc gol primește cea mai apropiată roată nouă; o roată bună doar se clatină.
    function atinsLoc(l) {
      if (stare === 'pune' && scoase.includes(l) && !l.facut) {
        const departe = (p) => Math.abs(p.acasa.x - peEcran(l).x);
        pune(noi.filter((p) => !p.pusa).sort((a, b) => departe(a) - departe(b))[0], l);
      } else if (stare === 'scoate' && !scoase.includes(l)) {
        sunet.cioc();
        gsap.fromTo(l.roata, { rotation: -7, transformOrigin: '50% 50%' }, { rotation: 7, duration: 0.08, repeat: 3, yoyo: true, onComplete: () => gsap.set(l.roata, { rotation: 0 }) });
      }
    }

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'scoate') vechi.filter((p) => !p.pusa).forEach(arunca);
      else if (stare === 'alege') raspuns(lazi.find((p) => p.cifra === raspunsul));
      else if (stare === 'pune') scoase.filter((l) => !l.facut).forEach(atinsLoc);
    };
    incepe();
  },

  opreste() { indiciu?.opreste(); },
};
