// „Câte roți?”, rundele 9–16 (`CATE_GRELE`): iei exact câte roți trebuie, găsești vehiculul după cifră,
// alegi două lăzi care ajung împreună, afli câte roți le trebuie la două vehicule deodată.
// Roțile alese se pun mereu, le numărăm împreună, apoi se vede dacă lipsesc sau prisosesc.
import { variante, amesteca } from './logica.js';
import { locuri, celMaiAproape, perechea } from './vehicule.js';
import { desenVehicul, roataSus } from './desen-sus.js';
import { asazaVehiculul, salta, CX, CY, LAZI, LADA_Y, PODEA, BANC, lada, altul, intraVehiculul, pleaca } from './atelier.js';
import { piese, apar, punctSvg } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import { arataMana, ascundeMana } from './mana.js';
import { MANA } from './desen.js';
import * as sunet from './sunet.js';
import { glas } from './glas.js';
import { rundaGata } from './sarbatoare.js';

const dupa = (s, f) => gsap.delayedCall(s, f);
const repeta = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const podeaCu = (linii) => `<rect class="podea" x="-2000" y="-1500" width="5200" height="4000"/><path class="marcaj" d="${linii.map((y) => `M-2000 ${y}H3200`).join('')}"/>`;
const CIFRA = '<circle class="eticheta" r="50"/><text class="cifra" dy=".35em" style="font-size:68px"></text>';

// Lada cu cifră și cu roțile ei desenate dedesubt: două cifre se adună mai ușor când ai ce număra.
const ladaPlina = (n) => `${lada('')}<text class="cifra" y="-16" dy=".35em" style="font-size:84px">${n}</text>
  ${repeta(n, (i) => `<rect x="${(i - (n - 1) / 2) * 19 - 6.5}" y="36" width="13" height="26" rx="4" fill="#2f3437"/>`)}`;

// Grămada de pe jos, căruciorul tras de un mic tractor de atelier și locurile roților în el.
const GRAMADA = [[172, 692, 12], [282, 704, -24], [390, 690, 40], [226, 648, -52], [338, 654, 8], [178, 606, 70], [286, 604, -14], [392, 616, -36], [236, 572, 28], [344, 566, -60], [290, 652, 84]];
const CARUT = { x: 668, y: 645 }, TRACTOR = { x: 942, y: 645 };
const inCarut = (k) => ({ x: CARUT.x + ((k % 4) - 1.5) * 95, y: CARUT.y + (Math.floor(k / 4) - 1) * 51 });
const DESEN_CARUT = `<rect class="atins" x="-206" y="-90" width="412" height="180"/>${[-120, 120].map((x) => [-86, 86].map((y) => `<rect class="cauciuc-sus" x="${x - 26}" y="${y - 10}" width="52" height="20" rx="7"/>`).join('')).join('')}
  <path class="sasiu" d="M190 -7H236V7H190Z"/><rect class="punte" x="-198" y="-82" width="396" height="164" rx="12"/><path class="scanduri" d="M-190 -27H190M-190 27H190"/>`;
const DESEN_TRACTOR = `<rect class="atins" x="-68" y="-85" width="150" height="170"/>${[-34, 42].map((x) => [-50, 50].map((y) => `<rect class="cauciuc-sus" x="${x - 20}" y="${y - 11}" width="40" height="22" rx="7"/>`).join('')).join('')}
  <rect x="-60" y="-48" width="130" height="96" rx="20" fill="#f5b81f" stroke="#c98a10" stroke-width="5"/><rect class="interior" x="-46" y="-36" width="70" height="72" rx="14"/>
  <path class="volan gros" d="M34 -18V18"/><circle class="blana" cx="4" cy="-24" r="9"/><circle class="blana" cx="4" cy="24" r="9"/><circle class="blana" cx="-12" cy="0" r="25"/>
  <path class="cozoroc" d="M2 -20Q30 -14 30 0Q30 14 2 20Z"/><circle class="sapca" cx="-11" r="20"/><rect class="far-sus" x="63" y="-38" width="9" height="20" rx="4"/><rect class="far-sus" x="63" y="18" width="9" height="20" rx="4"/>`;

// Bariera unei benzi, văzută de sus: stâlpul e la marginea benzii, iar brațul ridicat pare scurt.
const BARIERA = `<g class="brat-sus"><rect x="-9" y="-72" width="18" height="146" rx="6" fill="#fff" stroke="#23404a" stroke-width="4"/>${repeta(4, (i) => `<rect x="-7" y="${-54 + i * 34}" width="14" height="17" fill="#e2402f"/>`)}</g><rect x="-17" y="-88" width="34" height="28" rx="7" fill="#4b585e"/>`;

export function grele(svg, { voce, gata, cer, scena }) {
  const c = altul(cer.variante), $ = (s) => svg.querySelector(s);
  const spune = (id) => voce.spune(id, false); // reacție, nu cerință
  let stare = 'asteapta', mana = () => {};
  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => mana() });
  svg.onpointerdown = () => indiciu.atins();
  const cere = (noua, id) => { stare = noua; voce.spune(id); indiciu.asteapta(); };
  const sta = () => { stare = 'asteapta'; indiciu.opreste(); };
  // Mâna bate pe rând toate variantele: nu arată răspunsul.
  const bate = (lista) => {
    const tl = gsap.timeline();
    for (const p of lista) tl.set('#mana', { x: p.x, y: p.y + 40 }).to('#mana', { autoAlpha: 1, duration: 0.2 }).to('#mana', { y: p.y + 14, duration: 0.3, yoyo: true, repeat: 1 }).to('#mana', { autoAlpha: 0, duration: 0.2 }, '+=0.2');
  };

  // ---- vehiculele și roțile lor ----
  function vehiculul(g, v, poz, id = '') {
    const toate = locuri(v), el = { g, v, poz, locuri: toate, aseaza: () => asazaVehiculul(svg, poz, g) };
    g.innerHTML = `${desenVehicul(v, toate)}<g class="deasupra"></g><g class="cifre"></g><g class="insemn"${id}>${CIFRA}</g>`;
    gsap.set(g.querySelector('.insemn'), { autoAlpha: 0 });
    toate.forEach((l, i) => { l.el = g.querySelectorAll('.locuri > g')[i]; l.masina = el; });
    return el;
  }
  function insemna(m, n) {
    const el = m.g.querySelector('.insemn');
    el.querySelector('text').textContent = n;
    gsap.set(el, { autoAlpha: 1 });
    gsap.fromTo(el, { scale: 1.35, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.3 });
  }
  function roata(m, l, strat = '.roti') {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    el.innerHTML = `<g${l.vireaza ? ' class="vireaza"' : ''}>${roataSus()}</g>`;
    m.g.querySelector(strat).append(el);
    gsap.set(el, { x: l.x, y: l.y });
    return el;
  }
  // Numărăm împreună: câte un disc cu cifră pe fiecare roată.
  function numaram(lista, apoi) {
    lista.forEach(({ m, x, y }, i) => dupa(i * 0.4, () => {
      m.g.querySelector('.cifre').insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y})"><circle class="disc" r="27"/><text class="cifra mica" dy=".35em">${i + 1}</text></g>`);
      sunet.poc();
      if (i < 12) spune(`nr-${i + 1}`);
    }));
    dupa(lista.length * 0.4 + 0.4, apoi);
  }
  const fara = (m) => m.g.querySelector('.cifre').replaceChildren();

  // ---- roțile alese zboară la locurile lor ----
  let masini = [], tinte = [], puse = [];
  function pune(de, intarziere, inapoi) {
    const k = puse.length, l = tinte[k], m = l ? l.masina : masini.at(-1), j = k - tinte.length;
    const loc = l ?? { x: 70 - m.v.lung / 2 + j * 100, y: j % 2 ? 34 : -34 }; // în plus: cade pe vehicul
    const el = roata(m, loc, l ? '.roti' : '.deasupra'), peMasina = { x: (de.x - m.poz.x) / m.poz.s, y: (de.y - m.poz.y) / m.poz.s };
    puse.push({ el, m, l, x: loc.x, y: loc.y, peMasina, inapoi });
    gsap.set(el, peMasina);
    gsap.to(el, { x: loc.x, y: loc.y, rotation: l ? 0 : -20 + j * 17, duration: 0.45, delay: intarziere, ease: 'power2.out', onComplete() { l?.el.setAttribute('class', 'ocupat'); sunet.pistol(); } });
  }
  function inapoi(clasa = '') {
    masini.forEach(fara);
    tinte.forEach((l) => l.el.setAttribute('class', clasa));
    puse.forEach((p, i) => gsap.to(p.el, { ...p.peMasina, rotation: 0, duration: 0.45, delay: i * 0.04, onComplete() { p.el.remove(); p.inapoi?.(); } }));
    puse = [];
  }
  // Toate roțile sunt puse: le numărăm, apoi pleacă sau se vede ce nu e bine.
  function verifica({ bine, iar, clasa }) {
    numaram(puse, () => {
      const lipsa = tinte.slice(puse.length), plus = puse.slice(tinte.length);
      if (!lipsa.length && !plus.length) { bine(); return; }
      if (lipsa.length) {
        spune(lipsa.length === 1 ? 'cate-lipsa-una' : 'cate-lipsa');
        // Vrea să plece, dar se clatină pe osia goală.
        const { masina } = lipsa[0], { x } = masina.poz;
        sunet.scartie();
        gsap.timeline({ onUpdate: masina.aseaza }).to(masina.poz, { x: x + 16, rot: 1.6, duration: 0.18, repeat: 5, yoyo: true }).to(masina.poz, { x, rot: 0, duration: 0.2 });
        lipsa.forEach((l) => { l.el.setAttribute('class', 'activ'); gsap.fromTo(l.el.firstElementChild, { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, repeat: 3 }); });
      } else {
        spune(plus.length === 1 ? 'cate-plus-una' : 'cate-plus');
        sunet.boing();
        gsap.to(plus.map((p) => p.el), { y: '-=22', rotation: '+=30', duration: 0.2, yoyo: true, repeat: 7, stagger: 0.05 });
      }
      dupa(2.3, () => { inapoi(clasa); dupa(1, iar); });
    });
  }
  function unVehicul() {
    const m = vehiculul($('#vehicul'), c.v, { x: CX, y: CY, rot: 0, s: 1 }, ' id="total"');
    masini = [m];
    tinte = m.locuri;
    intraVehiculul(m.poz, m.aseaza, m.v.id);
    dupa(1.1, () => insemna(m, cer.n));
    return m;
  }
  function pleacaSingur(m) {
    insemna(m, cer.n);
    rundaGata(svg, gata);
    salta(m.poz, m.aseaza);
    dupa(2.2, () => { fara(m); pleaca(svg, m.v, m.poz, m.aseaza, spune, gata); });
  }

  const jocuri = {
    // Iei tu, una câte una, exact câte roți trebuie; tractorul mic le duce.
    ia() {
      svg.innerHTML = `${PODEA}<g id="bancul"></g><g id="lazile"></g><g id="vehicul"></g><g id="degete"></g>${MANA}`;
      const m = unVehicul(), cate = cer.n + 3;
      $('#lazile').innerHTML = `<rect class="atins gramada" x="110" y="522" width="346" height="222"/><g class="carut" transform="translate(${CARUT.x} ${CARUT.y})">${DESEN_CARUT}</g><g class="piesa tractoras">${DESEN_TRACTOR}</g>
        ${GRAMADA.slice(0, cate).map(([, , r]) => `<g class="piesa roata-gramada"><rect class="atins" x="-48" y="-26" width="96" height="52"/><g transform="rotate(${r})">${roataSus()}</g></g>`).join('')}`;
      const roti = [...svg.querySelectorAll('.roata-gramada')].map((el, i) => ({ el, i, jos: { x: GRAMADA[i][0], y: GRAMADA[i][1] }, acasa: { x: GRAMADA[i][0], y: GRAMADA[i][1] } }));
      const tractor = { el: $('.tractoras'), acasa: TRACTOR };
      let carut = [], semn = null; // roțile din cărucior, în ordine
      const peJos = () => roti.filter((p) => !carut.includes(p));
      apar([tractor, ...roti]);
      // Când se oprește din pus, tractorul se clatină: el pornește.
      const cheama = () => { semn?.kill(); if (carut.length) semn = dupa(3, () => { if (stare === 'ia') gsap.fromTo(tractor.el, { x: TRACTOR.x }, { x: TRACTOR.x + 14, duration: 0.14, repeat: 5, yoyo: true }); cheama(); }); };
      function aranja() {
        roti.forEach((p) => {
          const k = carut.indexOf(p);
          p.acasa = k < 0 ? p.jos : inCarut(k);
          gsap.to(p.el, { ...p.acasa, scale: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
          p.el.lastElementChild.setAttribute('transform', `rotate(${k < 0 ? GRAMADA[p.i][2] : 0})`);
        });
        cheama();
      }
      function muta(p, sus) {
        if (carut.includes(p) !== sus) { carut = sus ? [...carut, p] : carut.filter((q) => q !== p); (sus ? sunet.buf : sunet.ia)(); }
        aranja();
      }
      piese(svg, roti, {
        activ: () => stare === 'ia', ridica: sunet.ia, laTinta: () => true,
        pus: (p, unde) => muta(p, unde ? unde.x > 465 || unde.y < 500 : !carut.includes(p)),
      });
      // Lângă roți, dar tot în grămadă sau în cărucior: răspunde cea mai apropiată.
      const langa = (el, lista, sus) => el.addEventListener('pointerdown', (e) => {
        const q = punctSvg(svg, e.clientX, e.clientY), p = lista().sort((a, b) => Math.hypot(a.acasa.x - q.x, a.acasa.y - q.y) - Math.hypot(b.acasa.x - q.x, b.acasa.y - q.y))[0];
        if (stare === 'ia' && p) muta(p, sus);
      });
      langa($('.gramada'), peJos, true);
      langa($('.carut'), () => [...carut], false);
      function duce() {
        gsap.to(tractor.el, { ...tractor.acasa, scale: 1, duration: 0.3 });
        if (!carut.length) { sunet.cioc(); return; } // n-are ce duce
        sta();
        semn?.kill();
        sunet.claxonMare(); // tractorul
        carut.forEach((p, k) => { gsap.killTweensOf(p.el); gsap.set(p.el, { ...p.acasa, scale: 1, autoAlpha: 0 }); pune(p.acasa, 0.2 + k * 0.16, () => gsap.set(p.el, { autoAlpha: 1 })); });
        dupa(0.2 + carut.length * 0.16 + 0.6, () => verifica({
          bine() { gsap.to('#lazile', { autoAlpha: 0, duration: 0.4 }); pleacaSingur(m); },
          iar() { cheama(); cere('ia', `cate-ia-${cer.n}`); }, // căruciorul rămâne cum l-a umplut: mai pune sau mai scoate
        }));
      }
      piese(svg, [tractor], { activ: () => stare === 'ia', ridica: sunet.ia, laTinta: () => true, pus: duce });
      mana = () => { if (carut.length && Math.random() < 0.5) arataMana(TRACTOR); else arataMana(peJos().at(-1)?.jos ?? TRACTOR, CARUT); };
      scena.pas = () => {
        if (stare !== 'ia') return;
        carut = [...carut, ...peJos()].slice(0, cer.n);
        aranja();
        duce();
      };
      dupa(1.4, () => cere('ia', `cate-ia-${cer.n}`));
    },

    // Se dă cifra: vehiculul ales vine la barieră și îi numărăm roțile.
    cine() {
      const Y = [215, 395, 575], S = 0.66, X = 800, vin = amesteca(c.vehicule);
      svg.innerHTML = `${podeaCu([305, 485])}${Y.map((y) => `<g class="poarta" transform="translate(${X} ${y})">${BARIERA}</g>`).join('')}<g id="lazile"></g>
        <rect x="924" y="-1500" width="30" height="4000" fill="#8d9ca2" stroke="#6b767c" stroke-width="4"/><g id="semnul" transform="translate(939 395)"><g><rect class="eticheta" x="-92" y="-104" width="184" height="208" rx="24"/><text class="cifra" y="-26" dy=".35em">${c.n}</text><g transform="translate(0 66) scale(.8)">${roataSus()}</g></g></g>${MANA}`;
      $('#lazile').innerHTML = vin.map((v) => `<g class="piesa"><rect class="atins" x="${-Math.max(v.lung * S, 128) / 2 - 10}" y="-86" width="${v.lung * S + 20}" height="172"/><g></g></g>`).join('');
      const lista = [...$('#lazile').children].map((el, i) => {
        const v = vin[i], m = vehiculul(el.lastElementChild, v, { x: 0, y: 0, rot: 0, s: S });
        m.locuri.forEach((l) => { l.el.setAttribute('class', 'ocupat'); roata(m, l); });
        m.aseaza();
        const casa = { x: 92 + (v.lung * S) / 2, y: Y[i] };
        return { el, m, casa, acasa: casa, brat: svg.querySelectorAll('.brat-sus')[i] };
      });
      // Merge pe roți: rulajul ține pasul cu drumul.
      const mergi = (p, x, durata, ease) => {
        const de = gsap.getProperty(p.el, 'x'), rulat = p.rulat ?? 0;
        return gsap.to(p.el, { x, y: p.acasa.y, duration: durata, ease, onUpdate() { p.rulat = rulat + (gsap.getProperty(p.el, 'x') - de) / S; p.m.g.style.strokeDashoffset = -(p.rulat % 1500); } });
      };
      let inMana = null;
      function vine(p) {
        sta();
        glas(p.m.v.id).pleaca(0.9);
        gsap.killTweensOf(p.el, 'x,y');
        // Locul lui e acum la barieră: dacă „?” l-a ales cât era în mână, degetul ridicat nu îl mai trimite înapoi.
        p.acasa = { x: X - 22 - (p.m.v.lung * S) / 2, y: p.casa.y };
        mergi(p, p.acasa.x, 0.9, 'power2.out');
        dupa(1.1, () => numaram(p.m.locuri.map((l) => ({ m: p.m, x: l.x, y: l.y })), () => {
          const n = p.m.locuri.length;
          insemna(p.m, n);
          if (n === c.n) {
            sunet.sus();
            gsap.to(p.brat, { scaleY: 0.16, transformOrigin: '50% 0%', duration: 0.6, ease: 'power2.inOut' });
            rundaGata(svg, gata);
            dupa(1.4, () => { glas(p.m.v.id).pleaca(); mergi(p, 1900, 2, 'power2.in').then(gata); });
            return;
          }
          sunet.claxonSlab();
          gsap.fromTo(p.brat, { rotation: -4, transformOrigin: '50% 0%' }, { rotation: 4, duration: 0.09, repeat: 7, yoyo: true, onComplete: () => gsap.set(p.brat, { rotation: 0 }) });
          gsap.fromTo('#semnul > g', { scale: 1.18, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, repeat: 2 });
          dupa(1.5, () => { fara(p.m); p.acasa = p.casa; mergi(p, p.acasa.x, 1.1, 'power1.inOut'); });
          dupa(2.7, () => cere('cine', `cate-cine-${c.n}`));
        }));
      }
      lista.forEach((p, i) => { gsap.set(p.el, { x: -800, y: p.acasa.y }); dupa(i * 0.15, () => mergi(p, p.acasa.x, 1.1, 'power2.out')); });
      glas(lista[0].m.v.id).pleaca(1.3);
      piese(svg, lista, { activ: () => stare === 'cine', ridica(p) { inMana = p; sunet.ia(); }, laTinta: ({ x }) => x > inMana.acasa.x + 60, pus: vine });
      mana = () => bate(lista.map((p) => p.acasa));
      scena.pas = () => { if (stare === 'cine') vine(lista.find((p) => p.m.locuri.length === c.n)); };
      dupa(1.6, () => cere('cine', `cate-cine-${c.n}`));
    },

    // Nicio ladă nu ajunge singură: roțile din prima se pun, apoi mai alegi una.
    doua() {
      svg.innerHTML = `${PODEA}${BANC}<g id="lazile"></g><g id="vehicul"></g><g id="degete"></g>${MANA}`;
      const m = unVehicul(), cifre = amesteca(c.lazi), buna = perechea(cifre, cer.n)[0];
      let lazi = [], alese = [];
      const intreaba = () => cere('doua', alese.length ? 'cate-inca' : `cate-doua-${cer.n}`);
      function iaLada(p) {
        sta();
        alese.push(p);
        gsap.to(p.el, { ...p.acasa, scale: 1, autoAlpha: 0.4, duration: 0.3 });
        for (let i = 0; i < p.cifra; i++) pune(p.acasa, 0.2 + i * 0.16);
        dupa(0.2 + p.cifra * 0.16 + 0.6, () => {
          if (alese.length < 2) { intreaba(); return; }
          verifica({
            bine() { gsap.to(lazi.filter((q) => !alese.includes(q)).map((q) => q.el), { autoAlpha: 0, duration: 0.25 }); pleacaSingur(m); },
            iar() { goleste(); intreaba(); },
          });
        });
      }
      function goleste() { alese = []; gsap.to(lazi.map((p) => p.el), { autoAlpha: 1, duration: 0.3 }); }
      dupa(1.4, () => {
        $('#lazile').innerHTML = cifre.map((n) => `<g class="piesa" data-cifra="${n}">${ladaPlina(n)}</g>`).join('');
        lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: cifre[i], acasa: { x: LAZI[i], y: LADA_Y } }));
        apar(lazi);
        piese(svg, lazi, { activ: (p) => stare === 'doua' && !alese.includes(p), ridica: sunet.ia, laTinta: ({ y }) => y < 500, pus: iaLada });
        intreaba();
      });
      mana = () => bate(lazi.filter((p) => !alese.includes(p)).map((p) => p.acasa));
      scena.pas = () => {
        if (stare !== 'doua') return;
        const bune = buna.map((i) => lazi[i]);
        // Prima ladă nu face pereche cu niciuna: roțile ei se întorc întâi.
        if (alese.some((p) => !bune.includes(p))) { sta(); inapoi(); goleste(); dupa(0.9, () => iaLada(bune[0])); return; }
        iaLada(bune.find((p) => !alese.includes(p)));
      };
    },

    // Două vehicule: numeri locurile la fiecare, apoi afli câte roți le trebuie împreună.
    amandoua() {
      const S = 0.76, Y = [222, 432];
      svg.innerHTML = `${podeaCu([327])}${BANC}<g id="lazile"></g>${'<g class="doilea"></g>'.repeat(2)}<g id="degete"></g>${MANA}`;
      masini = amesteca(c.vehicule).map((v, i) => vehiculul(svg.querySelectorAll('.doilea')[i], v, { x: -700, y: Y[i], rot: 0, s: S }));
      tinte = masini.flatMap((m) => m.locuri);
      glas(masini[0].v.id).pleaca(1.3);
      masini.forEach((m, i) => { m.aseaza(); gsap.to(m.poz, { x: CX, duration: 1.1, delay: i * 0.2, ease: 'power2.out', onUpdate: m.aseaza }); });
      $('#degete').innerHTML = masini.map((m) => `<rect class="atins" x="${CX - (m.v.lung * S) / 2 - 20}" y="${m.poz.y - 102}" width="${m.v.lung * S + 40}" height="204"/>`).join('');
      // Se atinge vehiculul, oriunde: se numără locul cel mai apropiat de deget.
      function numaraLoc(m, l) {
        if (stare !== 'numara' || !l) return;
        l.facut = true;
        l.el.setAttribute('class', 'numarat');
        gsap.fromTo(l.el.firstElementChild, { scale: 1.25, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25 });
        const n = m.locuri.filter((q) => q.facut).length;
        insemna(m, n);
        sunet.ia();
        spune(`nr-${n}`);
        if (tinte.every((q) => q.facut)) { sta(); dupa(1, intreaba); }
      }
      [...$('#degete').children].forEach((el, i) => el.addEventListener('pointerdown', (e) => {
        const q = punctSvg(svg, e.clientX, e.clientY), m = masini[i];
        numaraLoc(m, celMaiAproape(m.locuri, { x: (q.x - m.poz.x) / S, y: (q.y - m.poz.y) / S }));
      }));
      let lazi = [];
      function intreaba() {
        const cifre = variante(cer.n, Math.random, 4, 14);
        $('#lazile').innerHTML = cifre.map((n) => `<g class="piesa" data-cifra="${n}">${lada(n)}</g>`).join('');
        lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: cifre[i], acasa: { x: LAZI[i], y: LADA_Y } }));
        apar(lazi);
        piese(svg, lazi, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < 520, pus: raspuns });
        cere('alege', 'cate-amandoua');
      }
      function raspuns(p) {
        sta();
        gsap.to(p.el, { ...p.acasa, scale: 1, duration: 0.3 });
        for (let i = 0; i < p.cifra; i++) pune(p.acasa, 0.2 + i * 0.12);
        dupa(0.2 + p.cifra * 0.12 + 0.6, () => verifica({ clasa: 'numarat', iar: () => cere('alege', 'cate-amandoua'), bine() {
          gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0, duration: 0.25 });
          spune('cate-gata');
          rundaGata(svg, gata);
          masini.forEach((m, i) => {
            salta(m.poz, m.aseaza);
            dupa(2 + i * 0.5, () => { fara(m); const g = glas(m.v.id); (i ? g.claxon : g.pleaca)(); gsap.to(m.poz, { x: 1900, duration: 2, ease: 'power2.in', onUpdate: m.aseaza }).then(() => { if (i) gata(); }); });
          });
        } }));
      }
      mana = () => {
        if (stare === 'alege') { bate(LAZI.map((x) => ({ x, y: LADA_Y }))); return; }
        const l = tinte.find((q) => !q.facut), { poz } = l.masina;
        arataMana({ x: poz.x + l.x * S, y: poz.y + l.y * S });
      };
      scena.pas = () => {
        if (stare === 'numara') tinte.filter((l) => !l.facut).forEach((l) => numaraLoc(l.masina, l));
        else if (stare === 'alege') raspuns(lazi.find((p) => p.cifra === cer.n));
      };
      dupa(1.6, () => cere('numara', 'cate-fiecare'));
    },
  };
  jocuri[cer.fel]();
  gsap.set('#mana', { autoAlpha: 0 });
  return indiciu;
}
