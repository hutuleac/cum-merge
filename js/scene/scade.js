// „Câte rămân?”: numărăm roțile, le scoți pe cele dezumflate, spui câte au rămas, apoi pui altele noi.
// Locurile goale rămân desenate: scăderea se vede. În runda a opta știi câte au rămas și afli câte am scos.
// Rundele 9–16 (`SCADERI_GRELE`): două rânduri de roți stricate, scoți și pui, câte lipsesc sub prelată, câte erau la început.
import { amesteca, variante } from '../logica.js';
import { SCADERI, SCADERI_GRELE, rezultatul, subPrelata, locuri, celMaiAproape } from '../vehicule.js';
import { desenVehicul, roataSus, roataMoaleSus } from '../desen-sus.js';
import { asazaVehiculul, CX, CY, LAZI, LADA_Y, PODEA, BANC, NUMERE, REPLICI_PLECARE, lada, altul, intraVehiculul, pleaca } from '../atelier.js';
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
  runde: SCADERI.length + SCADERI_GRELE.length,
  replici: [
    'scade-scoate-una', 'scade-scoate', 'scade-cate', 'scade-numara', 'scade-scos', 'scade-goale', 'scade-pune-una', 'scade-pune', 'scade-gata',
    'scade-acum', 'scade-ascunse', 'scade-inceput', 'scade-impreuna',
    ...new Set(SCADERI.map((r) => r.fac)), ...REPLICI_PLECARE, ...NUMERE,
  ],

  porneste(svg, { voce, gata, runda }) {
    const grea = SCADERI_GRELE[runda - SCADERI.length], fel = grea?.fel;
    const cer = grea ? altul(grea.variante) : SCADERI[runda], rest = cer.din - cer.scoate, raspunsul = grea ? rezultatul(fel, cer) : cer.invers ? cer.scoate : rest;
    svg.innerHTML = `${PODEA}${BANC}<g id="lazile"></g><g id="vehicul"></g><g id="degete"></g><g id="vechi"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), dupa = (s, f) => gsap.delayedCall(s, f);
    const spune = (id) => voce.spune(id, false); // reacție, nu cerință
    const poz = { x: CX, y: CY, rot: 0, s: 1 };
    const aseaza = () => asazaVehiculul(svg, poz);
    const peEcran = (l) => ({ x: CX + l.x * RIDICAT, y: CY + l.y * RIDICAT });
    const v = altul(cer.vehicule), toate = locuri(v), colt = fel === 'ascuns' && subPrelata(v, cer.scoate);
    const scoase = colt ? toate.filter((l) => colt.locuri.some((q) => q.x === l.x && q.y === l.y)) : amesteca(toate).slice(0, cer.scoate + (cer.apoi ?? 0));
    const ramase = () => toate.filter((l) => !scoase.includes(l) || l.facut);
    let randuri = [scoase.slice(0, cer.scoate), scoase.slice(cer.scoate)].filter((l) => l.length); // roțile se strică pe rând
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
      $('#vehicul').innerHTML = `${desenVehicul(v, toate)}${colt ? coltul() : ''}<g id="cifre"></g><g id="total"><circle class="eticheta" r="50"/><text class="cifra" dy=".35em"></text></g><g id="prelata"><rect x="${-v.lung / 2 - 40}" y="-165" width="${v.lung + 80}" height="330" rx="26" fill="#2f7fc1"/><path fill="none" stroke="#1f5f96" stroke-width="7" stroke-linecap="round" d="${[-0.3, -0.1, 0.1, 0.3].map((k) => `M${k * v.lung} -140Q${k * v.lung + 26} 0 ${k * v.lung} 140`).join('')}"/></g>`;
      gsap.set(['#total', '#prelata'], { autoAlpha: 0 });
      const goale = svg.querySelectorAll('#vehicul .locuri > g');
      toate.forEach((l, i) => { l.el = goale[i]; l.el.setAttribute('class', 'ocupat'); if (fel !== 'inceput' || !scoase.includes(l)) roata(l); });
      $('#degete').innerHTML = toate.map((l) => { const p = peEcran(l); return `<rect class="atins" x="${p.x - 64}" y="${p.y - 64}" width="128" height="128"/>`; }).join('');
      [...$('#degete').children].forEach((el, i) => el.addEventListener('pointerdown', () => atinsLoc(toate[i])));
      intraVehiculul(poz, aseaza, v.id);
      dupa(1.3, () => { sunet.aer(); gsap.to(poz, { s: RIDICAT, duration: 0.7, ease: 'power2.inOut', onUpdate: aseaza }); });
      if (fel === 'inceput') { dupa(2.2, peJos); return; }
      toate.forEach((l, i) => dupa(2.2 + i * 0.7, () => {
        gsap.fromTo(l.roata.firstElementChild.firstElementChild, { fill: '#ffd84d' }, { fill: '#2f3437', duration: 0.7 });
        arataTotal(i + 1);
        spune(`nr-${i + 1}`);
      }));
      dupa(2.2 + cer.din * 0.7 + 0.5, cer.invers ? prelata : colt ? acopera : dezumfla);
    }
    function arataTotal(t) {
      $('#total text').textContent = t;
      gsap.set('#total', { autoAlpha: 1 });
      gsap.fromTo('#total', { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
    }

    // ---- 2. scoți roțile dezumflate ----
    function dezumfla() {
      gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
      const rand = randuri.shift(), primul = !vechi.length;
      if (primul) { $('#lazile').innerHTML = LADA_GOALA; gsap.from('#lada-veche', { autoAlpha: 0, duration: 0.3 }); }
      $('#vechi').insertAdjacentHTML('beforeend', rand.map(() => `<g class="piesa"><rect class="atins" x="-64" y="-64" width="128" height="128"/>${roataMoaleSus()}</g>`).join(''));
      const acum = [...$('#vechi').children].slice(-rand.length).map((el, i) => ({ el, l: rand[i], acasa: peEcran(rand[i]) }));
      vechi = [...vechi, ...acum];
      acum.forEach((p, i) => {
        gsap.set(p.el, { ...p.acasa, autoAlpha: 0 });
        dupa(0.4 + i * 0.35, () => {
          sunet.fas();
          p.l.roata.remove();
          gsap.set(p.el, { autoAlpha: 1 });
          gsap.fromTo(p.el, { scale: 1.25 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
        });
      });
      piese(svg, acum, { activ: (p) => stare === 'scoate' && !p.pusa, ridica: sunet.ia, laTinta: ({ y }) => y > 510, pus: arunca });
      dupa(0.9 + rand.length * 0.35, () => cere('scoate', rand.length === 1 ? 'scade-scoate-una' : 'scade-scoate'));
    }
    function arunca(p) {
      p.pusa = true;
      const k = vechi.filter((q) => q.pusa).length - 1, ultima = vechi.every((q) => q.pusa);
      p.l.el.setAttribute('class', '');
      if (ultima) sta();
      p.acasa = { x: CX - 111 + k * (scoase.length > 4 ? 62 : 74), y: LADA_Y + (k % 2 ? 16 : -12) };
      gsap.to(p.el, { ...p.acasa, scale: 0.72, rotation: k % 2 ? -14 : 18, duration: 0.4, ease: 'power2.in', overwrite: true, onComplete: sunet.buf });
      if (ultima && randuri.length) { dupa(1.1, dezumfla); return; }
      if (ultima) dupa(1.1, () => { gsap.to(['#lada-veche', '#vechi'], { autoAlpha: 0, duration: 0.3 }); dupa(0.4, cer.pune ? () => roti(cer.pune, intreaba) : intreaba); });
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

    // ---- 2c. prelata vine peste spate și rămâne acolo: știi câte erau, le vezi pe celelalte ----
    function coltul() {
      const s = -v.lung / 2 - 40, { sus, jos } = colt, cute = [0.3, 0.62].map((k) => `M${s + k * (sus - s)} -140Q${s + k * (sus - s) + 26} 0 ${s + k * (jos - s)} 140`).join('');
      return `<g id="colt" opacity="0"><path fill="#2f7fc1" stroke="#1f5f96" stroke-width="5" stroke-linejoin="round" d="M${s + 24} -165H${sus}V-70C${sus} 0 ${jos} 0 ${jos} 70V165H${s + 24}Q${s} 165 ${s} 141V-141Q${s} -165 ${s + 24} -165Z"/><path fill="none" stroke="#1f5f96" stroke-width="7" stroke-linecap="round" d="${cute}"/></g>`;
    }
    function acopera() {
      sunet.sus();
      gsap.set('#colt', { opacity: 1 });
      gsap.fromTo('#colt', { x: -800 }, { x: 0, duration: 0.8, ease: 'power2.out' });
      dupa(1.1, () => { sunet.pistol(); scoase.forEach((l) => { l.roata.remove(); l.el.setAttribute('class', ''); }); gsap.fromTo('#colt', { y: 0 }, { y: -8, duration: 0.09, repeat: 7, yoyo: true }); });
      dupa(2.2, intreaba);
    }

    // ---- 2d. roțile scoase stau pe jos, lângă vehicul: câte erau la început? ----
    function peJos() {
      sunet.buf();
      asazaNoi('#vechi', cer.scoate, 130, 482);
      dupa(0.9, intreaba);
    }

    // ---- 3. câte au rămas (sau câte am scos) ----
    const cerinta = cer.invers ? 'scade-scos' : { pune: 'scade-acum', ascuns: 'scade-ascunse', inceput: 'scade-inceput' }[fel] ?? 'scade-cate';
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
      stergeCifrele();
      if (p.cifra !== raspunsul) { numara(); return; }
      sunet.prinde();
      raspunsBun();
      gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
      if (grea) { impreuna(); return; }
      if (!cer.invers) arataTotal(rest);
      dupa(0.4, () => spune(cer.fac));
      dupa(3, () => roti(cer.scoate, intreg));
    }
    // Discul cu cifra stă pe roata de pe vehicul (sau pe locul ei gol) ori pe roata de pe jos.
    const disc = (n, x = 0, y = 0) => `<g class="numar" transform="translate(${x} ${y})"><circle class="disc" r="27"/><text class="cifra mica" dy=".35em">${n}</text></g>`;
    const stergeCifrele = () => svg.querySelectorAll('.numar').forEach((el) => el.remove());
    function numaram(lista, apoi) {
      lista.forEach((l, i) => dupa(i * 0.55, () => {
        if (l.acasa) l.el.insertAdjacentHTML('beforeend', disc(i + 1)); else $('#cifre').insertAdjacentHTML('beforeend', disc(i + 1, l.x, l.y));
        sunet.poc();
        spune(`nr-${i + 1}`);
      }));
      dupa(lista.length * 0.55 + 0.5, apoi);
    }
    // Rundele grele, după răspunsul bun: numărăm împreună, apoi vehiculul primește roțile care îi lipsesc.
    function impreuna() {
      if (colt) { sunet.jos(); gsap.to('#colt', { x: -900, duration: 0.8, ease: 'power2.in' }); }
      dupa(colt ? 1 : 0.5, () => numaram(colt ? scoase : fel === 'inceput' ? [...ramase(), ...noi] : ramase(), () => {
        if (!colt) arataTotal(raspunsul);
        dupa(1.3, () => { stergeCifrele(); roti(scoase.filter((l) => !l.facut).length, intreg); });
      }));
    }
    // Numărăm împreună ce se vede: roțile rămase sau locurile goale.
    function numara() {
      if (grea) {
        sunet.scartie();
        spune('scade-impreuna');
        // Sub prelată numărăm mai departe, până la câte erau; discurile rămân, ca să le vadă pe cele ascunse.
        dupa(0.8, () => numaram(colt ? [...ramase(), ...scoase] : fel === 'inceput' ? [...ramase(), ...noi] : ramase(), () => cere('alege', cerinta)));
        return;
      }
      const lista = cer.invers ? toate.filter((l) => scoase.includes(l)) : ramase();
      sunet.scartie();
      spune(cer.invers ? 'scade-goale' : 'scade-numara');
      lista.forEach((l, i) => dupa(1.8 + i * 0.75, () => {
        $('#cifre').insertAdjacentHTML('beforeend', disc(i + 1, l.x, l.y));
        spune(`nr-${i + 1}`);
      }));
      dupa(1.8 + lista.length * 0.75 + 0.5, () => cere('alege', cerinta));
    }

    // ---- 4. pui roți noi și pleacă întreg ----
    let dupaRoti;
    function asazaNoi(unde, cate, pas, y) {
      $(unde).innerHTML = Array.from({ length: cate }, () => `<g class="piesa"><rect class="atins" x="-70" y="-64" width="140" height="128"/>${roataSus()}</g>`).join('');
      noi = [...$(unde).children].map((el, i) => ({ el, acasa: { x: CX + (i - (cate - 1) / 2) * pas, y } }));
      apar(noi);
      piese(svg, noi, {
        activ: (p) => stare === 'pune' && !p.pusa, ridica: sunet.ia, laTinta: ({ y }) => y < 500,
        pus: (p, unde) => pune(p, unde ? celMaiAproape(scoase, { x: unde.x - CX, y: unde.y - CY }) : scoase.find((l) => !l.facut)),
      });
    }
    function roti(cate, apoi) {
      dupaRoti = apoi;
      gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
      if (fel === 'inceput') gsap.to(lazi.map((p) => p.el), { autoAlpha: 0, duration: 0.25 }); // le are deja pe jos
      else asazaNoi('#lazile', cate, 150, LADA_Y);
      scoase.forEach((l) => l.facut || l.el.setAttribute('class', 'activ'));
      cere('pune', cate === 1 ? 'scade-pune-una' : 'scade-pune');
    }
    function pune(p, l) {
      p.pusa = l.facut = true;
      const de = { x: (gsap.getProperty(p.el, 'x') - CX) / RIDICAT, y: (gsap.getProperty(p.el, 'y') - CY) / RIDICAT }, ultima = noi.every((q) => q.pusa);
      if (ultima) sta();
      gsap.killTweensOf(p.el);
      p.el.style.display = 'none';
      gsap.to(roata(l, de), { x: l.x, y: l.y, duration: 0.45, ease: 'power2.out', onComplete() { sunet.pistol(); l.el.setAttribute('class', 'ocupat'); if (ultima) { scoase.forEach((q) => q.facut || q.el.setAttribute('class', '')); dupa(0.4, dupaRoti); } } });
    }
    function intreg() {
      stare = 'pleaca';
      rundaGata(svg, gata);
      spune('scade-gata');
      gsap.to(poz, { s: 1, duration: 0.6, ease: 'bounce.out', onUpdate: aseaza, onComplete: sunet.buf });
      dupa(2.4, () => pleaca(svg, v, poz, aseaza, spune, gata));
    }

    // Un loc gol primește cea mai apropiată roată nouă; o roată bună doar se clatină.
    function atinsLoc(l) {
      if (stare === 'pune' && scoase.includes(l) && !l.facut) {
        const departe = (p) => Math.abs(p.acasa.x - peEcran(l).x);
        pune(noi.filter((p) => !p.pusa).sort((a, b) => departe(a) - departe(b))[0], l);
      } else if (stare === 'scoate' && l.roata.isConnected) {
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
