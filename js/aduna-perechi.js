// „Roți duble”, rundele 9–16: `grupeaza` (perechi din roți libere), `doi` (numărat câte două), `duble` (câte osii sunt duble), `imparte` (la fel la fiecare camion).
import { OPTIUNI_DUBLE, OSII, INCAP, LOCURI, catePerechi, locInPereche, perechile, urmatoarele, osiiDuble, egal } from './perechi.js';
import { desenVehicul, cuRoti, roataSus, perecheSus, roataPusa, gol } from './desen-sus.js';
import { asazaVehiculul, salta, intraVehiculul, pleaca, altul, lada, CX, CY, LADA_Y, PODEA } from './atelier.js';
import { piese, apar } from './atinge.js';
import { amesteca, variante } from './logica.js';
import { masa, nodNou, disc, suna, ruleaza } from './aduna-comun.js';
import { raspunsBun } from './sarbatoare.js';
import * as sunet from './sunet.js';

export const REPLICI_PERECHI = ['perechi-grup', 'perechi-cate', 'perechi-singura', 'perechi-numara', 'perechi-urmeaza', 'perechi-duble-8', 'perechi-duble-10', 'perechi-duble-12', 'perechi-duble-14',
  'perechi-imparte', 'perechi-muta', 'perechi-gata', 'cate-lipsa', 'cate-plus', 'nr-13', 'nr-14', 'nr-15', 'nr-16'];

// ---- 9–10: perechi din roți libere ----
const LOC_Y = 235, PODEA_LARGA = `<g id="podea"><rect class="podea" x="-2000" y="-1500" width="5200" height="4000"/></g><rect class="banc" x="-2000" y="392" width="5200" height="2000"/><rect class="muchie" x="-2000" y="392" width="5200" height="10"/>`;

export function grupeaza(svg, { voce, gata, date }) {
  const n = altul(date.variante), p = catePerechi(n), locuri = p + 2, pas = Math.min(170, 1010 / locuri);
  const xLoc = (i) => CX + (i - (locuri - 1) / 2) * pas;
  const J = masa(svg, voce, `<g id="locuri">${Array.from({ length: locuri }, (_, i) => `<g transform="translate(${xLoc(i)} ${LOC_Y})">${gol(-27)}${gol(27)}</g>`).join('')}</g><g id="perechile">${'<g></g>'.repeat(p + 1)}</g><g id="lazile"></g>`, { podea: PODEA_LARGA });
  const { $, dupa } = J, perechi = [...$('#perechile').children];
  perechi.forEach((el, i) => gsap.set(el, { x: xLoc(i), y: LOC_Y }));

  // Roțile, împrăștiate pe două rânduri.
  const sus = Math.ceil(n / 2), rezerva = Array.from({ length: n }, (_, i) => {
    const rand = i < sus ? 0 : 1, cati = rand ? n - sus : sus;
    return { acasa: { x: CX + 10 + ((rand ? i - sus : i) - (cati - 1) / 2) * 150, y: rand ? 640 : 490 } };
  });
  $('#lazile').innerHTML = rezerva.map((_, i) => `<g class="piesa"><rect class="atins" x="-72" y="-72" width="144" height="144"/><g transform="rotate(${[-14, 9, -5, 16, -10, 6][i % 6]})">${roataSus()}</g></g>`).join('');
  rezerva.forEach((r, i) => { r.el = $('#lazile').children[i]; });
  gsap.set(rezerva.map((r) => r.el), { autoAlpha: 0 });
  let puse = 0, lazi = null;

  const arataLocul = () => [...$('#locuri').children].forEach((el, i) => el.setAttribute('class', i === locInPereche(puse).pereche ? 'activ' : ''));
  dupa(0.3, () => {
    apar(rezerva);
    arataLocul();
    piese(svg, rezerva, { activ: (r) => J.stare === 'grup' && !r.pusa, ridica: sunet.ia, laTinta: ({ y }) => y < 400, pus: pune });
    J.cere('grup', 'perechi-grup', () => [[rezerva.find((r) => !r.pusa).acasa, { x: xLoc(locInPereche(puse).pereche), y: LOC_Y }]]);
  });

  // Oriunde e lăsată, roata termină întâi perechea începută.
  function pune(r) {
    r.pusa = true;
    const { pereche, jos } = locInPereche(puse++), el = nodNou(roataSus());
    perechi[pereche].append(el);
    gsap.set(el, { x: gsap.getProperty(r.el, 'x') - xLoc(pereche), y: gsap.getProperty(r.el, 'y') - LOC_Y });
    r.el.style.display = 'none';
    gsap.to(el, { x: 0, y: jos ? 27 : -27, duration: 0.4, ease: 'power2.out', onComplete: jos ? sunet.pistol : sunet.clic });
    if (puse < n) { arataLocul(); return; }
    J.taci();
    $('#locuri').children[p].setAttribute('class', '');
    gsap.to([...$('#locuri').children].filter((_, i) => i !== p), { autoAlpha: 0, duration: 0.3 });
    dupa(0.7, () => { singura(); dupa(1.2, cate); });
  }

  // Ultima n-are pereche: se uită după ea.
  function singura() {
    sunet.boing();
    J.spune('perechi-singura');
    gsap.to(perechi[p].firstElementChild, { rotation: 14, svgOrigin: '0 0', duration: 0.14, yoyo: true, repeat: 5 });
  }

  function cate() {
    lazi ??= J.lazi(variante(p, Math.random, 1, 7), 'cate', (q, toate) => {
      const bun = q.cifra === p;
      if (bun) { raspunsBun(); J.doar(toate, q); }
      const tine = J.numara($('#cifre'), perechi.slice(0, p).map((_, i) => ({ x: xLoc(i), y: LOC_Y })), { ritm: 0.6 });
      dupa(0.4 + tine, singura);
      dupa(tine + 1.6, () => { $('#cifre').replaceChildren(); if (bun) final(); else cate(); });
    });
    J.cere('cate', 'perechi-cate', lazi.mana);
  }

  // Cea singură o ia înainte, sărind; perechile se rostogolesc după ea, pe rând.
  function final() {
    J.bravo(gata);
    J.spune('perechi-gata');
    gsap.to(['#lazile', '#locuri'], { autoAlpha: 0, duration: 0.3 });
    [...perechi].reverse().forEach((el, i) => ruleaza(el, 1500, { duration: 1.6, delay: 0.8 + i * 0.3, ease: 'power2.in' }));
    gsap.to(perechi[p], { y: '-=34', duration: 0.18, delay: 0.8, yoyo: true, repeat: 9, ease: 'power1.out' });
    dupa(0.8, sunet.boing);
    dupa(2.6 + p * 0.3, gata);
  }

  return { indiciu: J.indiciu, pas: () => { if (J.stare === 'grup') rezerva.filter((r) => !r.pusa).forEach(pune); else if (J.stare === 'cate') lazi.alege(p); } };
}

// ---- 11–14: un vehicul în atelier ----
const TOTAL = '<g id="total"><circle class="eticheta" r="50"/><text class="cifra" dy=".35em"></text></g>';
function cuVehicul(svg, voce, gata, v, roti) {
  const J = masa(svg, voce, `<g id="vehicul">${cuRoti(v, roti)}<g class="plus"></g><g class="numere"></g>${TOTAL}</g><g id="degete"></g><g id="lazile"></g>`);
  const poz = { x: CX, y: CY, rot: 0, s: 1 }, aseaza = () => asazaVehiculul(svg, poz);
  gsap.set('#total', { x: v.osii[0].vireaza ? -40 : -90, autoAlpha: 0 });
  intraVehiculul(poz, aseaza, v.id);
  J.total = (t) => { J.$('#total text').textContent = t; gsap.fromTo('#total', { autoAlpha: 1, scale: 1.5, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4 }); };
  J.pleaca = () => {
    J.bravo(gata);
    salta(poz, aseaza);
    J.spune('perechi-gata');
    J.dupa(2.4, () => { J.$('.numere').replaceChildren(); if (J.$('#sirul')) gsap.to('#sirul', { autoAlpha: 0, duration: 0.3 }); pleaca(svg, v, poz, aseaza, J.spune, gata); });
  };
  return J;
}

export function doi(svg, { voce, gata, date }) {
  const v = altul(date.variante), perechi = perechile(v), J = cuVehicul(svg, voce, gata, v, perechi.flatMap((q) => q.roti)), { $, dupa } = J;
  const roti = [...$('#vehicul .roti').children];
  perechi.forEach((q, i) => { q.el = roti.slice(i * 2, i * 2 + 2); });
  let numarate = 0, acum = null, lazi = null;

  // Osia simplă are perechea de o parte și de alta: o atingi pe oricare din ele.
  const zone = perechi.flatMap((q) => (q.simpla ? q.roti : [q]).map((l) => ({ q, l })));
  $('#degete').innerHTML = zone.map(({ l }) => `<rect class="atins" x="${CX + l.x - 64}" y="${CY + l.y - 64}" width="128" height="128"/>`).join('');
  [...$('#degete').children].forEach((el, i) => el.addEventListener('pointerdown', () => atinsa(zone[i].q)));
  const cere = () => J.cere('atinge', 'perechi-numara', () => perechi.filter((q) => !q.gata).slice(0, 1).map((q) => [{ x: CX + q.x, y: CY + q.y }]));
  dupa(1.4, cere);

  const lumineaza = (q) => gsap.fromTo(q.el.map((el) => el.querySelector('.cauciuc-sus')), { fill: '#ffd84d' }, { fill: '#2f3437', duration: 0.8 });
  // Discul stă pe pereche; la osia simplă, la mijloc, cu o linie până la amândouă.
  function semn(q, text) {
    const el = nodNou(`${q.simpla ? '<path stroke="#ffd84d" stroke-width="12" stroke-linecap="round" d="M0 -84V84"/>' : ''}<g transform="scale(1.3)">${disc(text)}</g>`);
    $('.numere').append(el);
    gsap.set(el, { x: q.x, y: q.simpla ? 0 : q.y });
    lumineaza(q);
    return el;
  }

  function atinsa(q) {
    if (J.stare !== 'atinge' || q.gata) return;
    q.gata = true;
    const cat = ++numarate * 2, intreaba = date.intreaba.includes(cat);
    q.semn = semn(q, intreaba ? '' : cat);
    suna(cat);
    if (intreaba) { J.taci(); acum = { q, cat }; dupa(0.5, intreabaCifra); return; }
    J.spune(`nr-${cat}`);
  }

  function intreabaCifra() {
    const { q, cat } = acum;
    gsap.fromTo(q.semn, { scale: 1.2, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, repeat: 3 });
    lazi ??= J.lazi(urmatoarele(cat), 'cifra', (l, toate) => {
      if (l.cifra === cat) {
        J.doar(toate, l);
        raspunsBun();
        q.semn.querySelector('text').textContent = cat;
        J.spune(`nr-${cat}`);
        dupa(0.9, () => { $('#lazile').replaceChildren(); lazi = null; if (numarate < perechi.length) cere(); else impreuna(); });
        return;
      }
      // Numărăm cele două roți una câte una, de unde am rămas.
      sunet.claxonSlab();
      gsap.set(q.semn, { autoAlpha: 0 });
      const mici = q.roti.map((r, i) => {
        const el = nodNou(disc(cat - 1 + i));
        gsap.set(el, { x: r.x + (q.simpla ? 0 : i * 44 - 22), y: r.y, autoAlpha: 0 });
        $('.numere').append(el);
        dupa(0.4 + i * 0.7, () => { gsap.set(el, { autoAlpha: 1 }); suna(cat - 1 + i); J.spune(`nr-${cat - 1 + i}`); });
        return el;
      });
      dupa(2.6, () => { mici.forEach((el) => el.remove()); gsap.set(q.semn, { autoAlpha: 1 }); intreabaCifra(); });
    });
    J.cere('cifra', 'perechi-urmeaza', lazi.mana);
  }

  // La sfârșit, toate din nou, din doi în doi.
  function impreuna() {
    $('.numere').replaceChildren();
    $('#degete').replaceChildren();
    perechi.forEach((q, i) => dupa(0.2 + i * 0.45, () => { semn(q, (i + 1) * 2); suna((i + 1) * 2); J.spune(`nr-${(i + 1) * 2}`); }));
    dupa(0.7 + perechi.length * 0.45, () => { J.total(perechi.length * 2); J.pleaca(); });
  }

  return { indiciu: J.indiciu, pas: () => { if (J.stare === 'cifra') lazi.alege(acum.cat); else if (J.stare === 'atinge') for (const q of perechi) atinsa(q); } };
}

// Lada cu osia dublă: cifra spune câte sunt.
const ladaDubla = (n) => `${lada('')}<text class="cifra" x="-26" y="8" dy=".35em">${n}</text><g transform="translate(44 6) scale(.42)"><rect class="osie" x="-9" y="-112" width="18" height="224"/><g transform="translate(0 -80)">${perecheSus()}</g><g transform="translate(0 80)">${perecheSus()}</g></g>`;

export function duble(svg, { voce, gata, date }) {
  const { v, total } = altul(date.variante), simple = [...v.osii].sort((a, b) => b.x - a.x).flatMap((o) => [105, -105].map((y) => ({ x: o.x, y, vireaza: o.vireaza })));
  // Osiile se desenează lungi: mai e loc de câte o roată.
  const J = cuVehicul(svg, voce, gata, { ...v, osii: v.osii.map((o) => ({ ...o, dubla: true })) }, simple), { $, dupa } = J, SIR_Y = 508;
  const CERINTA = { 8: { cere: 'perechi-duble-8' }, 10: { cere: 'perechi-duble-10' }, 12: { cere: 'perechi-duble-12' }, 14: { cere: 'perechi-duble-14' } };
  let lazi = null;
  if (date.intai) dupa(1.3, () => J.numara($('.numere'), simple));
  dupa(date.intai ? 2 + simple.length * 0.42 : 1.4, () => {
    $('.numere').replaceChildren();
    J.total(total);
    lazi = J.lazi(amesteca(OPTIUNI_DUBLE), 'duble', incearca, ladaDubla);
    cere();
  });
  const cere = () => J.cere('duble', CERINTA[total].cere, lazi.mana);

  function incearca(l, toate) {
    const osii = osiiDuble(v, l.cifra), locuri = osii.flatMap((o) => [155, -155].map((y) => ({ x: o.x, y, vireaza: o.vireaza })));
    // Roata în plus stă în `plus`, dar virează la fel ca vecina ei.
    const roti = locuri.map((q, i) => {
      const el = nodNou(roataPusa({ ...q, x: 0, y: 0 }));
      $('.plus').append(el);
      gsap.set(el, { x: l.acasa.x - CX, y: LADA_Y - CY });
      gsap.to(el, { x: q.x, y: q.y, duration: 0.45, delay: 0.3 + i * 0.15, ease: 'power2.out', onComplete: sunet.pistol });
      return el;
    });
    const umple = J.sir(total, SIR_Y), cate = simple.map((q) => (osii.some((o) => o.x === q.x) ? { x: q.x, y: Math.sign(q.y) * 130, cate: 2 } : { ...q, cate: 1 }));
    const are = cate.reduce((t, q) => t + q.cate, 0), start = 1 + roti.length * 0.15;
    dupa(start, () => {
      const tine = J.numara($('.numere'), cate, { ritm: 0.5, laFiecare: umple });
      dupa(tine + 0.3, () => {
        if (are === total) {
          J.doar(toate, l);
          // Osiile rămase simple se termină la roată.
          [...$('#vehicul').querySelectorAll('.osie')].slice(0, v.osii.length).forEach((el, i) => { if (!osii.includes(v.osii[i])) gsap.to(el, { attr: { y: -100, height: 200 }, duration: 0.3 }); });
          // La plecare virează ca osia lor: locul se pune pe roată, nu pe învelișul mutat.
          roti.forEach((el, i) => { gsap.set(el, { x: 0, y: 0 }); el.innerHTML = roataPusa(locuri[i]); });
          J.total(total);
          J.pleaca();
          return;
        }
        J.spune(are < total ? 'cate-lipsa' : 'cate-plus');
        sunet.claxonSlab();
        if (are < total) gsap.fromTo([...$('#sirul').children].slice(are), { attr: { r: 20 } }, { attr: { r: 14 }, duration: 0.4, repeat: 3 });
        else gsap.to(roti, { y: '-=16', duration: 0.15, yoyo: true, repeat: 7 });
        dupa(1.7, () => {
          $('.numere').replaceChildren();
          gsap.to(roti, { x: l.acasa.x - CX, y: LADA_Y - CY, autoAlpha: 0, duration: 0.45, stagger: 0.05, onComplete: () => roti.forEach((el) => el.remove()) });
          const reia = J.sir(total, SIR_Y);
          simple.forEach((_, i) => reia(i + 1));
          dupa(0.9, cere);
        });
      });
    });
  }

  return { indiciu: J.indiciu, pas: () => { if (J.stare === 'duble') lazi.alege((total - v.osii.length * 2) / 2); } };
}

// ---- 15–16: împărțit la fel ----
const SC = 0.58, CAMION_Y = 332, LUNG = 700, OSIA = `<g transform="rotate(-90) scale(${SC})"><rect class="osie" x="-7" y="-100" width="14" height="200" rx="6"/>${[105, -105].map((y) => `<g transform="translate(0 ${y})">${roataSus()}</g>`).join('')}</g>`;

export function imparte(svg, { voce, gata, date }) {
  const culori = altul(date.variante), marfa = culori.at(-1), N = date.camioane, parte = OSII / N;
  const X = N === 2 ? [380, 752] : [270, 566, 862];
  const corp = (i) => desenVehicul({ id: 'camion', lung: LUNG, osii: [], marfa, culoare: culori[i] }, []);
  const locul = (i, k) => ({ x: X[i], y: CAMION_Y - LOCURI[k] * SC });
  const J = masa(svg, voce, `<g id="goluri">${X.map((x, i) => `<g><rect class="atins" x="${x - 130}" y="112" width="260" height="428"/>${LOCURI.map((_, k) => `<g transform="translate(${x} ${locul(i, k).y}) rotate(-90) scale(${SC})">${gol(-105)}${gol(105)}</g>`).join('')}</g>`).join('')}</g><g id="osii"></g>
    <g id="corpuri" pointer-events="none">${X.map((x, i) => `<g><g transform="translate(${x} ${CAMION_Y}) rotate(-90) scale(${SC})"><g>${corp(i)}</g></g><g class="suma" transform="translate(${x} ${CAMION_Y + 66})"><circle class="eticheta" r="42"/><text class="cifra mica" dy=".35em"></text></g></g>`).join('')}</g>`,
  { podea: PODEA.replace(/<path[^>]*>/, `<path class="marcaj" d="${[...X.slice(1).map((x, i) => (x + X[i]) / 2), X[0] - (X[1] - X[0]) / 2, X.at(-1) + (X[1] - X[0]) / 2].map((x) => `M${x} -1500V544`).join('')}"/>`) + '<rect class="banc" x="-2000" y="548" width="5200" height="2000"/><rect class="muchie" x="-2000" y="548" width="5200" height="10"/>' });
  const { $, dupa } = J, corpuri = [...$('#corpuri').children], goluri = [...$('#goluri').children].map((g) => [...g.children].slice(1)), sume = [...svg.querySelectorAll('.suma')];
  const peCamion = X.map(() => []); // osiile fiecăruia, în ordinea în care au venit
  let ultimul = 0, strambe = false;

  gsap.set(sume, { autoAlpha: 0 });
  $('#osii').innerHTML = `<g class="piesa"><rect class="atins" x="-80" y="-66" width="160" height="132"/><g>${OSIA}</g></g>`.repeat(OSII);
  const osii = [...$('#osii').children].map((el, i) => { const banc = { x: 190 + i * 168, y: 648 }; return { el, banc, acasa: banc, camion: null }; });
  gsap.set(osii.map((p) => p.el), { autoAlpha: 0 });
  gsap.from('#goluri', { autoAlpha: 0, duration: 0.4, delay: 0.9 });
  corpuri.forEach((el, i) => gsap.from(el, { y: 700, duration: 0.9, delay: i * 0.12, ease: 'power2.out' }));
  sunet.camion();

  const peBanc = () => osii.filter((p) => p.camion === null), cate = () => peCamion.map((l) => l.length);
  const celMaiGol = () => cate().indexOf(Math.min(...cate())), celMaiPlin = () => cate().indexOf(Math.max(...cate()));
  // Se vede unde ar merge următoarea, dacă doar o atingi.
  const lumineaza = () => goluri.forEach((l, i) => l.forEach((g, k) => g.setAttribute('class', J.stare === 'imparte' && i === ultimul && k === peCamion[i].length ? 'activ' : '')));
  function cere(replica) {
    J.cere('imparte', replica, () => (peBanc().length ? X.map((x) => [peBanc()[0].banc, { x, y: CAMION_Y }]) : X.flatMap((_, i) => (peCamion[i].length ? [[locul(i, 0)]] : []))));
    lumineaza();
  }
  dupa(1.1, () => {
    apar(osii);
    piese(svg, osii, { activ: () => J.stare === 'imparte', ridica: sunet.ia, laTinta: () => true, pus: lasa });
    cere('perechi-imparte');
  });
  [...$('#goluri').children].forEach((g, i) => g.addEventListener('pointerdown', () => { if (J.stare === 'imparte' && peBanc().length && peCamion[i].length < INCAP) muta(peBanc()[0], i); }));

  // Atinsă pe banc, osia merge la camionul cu care lucrezi; atinsă pe camion, când nu mai e nimic de pus, se întoarce pe banc.
  function lasa(p, unde) {
    const acasa = () => gsap.to(p.el, { ...p.acasa, duration: 0.35 });
    if (!unde) {
      // Osiile puse acoperă locurile goale de lângă ele: cât mai sunt osii pe banc, camionul atins primește una.
      if (p.camion !== null) { if (peBanc().length && peCamion[p.camion].length < INCAP) muta(peBanc()[0], p.camion); else muta(p, null); return; }
      muta(p, peCamion[ultimul].length < INCAP ? ultimul : cate().findIndex((n) => n < INCAP));
      return;
    }
    if (unde.y > 545) { if (p.camion === null) acasa(); else muta(p, null); return; }
    const i = X.map((x) => Math.abs(x - unde.x)).reduce((a, d, k, l) => (d < l[a] ? k : a), 0);
    if (i === p.camion || peCamion[i].length >= INCAP) acasa(); else muta(p, i);
  }

  function aseaza(i) {
    peCamion[i].forEach((p, k) => { p.acasa = locul(i, k); gsap.to(p.el, { ...p.acasa, duration: 0.4, ease: 'power2.out' }); });
  }

  function muta(p, i) {
    const vechi = p.camion;
    if (vechi !== null) { peCamion[vechi] = peCamion[vechi].filter((q) => q !== p); aseaza(vechi); }
    p.camion = i;
    if (i === null) { p.acasa = p.banc; gsap.to(p.el, { ...p.banc, duration: 0.4 }); ultimul = celMaiGol(); }
    else { peCamion[i].push(p); aseaza(i); ultimul = i; dupa(0.35, sunet.pistol); }
    if (strambe) indreapta();
    lumineaza();
    if (!peBanc().length) { J.taci(); lumineaza(); dupa(0.7, verifica); }
  }

  function indreapta() {
    strambe = false;
    gsap.to(corpuri.map((c) => c.firstElementChild.firstElementChild), { rotation: 0, svgOrigin: '0 0', duration: 0.3 });
    gsap.to(sume, { autoAlpha: 0, duration: 0.2 });
  }

  // Numărăm deodată la toate, din doi în doi. La fel = pleacă; altfel, cine are prea puține stă strâmb.
  function verifica() {
    const n = cate(), max = Math.max(...n);
    sume.forEach((s) => { s.lastElementChild.textContent = 0; });
    gsap.to(sume, { autoAlpha: 1, duration: 0.2 });
    for (let k = 0; k < max; k++) dupa(0.3 + k * 0.6, () => {
      n.forEach((c, i) => { if (k < c) { sume[i].lastElementChild.textContent = (k + 1) * 2; gsap.fromTo(peCamion[i][k].el.querySelectorAll('.cauciuc-sus'), { fill: '#ffd84d' }, { fill: '#2f3437', duration: 0.7 }); } });
      suna((k + 1) * 2);
      J.spune(`nr-${(k + 1) * 2}`);
    });
    dupa(0.7 + max * 0.6, () => (egal(n) ? final() : stramb(n)));
  }

  function stramb(n) {
    strambe = true;
    sunet.nuPorneste();
    n.forEach((c, i) => {
      if (c < parte) gsap.to(corpuri[i].firstElementChild.firstElementChild, { rotation: 7, svgOrigin: '0 0', duration: 0.5, ease: 'bounce.out' });
      else if (c > parte) gsap.fromTo(peCamion[i].slice(parte).map((p) => p.el.querySelector('.cauciuc-sus')), { fill: '#ef7d22' }, { fill: '#2f3437', duration: 0.5, repeat: 3 });
    });
    ultimul = celMaiGol();
    dupa(1.4, () => cere('perechi-muta'));
  }

  function final() {
    raspunsBun();
    gsap.to('#goluri', { autoAlpha: 0, duration: 0.3 });
    J.bravo(gata);
    J.spune('perechi-gata');
    X.forEach((_, i) => {
      const inauntru = peCamion[i].map((p) => p.el.lastElementChild), tot = [corpuri[i], ...inauntru], delay = 1.8 + i * 0.15;
      gsap.to(tot, { y: -6, duration: 0.15, yoyo: true, repeat: 3 });
      gsap.to(tot, { y: -900, duration: 1.6, delay, ease: 'power2.in', onUpdate() { const y = gsap.getProperty(corpuri[i], 'y'); inauntru.forEach((el) => { el.style.strokeDashoffset = y / SC; }); } });
    });
    dupa(1.7, sunet.camion);
    dupa(3.9, gata);
  }

  function pas() {
    if (J.stare !== 'imparte') return;
    if (peBanc().length) muta(peBanc()[0], celMaiGol()); else muta(peCamion[celMaiPlin()].at(-1), celMaiGol());
  }
  return { indiciu: J.indiciu, pas };
}
