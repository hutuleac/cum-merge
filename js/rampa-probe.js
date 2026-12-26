// Rundele 11–16 din „Proba pe rampă”: rampa trasă la orice înălțime, mașina plină, dealul și săritura peste pârâu.
import { amesteca } from './logica.js';
import { VARF, BAZA, JOS, SCARA, AX, RAZA, BUZA, MAL, GARAJ_DEAL, FRANEAZA, proba, porneste as invinge, pornire, trambulina, TRAMBULINE, deal, pesteDeal, saritura, TRAGE, TOLERANTA } from './rampe.js';
import { peDrum, rulat } from './roata.js';
import { MANA, FUNDAL, DRUM } from './desen.js';
import { MASINA, MASINA_MICA, desenRoata } from './scene/roti.js';
import * as d from './desen-rampa.js';
import { piese, gest, apar } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import { arataMana, ascundeMana } from './mana.js';
import { atingeri, sapcaZboara } from './viu.js';
import * as sunet from './sunet.js';
import { rundaGata } from './sarbatoare.js';

const TAVI = [270, 566, 862], TAVA_Y = 632, GRADE = 180 / Math.PI;
const STALP_X = 238;
const CULORI = ['#e2402f', '#2f7fc1', '#f08c2e'];
const APA_JOS = -48, IN_APA = (BUZA + MAL) / 2; // cât se scufundă și unde plutește

let indiciu = null;
export const opreste = () => indiciu?.opreste();

export function porneste(svg, { voce, gata, cer }) {
  const { fel } = cer, afara = fel !== 'ridica' && fel !== 'plina', peApa = fel.startsWith('sari'), tras = fel === 'ridica' || fel === 'sari-steag';
  const K = afara ? 0.8 : 1; // afară, lumea e mai mică, dar drumul rămâne la aceeași înălțime
  const peEcran = (x, y) => ({ x: x * K, y: DRUM - y * K });
  const poz = { x: -160, h: 0, dip: 0 };
  let stare = 'asteapta', lista = [], stat = null, tramb = fel === 'sari-steag' ? 'buna' : null, incercari = 0, rotit = [0, 0], cade = null;

  const tavi = tras ? '' : TAVI.map((x) => `<rect class="tava" x="${x - 104}" y="${TAVA_Y - 76}" width="208" height="164" rx="26"/>`).join('');
  svg.innerHTML = `${afara ? d.AFARA : FUNDAL}${fel === 'ridica' ? d.SUPRAFATA : ''}
    <g id="lume" transform="translate(0 ${DRUM}) scale(${K})">${fel === 'deal' ? d.drumDeal : peApa ? d.drumParau : ''}
      <g id="semne"></g><g id="rampa"></g><g id="trambulina"></g>${tras ? `<g transform="translate(${STALP_X} 0)">${d.STALP}<g id="gradatii"></g></g>` : ''}
      <g id="garaj-spate">${d.GARAJ_SPATE}</g>${tras ? `<g id="tinta" transform="translate(${cer.tinta} 0)">${d.COVOR}${d.STEAG_TINTA}</g>` : ''}
      ${MASINA}<g id="stropi"></g>${peApa ? d.APA : ''}<g id="chingi">${d.CHINGI}</g><g id="garaj-fata">${d.GARAJ_FATA}</g>
      ${tras ? `<g id="maner" class="piesa"><rect class="atins" x="150" y="-430" width="200" height="500"/><g id="buton">${d.MANER}</g></g>` : ''}
      ${afara ? d.IARBA_FATA : ''}</g>
    ${tavi}<g id="locuri"></g><g id="rampele"></g>${MANA}`;
  const $ = (s) => svg.querySelector(s);
  $('#osii').style.display = $('#mirat').style.display = 'none';
  for (const id of ['#roata-spate', '#roata-fata']) $(id).innerHTML = desenRoata('rotunda');
  gsap.set(['#mana', '#chingi', '#garaj-spate', '#garaj-fata'], { autoAlpha: 0 });
  if (fel === 'ridica') $('#suprafata').setAttribute('class', `suprafata ${cer.drum}`);
  if (tramb) $('#trambulina').innerHTML = d.trambulinaMare(tramb);
  atingeri(svg, { activ: () => stare === 'alege', mica: true });

  // --- Mașina ---
  const sol = (x) => (afara ? pornire(poz.h)(x) + (fel === 'deal' ? deal(x) : tramb && x < BUZA + 2 * AX ? trambulina(TRAMBULINE[tramb])(x) : 0) : x <= VARF ? poz.h : x >= JOS ? 0 : (poz.h * (JOS - x)) / BAZA);
  let hDesenat = -1;
  // `y`: mijlocul dintre osii, deasupra drumului. Când se lasă pe arcuri, roțile rămân jos.
  function pune({ x, y, unghi }) {
    const rot = -unghi * GRADE, roti = ['#roata-spate', '#roata-fata'];
    $('#masina').setAttribute('transform', `translate(${x} ${poz.dip - y}) rotate(${rot}) scale(${SCARA})`);
    roti.forEach((id, i) => $(id).setAttribute('transform', `translate(${i ? 150 : -150} ${-poz.dip / SCARA}) rotate(${rotit[i] - rot})`));
    $('#chingi').setAttribute('transform', `translate(${x} ${-y})`);
  }
  function aseaza() {
    if (poz.h !== hDesenat) {
      hDesenat = poz.h;
      $('#rampa').innerHTML = poz.h > 1 ? (afara ? d.rampaDeAfara(poz.h) : `<g transform="translate(${VARF} 0)">${d.pana(poz.h)}</g>`) : '';
      if (tras) $('#buton').setAttribute('transform', `translate(${STALP_X} ${-poz.h})`);
    }
    const p = peDrum(sol, poz.x, AX, RAZA);
    if (stat && stat.x !== poz.x) rotit = rotit.map((g, i) => g + (rulat(stat.roti[i], p.roti[i]) / RAZA) * GRADE);
    stat = { x: poz.x, roti: p.roti };
    pune({ x: poz.x, ...p });
  }
  const mergi = (x, altele) => gsap.to(poz, { x, ...altele, onUpdate: aseaza });
  // Merge după o mișcare calculată: `la(t)` dă locul.
  function ruleaza({ timp, la }, dela, onComplete) {
    const m = { t: 0 };
    let x0 = dela + la(0);
    gsap.to(m, { t: timp, duration: timp, ease: 'none', onComplete, onUpdate() {
      poz.x = dela + la(m.t);
      aseaza();
      sunet.bucla('rulare', Math.min(1, Math.abs(poz.x - x0) / 7));
      x0 = poz.x;
    } });
  }
  const seLasa = (cat) => gsap.fromTo(poz, { dip: cat }, { dip: 0, duration: 0.7, ease: 'elastic.out(1, 0.35)' });

  // --- Cerința și indiciul ---
  const manaLa = () => {
    if (tras) { const a = peEcran(STALP_X, poz.h), sus = poz.h < 110 ? 70 : -70; return [a, { x: a.x, y: a.y - sus }]; }
    if (stare === 'ghici') return [{ x: TAVI[1], y: TAVA_Y }, { x: TAVI[1], y: DRUM - 60 }];
    const p = lista.filter((q) => !q.pusa), q = p[Math.floor(Math.random() * p.length)];
    return [q.acasa, fel === 'sari' ? peEcran(520, 20) : { x: 90, y: DRUM - 120 }];
  };
  indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => arataMana(...manaLa()) });
  svg.onpointerdown = () => indiciu.atins();
  function cere(id, noua = 'alege') {
    stare = noua;
    voce.spune(id);
    indiciu.asteapta();
  }
  const iar = (noua = 'alege') => { stare = noua; indiciu.asteapta(); };
  function opresteCererea(noua) { stare = noua; indiciu.opreste(); }

  function tavaCu(desene, pus, laTinta) {
    $('#rampele').innerHTML = desene.map((g) => `<g class="piesa"><rect class="atins" x="-104" y="-76" width="208" height="164"/>${g.desen}</g>`).join('');
    lista = [...$('#rampele').children].map((el, i) => ({ el, ...desene[i], acasa: { x: TAVI[desene.length === 1 ? 1 : i], y: TAVA_Y } }));
    gsap.set(lista.map((p) => p.el), { autoAlpha: 0 }); // până vin pe tăvi
    piese(svg, lista, { activ: (p) => (stare === 'alege' || stare === 'ghici') && !p.pusa, ridica: sunet.ia, laTinta, pus });
    apar(lista);
  }
  function inapoiPeTavi() {
    lista.forEach((p) => gsap.set(p.el, { ...p.acasa, scale: 1 }));
    gsap.to(lista.map((p) => p.el), { autoAlpha: 1, duration: 0.25 });
  }

  // --- Sfârșitul unei încercări ---
  function reusita(replica = 'rampa-bine') {
    stare = 'gata';
    sunet.claxon();
    voce.spune(replica, false);
    sapcaZboara(svg, 0.3);
    rundaGata(svg, gata);
    gsap.delayedCall(2.1, () => { sunet.vruum(); mergi(1500 / K + 100, { duration: 1.4, ease: 'power2.in', onComplete: gata }); });
  }
  // Cât a lipsit sau cât a trecut: o săgeată de la mașină la țintă.
  function catLipseste(tinta, sus) {
    const s = poz.x < tinta ? -1 : 1, capat = tinta + s * 8;
    // La steag, dreaptă, pe sub pânza lui; la garaj, pe deasupra.
    const linie = sus ? `M${poz.x} -110Q${(poz.x + tinta) / 2} ${-sus - 100} ${tinta} ${-sus}M${tinta + s * 24} ${-sus - 26}L${tinta} ${-sus}L${tinta + s * 32} ${-sus + 8}` : `M${poz.x} -118H${capat}m${s * 20} -16L${capat} -118l${s * 20} 16`;
    $('#garaj-spate').insertAdjacentHTML('beforebegin', `<path id="cat-lipseste" class="balon-lipsa" d="${linie}"/>`);
    gsap.from('#cat-lipseste', { opacity: 0, duration: 0.3, repeat: 2, yoyo: true });
    gsap.delayedCall(2.2, () => $('#cat-lipseste')?.remove());
  }
  function semn(x, y, desen) {
    $('#semne').insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${-y})"><g>${desen}</g></g>`);
    gsap.from($('#semne').lastElementChild.firstElementChild, { scaleY: 0, transformOrigin: '0% 100%', duration: 0.4, ease: 'back.out(2)' });
  }

  // --- Pârâul ---
  function stropi(x, n) {
    for (let i = 0; i < n; i++) {
      $('#stropi').insertAdjacentHTML('beforeend', `<path fill="#4aa5d0" stroke="#fff" stroke-width="1.5" d="M0 -11Q9 2 0 8Q-9 2 0 -11Z"/>`);
      const el = $('#stropi').lastElementChild, u = i / (n - 1) - 0.5, r = Math.random(), sus = (60 + 130 * (1 - Math.abs(u) * 1.5)) * (0.5 + 0.5 * r), t = 0.3 + sus / 700, delay = 0.12 * Math.random();
      gsap.set(el, { x: x + u * 130, y: 10, scale: 0.8 + 0.9 * r, autoAlpha: 0 });
      gsap.set(el, { autoAlpha: 1, delay });
      gsap.to(el, { x: x + u * (260 + 120 * r), duration: 2 * t, delay, ease: 'none' });
      gsap.to(el, { y: 10 - sus, duration: t, delay, ease: 'power2.out', yoyo: true, repeat: 1, onComplete: () => el.remove() });
    }
  }
  // Alunecă de pe mal cu spatele în apă, se scufundă până la uși și plutește.
  function inApa(jos) {
    cade = { x: jos.x, y: jos.y + RAZA, unghi: jos.unghi };
    const arata = () => pune(cade), peMal = jos.x + AX > MAL;
    gsap.timeline({ onUpdate: arata })
      .to(cade, { x: IN_APA, duration: 0.55, ease: 'power1.inOut' }, 0)
      .to(cade, { y: APA_JOS + RAZA - 14, duration: 0.45, ease: 'power2.in' }, 0)
      .to(cade, { unghi: peMal ? 0.42 : -0.2, duration: 0.3, ease: 'power1.out' }, 0)
      .call(() => { sunet.pleosc(); stropi(cade.x, 24); voce.spune('rampa-pleosc', false); }, null, 0.36)
      .to(cade, { unghi: 0, duration: 0.6, ease: 'back.out(2.5)' }, 0.45)
      .to(cade, { y: APA_JOS + RAZA, duration: 0.6, ease: 'back.out(3)' }, 0.5)
      .to(cade, { unghi: 0.04, y: '+=5', duration: 0.4, yoyo: true, repeat: 3, ease: 'sine.inOut' })
      .call(sunet.hihi, null, 1.3)
      .call(macara, null, '+=0.1');
  }
  // Macaraua o ridică pe deasupra și o pune înapoi pe rampă.
  function macara() {
    const c = cade ?? { x: poz.x, y: RAZA, unghi: 0 }, sus = peDrum(sol, VARF, AX, RAZA), q = { a: 0 };
    let ud = !!cade;
    const arata = () => { pune(c); if (ud && c.y > 70) { ud = false; stropi(c.x, 5); } };
    $('#chingi').setAttribute('transform', `translate(${c.x} ${-c.y})`);
    gsap.timeline({ onUpdate: arata })
      .fromTo('#chingi', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 })
      .call(sunet.prinde)
      .to(c, { y: sus.y + 90, duration: 0.9, ease: 'power1.inOut' }, '+=0.15')
      .to(c, { x: VARF, duration: 1.1, ease: 'sine.inOut' }, '-=0.15')
      .to(c, { unghi: 0.05, duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, '<')
      .to(c, { y: sus.y, unghi: sus.unghi, duration: 0.6, ease: 'power1.in' })
      .call(() => { cade = null; stat = null; poz.x = VARF; aseaza(); sunet.buf(); seLasa(5); })
      .to('#chingi', { autoAlpha: 0, duration: 0.3 })
      .to(q, { a: 1, duration: 0.2, onComplete: dinNou });
  }
  // Prin aer, apoi pe roți: întâi atinge fața, spatele cade imediat după ea.
  function sari(s, laSfarsit) {
    const m = { t: 0 }, tura = s.m.v / RAZA * GRADE, rot0 = [...rotit];
    sunet.sus();
    gsap.to(m, {
      t: s.zbor.timp, duration: s.zbor.timp, ease: 'none',
      onUpdate() { const p = s.zbor.la(m.t); rotit = rot0.map((g) => g + tura * m.t); pune({ ...p, y: p.y + RAZA }); poz.x = p.x; },
      onComplete() {
        if (!s.trece) { inApa(s.jos); return; }
        sunet.buf();
        seLasa(9);
        const t1 = (2 * (s.oprire - s.jos.x)) / s.zbor.vx, r1 = [...rotit], q = { p: 0 };
        gsap.to(q, {
          p: 1, duration: t1, ease: 'power1.out', // frânare uniformă, de la viteza cu care a aterizat
          onUpdate() {
            const f = Math.max(0, 1 - (q.p * (s.oprire - s.jos.x)) / s.zbor.vx / 0.14), unghi = s.jos.unghi * f * f;
            poz.x = s.jos.x + (s.oprire - s.jos.x) * q.p;
            rotit = r1.map((g) => g + ((poz.x - s.jos.x) / RAZA) * GRADE);
            pune({ x: poz.x, y: RAZA + AX * Math.abs(Math.sin(unghi)), unghi });
            sunet.bucla('rulare', 1 - q.p);
          },
          onComplete() { stat = null; aseaza(); laSfarsit(); },
        });
      },
    });
  }
  // S-a întors din vale: dă înapoi, urcă la loc și încearcă altceva.
  function sAIntors() {
    sunet.hihi();
    voce.spune('rampa-inapoi', false);
    gsap.delayedCall(1.3, inapoi);
  }
  function inapoi() {
    if (fel === 'deal' || fel === 'plina') gsap.to(poz, { h: 0, duration: 0.4, onUpdate: aseaza });
    mergi(VARF, { duration: 1.4, ease: 'power2.inOut', delay: 0.4, onComplete: dinNou });
  }
  function dinNou() {
    if (fel === 'sari') gsap.to('#trambulina', { autoAlpha: 0, duration: 0.25, onComplete() { tramb = null; $('#trambulina').innerHTML = ''; inapoiPeTavi(); iar(); } });
    else if (fel === 'plina') { gsap.to(['#garaj-spate', '#garaj-fata'], { autoAlpha: 0, duration: 0.3 }); inapoiPeTavi(); arataLocurile(true); iar('ghici'); }
    else if (tras) { gsap.to('#buton', { autoAlpha: 1, duration: 0.25 }); iar(); } else { inapoiPeTavi(); iar(); }
  }

  // --- 11, 12, 16: rampa trasă ---
  const maiSus = (h) => Math.max(TRAGE[fel][0], Math.min(TRAGE[fel][1], h));
  function maner() {
    let h0 = 0, y0 = 0;
    const inLume = (p) => (DRUM - p.y) / K;
    gest(svg, $('#maner'), {
      activ: () => stare === 'alege',
      incepe(p) { gsap.killTweensOf(poz, 'h'); h0 = poz.h; y0 = inLume(p); sunet.ia(); },
      misca(p) { poz.h = maiSus(h0 + inLume(p) - y0); aseaza(); },
      atinge: () => urca(maiSus(y0)),
      lasa: () => { if (stare === 'alege') daDrumul(); },
    });
  }
  function urca(h) {
    opresteCererea('montare');
    gsap.to(poz, { h, duration: 0.5, ease: 'power2.inOut', onUpdate: aseaza, onComplete: daDrumul });
  }
  function daDrumul() {
    opresteCererea('merge');
    sunet.prinde();
    gsap.to('#buton', { autoAlpha: 0, duration: 0.25 });
    gsap.delayedCall(0.35, () => {
      if (fel === 'sari-steag') { pleacaSiSare(); return; }
      // Prea joasă: frecarea o ține pe loc.
      if (!invinge(poz.h, cer.drum)) {
        sunet.scartie();
        gsap.to(poz, { x: VARF + 5, duration: 0.12, yoyo: true, repeat: 5, onUpdate: aseaza, onComplete: () => { sunet.hihi(); gsap.delayedCall(0.6, dinNou); } });
        return;
      }
      sunet.vruum();
      ruleaza(proba(poz.h, cer.drum), VARF, laSteag);
    });
  }
  function laSteag() {
    if (Math.abs(poz.x - cer.tinta) <= TOLERANTA) { reusita('rampa-steag'); return; }
    // Fanionul și semnul de pe stâlp au aceeași culoare: atât de sus, până acolo.
    const c = CULORI[incercari++ % 3];
    $('#semne').querySelector(`[data-c="${c}"]`)?.parentNode.parentNode.remove();
    $('#gradatii').querySelector(`[data-c="${c}"]`)?.remove();
    semn(poz.x, 0, `<g data-c="${c}">${d.fanion(c)}</g>`);
    $('#gradatii').insertAdjacentHTML('beforeend', `<path data-c="${c}" fill="${c}" stroke="#23404a" stroke-width="3" d="M9 ${-poz.h}l22 -12v24Z"/>`);
    catLipseste(cer.tinta);
    const scurt = poz.x < cer.tinta;
    if (scurt) sunet.jos(); else sunet.scrasnet();
    voce.spune(scurt ? 'rampa-scurt' : 'rampa-lung', false);
    gsap.delayedCall(2.2, peApa ? macara : inapoi);
  }

  // --- 13: goală și plină ---
  function goala() {
    sunet.vruum();
    ruleaza(proba(cer.h), VARF, () => {
      sunet.claxon();
      semn(poz.x, 0, `<path class="bat" d="M0 0V-262"/><path class="fanion" d="M0 -264H92V-204H0Z"/><g transform="translate(46 -222) scale(.15)">${MASINA_MICA}</g>`);
      gsap.delayedCall(1.2, () => mergi(VARF, { duration: 1.4, ease: 'power2.inOut', onComplete: bagajele }));
    });
  }
  function bagajele() {
    tavaCu(amesteca([0, 1, 2]).map((i) => ({ i, desen: `<g transform="translate(0 ${[42, 40, 36][i]}) scale(1.15)">${d.BAGAJE[i]}</g>` })), incarca, ({ y }) => y < DRUM + 20);
    cere('rampa-incarca');
  }
  function incarca(p) {
    p.pusa = true;
    const n = lista.filter((q) => q.pusa).length;
    // Cele deja puse țin locul de jos: al n-lea stă deasupra lor.
    const inalt = lista.filter((q) => q.pusa && q !== p).reduce((s, q) => s + [54, 50, 58][q.i], 0);
    const m = peDrum(sol, VARF, AX, RAZA), a = -m.unghi, bx = d.BAGAJ_X * SCARA, by = (d.BAGAJ_Y[0] - inalt) * SCARA;
    gsap.to(p.el, { x: VARF + bx * Math.cos(a) - by * Math.sin(a), y: DRUM - m.y + bx * Math.sin(a) + by * Math.cos(a) - 14, scale: 0.34, duration: 0.35, ease: 'power2.out', onComplete() {
      gsap.set(p.el, { autoAlpha: 0 });
      $('#roata-spate').insertAdjacentHTML('beforebegin', `<g transform="translate(${d.BAGAJ_X} ${d.BAGAJ_Y[0] - inalt})">${d.BAGAJE[p.i]}</g>`);
      sunet.buf();
      seLasa(2 + n * 2);
      if (n === lista.length) { opresteCererea('asteapta'); gsap.delayedCall(0.9, garajul); }
    } });
  }
  function arataLocurile(da) {
    if (da && !$('#locuri').children.length) {
      $('#locuri').innerHTML = cer.locuri.map((x) => `<g class="piesa" transform="translate(${x} ${DRUM})"><rect class="atins" x="-118" y="-184" width="236" height="200"/><path fill="#fff" fill-opacity=".4" stroke="#23606b" stroke-width="6" stroke-dasharray="14 11" stroke-linejoin="round" d="M-100 -2V-104L0 -166L100 -104V-2Z"/></g>`).join('');
      [...$('#locuri').children].forEach((el, i) => el.addEventListener('pointerup', () => { if (stare === 'ghici') puneGarajul(i); }));
    }
    gsap.to('#locuri', { autoAlpha: da ? 1 : 0, duration: 0.3 });
  }
  function garajul() {
    gsap.to([...svg.querySelectorAll('.tava')].filter((_, i) => i !== 1), { autoAlpha: 0, duration: 0.3 });
    tavaCu([{ desen: `<g transform="translate(0 74) scale(.72)">${d.GARAJ_SPATE}${d.GARAJ_FATA}</g>` }], (p, loc) => {
      if (loc) { puneGarajul(cer.locuri.reduce((b, x, i) => (Math.abs(x - loc.x) < Math.abs(cer.locuri[b] - loc.x) ? i : b), 0)); return; }
      // Garajul atins sare și arată unde se poate pune: locul îl alege copilul.
      gsap.to(p.el, { y: TAVA_Y - 26, duration: 0.18, yoyo: true, repeat: 3 });
      gsap.fromTo([...$('#locuri').children].map((el) => el.lastElementChild), { opacity: 0.2 }, { opacity: 1, duration: 0.3, repeat: 3, yoyo: true });
    }, ({ y }) => y < DRUM + 20);
    arataLocurile(true);
    cere('rampa-plina', 'ghici');
  }
  function puneGarajul(i) {
    opresteCererea('merge');
    const x = cer.locuri[i], p = lista[0].el;
    gsap.killTweensOf(p, 'x,y,scale');
    arataLocurile(false);
    gsap.timeline()
      .to(p, { x, y: DRUM - 74, scale: 1 / 0.72, duration: 0.35, ease: 'power2.out' })
      .set(p, { autoAlpha: 0 })
      .set(['#garaj-spate', '#garaj-fata'], { x, y: 0, autoAlpha: 1 })
      .call(sunet.prinde)
      .to({}, { duration: 0.4 })
      .call(() => {
        sunet.vruum();
        ruleaza(proba(cer.h), VARF, () => {
          if (i === cer.buna) { reusita(); return; }
          catLipseste(x, 196);
          sunet.boing();
          gsap.fromTo(['#garaj-spate', '#garaj-fata'], { y: 0 }, { y: -26, duration: 0.2, yoyo: true, repeat: 3, ease: 'power2.out' });
          voce.spune(poz.x < x ? 'rampa-scurt' : 'rampa-lung', false);
          gsap.delayedCall(2.2, () => mergi(VARF, { duration: 1.4, ease: 'power2.inOut', onComplete: dinNou }));
        });
      });
  }

  // --- 14: dealul ---
  function monteaza(p) {
    opresteCererea('montare');
    gsap.timeline()
      .to(p.el, { ...peEcran(VARF + 30, 40), duration: 0.3, ease: 'power2.out' })
      .to(lista.map((q) => q.el), { autoAlpha: 0, duration: 0.2 })
      .call(sunet.prinde)
      .to(poz, { h: p.h, duration: 0.7, ease: 'back.out(1.4)', onUpdate: aseaza })
      .call(() => {
        const r = pesteDeal(p.h);
        sunet.vruum();
        ruleaza(r.m, 0, () => {
          if (r.trece) { // viteza de aici se duce uniform, până la garaj
            sunet.scrasnet();
            mergi(GARAJ_DEAL, { duration: (2 * (GARAJ_DEAL - FRANEAZA)) / r.m.v, ease: 'power1.out', onComplete: () => reusita() });
            return;
          }
          if (!$(`#semne [data-h="${p.h}"]`)) semn(r.m.varf, deal(r.m.varf), `<g data-h="${p.h}"><path class="bat" d="M0 0V-96"/><path class="fanion" d="M0 -98H76V-46H0Z"/><g transform="translate(34 -52) scale(.17)">${d.pana(p.h)}</g></g>`);
          sAIntors();
        });
      }, null, '+=0.4');
  }

  // --- 15, 16: săritura ---
  function pleacaSiSare() {
    const s = saritura(poz.h, tramb);
    sunet.vruum();
    ruleaza(s.m, 0, () => { if (s.sare) sari(s, fel === 'sari' ? () => reusita() : laSteag); else sAIntors(); });
  }
  function puneTrambulina(p) {
    opresteCererea('montare');
    gsap.timeline()
      .to(p.el, { ...peEcran(520, 30), duration: 0.3, ease: 'power2.out' })
      .to(lista.map((q) => q.el), { autoAlpha: 0, duration: 0.2 })
      .call(() => { tramb = p.fel; $('#trambulina').innerHTML = d.trambulinaMare(tramb); sunet.lemn(); })
      .fromTo('#trambulina', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 })
      .call(pleacaSiSare, null, '+=0.4');
  }

  // --- Începutul ---
  function laInceput() {
    if (tras) { cere(fel === 'ridica' ? 'rampa-ridica' : 'rampa-sari-steag'); return; }
    if (fel === 'plina') { goala(); return; }
    if (fel === 'deal') tavaCu(amesteca(cer.piese).map((h) => ({ h, desen: `<g transform="translate(-10 62)">${d.pana(h, 0.52)}</g>` })), monteaza, ({ y }) => y < DRUM + 20);
    else tavaCu(amesteca(cer.piese).map((f) => ({ fel: f, desen: `<g transform="translate(0 62)">${d.trambulinaMica(f)}</g>` })), puneTrambulina, ({ y }) => y < DRUM + 20);
    cere(fel === 'deal' ? 'rampa-deal' : 'rampa-sari');
  }
  const garajLa = fel === 'deal' ? GARAJ_DEAL : fel === 'sari' ? saritura(cer.h, 'buna').oprire : null;
  if (garajLa) { gsap.set(['#garaj-spate', '#garaj-fata'], { x: garajLa }); gsap.to(['#garaj-spate', '#garaj-fata'], { autoAlpha: 1, duration: 0.4 }); }
  if (tras) { maner(); gsap.set('#buton', { autoAlpha: 0 }); }
  const h1 = tras ? Math.max(40, TRAGE[fel][0]) : cer.h;
  mergi(VARF, { duration: 1.6, ease: 'power2.out', onComplete() {
    if (tras) gsap.to('#buton', { autoAlpha: 1, duration: 0.3 });
    if (h1) gsap.to(poz, { h: h1, duration: 0.6, ease: 'power2.out', onUpdate: aseaza, onComplete: laInceput }); else laInceput();
  } });

  // Pentru „?” și probe: face singur pasul la care e jocul.
  return () => {
    if (stare === 'ghici') puneGarajul(cer.buna);
    else if (stare !== 'alege') return;
    else if (tras) urca(cer.bun);
    else if (fel === 'plina') { const p = lista.find((q) => !q.pusa); if (p) incarca(p); }
    else if (fel === 'deal') monteaza(lista.find((p) => p.h === cer.piese[cer.buna]));
    else puneTrambulina(lista.find((p) => p.fel === cer.piese[cer.buna]));
  };
}
