// „Osia care se ridică”, rundele cu podul: câte osii coborâm, ca greutatea să se împartă pe destule roți?
import { amesteca } from './logica.js';
import { cateOsii, peOsie, indoire } from './vehicule.js';
import { MANA } from './desen.js';
import { RAZA, PODIUM, SUS, camion, marfa as marfuri, cifra, panou } from './desen-ridica.js';
import { OBSTACOLE } from './desen-drum.js';
import { LAZI, LADA_Y, lada } from './atelier.js';
import { piese, apar } from './atinge.js';
import { creeazaIndiciu } from './indiciu.js';
import * as sunet from './sunet.js';
import { raspunsBun, rundaGata } from './sarbatoare.js';

const S = 0.6, Y = 396;                        // mărimea camionului, înălțimea drumului
const A = 600, B = 1020, CAMP = 84;            // malurile și distanța dintre stâlpii podului
const ACASA = 300, PE_POD = 810, PRIMA = A + CAMP / 2; // PRIMA: mijlocul primei scânduri

// Cât se lasă scândura la x: ca o grindă sprijinită la capete, apăsată de roțile dintre aceiași doi stâlpi.
export function lasat(x, rotile, adanc) {
  if (x <= A || x >= B) return 0;
  const camp = Math.floor((x - A) / CAMP), u = (x - A) / CAMP - camp;
  return rotile.filter((w) => w > A && w < B && Math.floor((w - A) / CAMP) === camp).reduce((t, w) => {
    const a = (w - A) / CAMP - camp, [p, b] = u <= a ? [u, 1 - a] : [1 - u, a];
    return t + (adanc * p * b * (1 - b * b - p * p)) / 0.125;
  }, 0);
}

const STALPI = Array.from({ length: (B - A) / CAMP + 1 }, (_, i) => A + i * CAMP);
const NOR = '<path fill="#fff" fill-opacity=".85" d="M-60 20Q-84 18 -78 -4Q-70 -22 -48 -16Q-38 -46 -6 -38Q20 -50 34 -20Q62 -26 68 0Q70 20 48 20Z"/>';
const TUFA = '<path fill="#6fb36a" d="M-46 0Q-56 -26 -30 -30Q-24 -54 2 -46Q30 -52 32 -28Q56 -24 46 0Z"/>';
const fundal = (n) => `<rect class="cer" x="-2000" y="-1500" width="5200" height="2100"/>
  <g transform="translate(150 150)">${NOR}</g><g transform="translate(1080 210) scale(.7)">${NOR}</g>
  <path class="deal" d="M-2000 340Q-1200 220 -500 330T300 300T820 320T1500 290T3200 330V600H-2000Z"/>
  <rect x="${A - 40}" y="${Y + 62}" width="${B - A + 80}" height="100" class="apa"/>
  <path fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" d="M640 484q12 -8 24 0t24 0M780 508q12 -8 24 0t24 0M916 480q12 -8 24 0t24 0"/>
  ${[[-2000, `H${A}V${Y + 50}Q${A + 6} ${Y + 110} ${A + 30} 560H-2000Z`], [3200, `H${B}V${Y + 50}Q${B - 6} ${Y + 110} ${B - 30} 560H3200Z`]].map(([x, d]) => `<path fill="#b98a5a" d="M${x} ${Y}${d}"/>`).join('')}
  ${[[-2000, A + 2000], [B, 3200 - B]].map(([x, l]) => `<rect x="${x}" y="${Y + 24}" width="${l}" height="14" fill="#7dbb62"/><rect class="drum" x="${x}" y="${Y}" width="${l}" height="26"/>`).join('')}
  <g transform="translate(40 ${Y + 2})">${TUFA}</g><g transform="translate(1100 ${Y + 2}) scale(.8)">${TUFA}</g>
  <path fill="none" stroke="#7a4f27" stroke-width="12" stroke-linecap="round" d="M${A - 6} ${Y}V146H${B + 6}V${Y}"/>${panou((A + B) / 2, 146, n)}`;
const podul = `<g fill="#8a5f2c">${STALPI.map((x) => `<rect x="${x - 7}" y="${Y + 12}" width="14" height="${544 - Y}" rx="3"/>`).join('')}</g><path id="grinda" fill="none" stroke="#8a5f2c" stroke-width="10"/><path id="scanduri" fill="none" stroke="#d8a868" stroke-width="14" stroke-dasharray="19 2"/>`;

export function pod(svg, v, { voce, gata }) {
  const cere = cateOsii(v.tone), jos = v.roti.filter((r) => !r.ridicabila).length, sus = v.roti.length - jos;
  svg.innerHTML = `${fundal(cere)}<g id="broasca" class="broasca"><g transform="scale(.55)">${OBSTACOLE.broasca}</g></g>${podul}
    <rect class="banc" x="-2000" y="544" width="5200" height="2000"/><rect class="muchie" x="-2000" y="544" width="5200" height="10"/>
    ${LAZI.map((x) => `<rect class="tava" x="${x - 104}" y="${LADA_Y - 84}" width="208" height="172" rx="26"/>`).join('')}
    <g id="camionul"><g id="marfa">${marfuri(v.marfa).map((m) => `<g transform="translate(${m.x} ${-PODIUM - 60})">${m.desen}</g>`).join('')}</g>${camion(v)}</g><g id="lazile"></g>${MANA}`;
  const $ = (s) => svg.querySelector(s), dupa = (s, f) => gsap.delayedCall(s, f), spune = (id) => voce.spune(id, false);
  const roti = [...$('#rotile').children], grade = roti.map(() => 0);
  // Coboară întâi osiile dinspre spate, unde e marfa. `h[i]`: cât e de sus fiecare roată.
  const ridicate = v.roti.flatMap((r, i) => (r.ridicabila ? [i] : []));
  const h = v.roti.map((r) => (r.ridicabila ? SUS : 0));
  const poz = { x: -400, arcuri: 12 };
  let stare = 'vine', lazi = [], fost = poz.x;

  $('#mirat').style.display = 'none';
  gsap.set('#mana', { autoAlpha: 0 });
  gsap.set('#broasca', { x: PRIMA, y: Y + 88 });

  function aseaza() {
    const peJos = v.roti.filter((r, i) => h[i] < 1), xe = peJos.map((r) => poz.x + r.x * S), adanc = indoire(peOsie(v.tone, peJos.length));
    const y = (x) => lasat(x, xe, adanc);
    let d = '';
    for (let x = A; x <= B; x += 7) d += `${d ? 'L' : 'M'}${x} ${(Y + 7 + y(x)).toFixed(1)}`;
    $('#scanduri').setAttribute('d', d);
    $('#grinda').setAttribute('d', d);
    $('#grinda').setAttribute('transform', 'translate(0 10)');
    // Camionul stă pe prima și pe ultima roată de jos; cele ridicate atârnă de el.
    const [s, f] = [peJos[0].x, peJos.at(-1).x], ys = y(poz.x + s * S) / S, yf = y(poz.x + f * S) / S, panta = (yf - ys) / (f - s);
    const corp = `translate(0 ${ys - s * panta + poz.arcuri}) rotate(${(Math.atan(panta) * 180) / Math.PI})`;
    $('#camionul').setAttribute('transform', `translate(${poz.x} ${Y}) scale(${S})`);
    $('#sasiu-lateral').setAttribute('transform', corp);
    $('#marfa').setAttribute('transform', corp);
    const rulat = ((poz.x - fost) / (RAZA * S)) * (180 / Math.PI);
    fost = poz.x;
    roti.forEach((el, i) => {
      const r = v.roti[i], cobor = h[i] < 1 ? y(poz.x + r.x * S) / S : ys + (r.x - s) * panta;
      if (h[i] < 1) grade[i] += rulat;
      el.setAttribute('transform', `translate(${r.x} ${-RAZA - h[i] + cobor})`);
      el.firstElementChild.setAttribute('transform', `rotate(${grade[i]})`);
    });
  }
  const mergi = (x, duration, ease, onComplete) => { sunet.camion(duration); gsap.to(poz, { x, duration, ease, onUpdate: aseaza, onComplete }); };
  function osii(care, la, f) {
    sunet.aer();
    gsap.to(h, { ...Object.fromEntries(care.map((i) => [i, la])), duration: 0.9, ease: 'power2.inOut', onUpdate: aseaza, onComplete() { sunet.buf(); f(); } });
  }
  const mirat = (da) => { $('#mirat').style.display = da ? '' : 'none'; $('#vesel').style.display = da ? 'none' : ''; };

  // Numără roțile de pe drum; pe panoul podului, câte o roată primește și ea cifra.
  function numara(f) {
    const lista = v.roti.filter((r, i) => h[i] < 1), mici = [...svg.querySelectorAll('.roata-mica')];
    stergeCifrele();
    lista.forEach((r, i) => dupa(i * 0.8, () => {
      $('#cifre').insertAdjacentHTML('beforeend', cifra(r.x, 46, i + 1, 1.35));
      mici[i]?.insertAdjacentHTML('beforeend', cifra(0, 0, i + 1, 0.72));
      spune(`nr-${i + 1}`);
    }));
    // Cele rămase fără cifră sar: atâtea mai cere podul.
    dupa(lista.length * 0.8 + 0.2, () => { if (mici[lista.length]) gsap.to(mici.slice(lista.length), { y: -9, duration: 0.2, yoyo: true, repeat: 5 }); });
    dupa(lista.length * 0.8 + (mici[lista.length] ? 1.8 : 0.5), f);
  }
  const stergeCifrele = () => { $('#cifre').replaceChildren(); svg.querySelectorAll('.roata-mica > g:nth-child(2)').forEach((e) => e.remove()); };

  const indiciu = creeazaIndiciu({
    repeta: voce.repeta,
    ascunde: () => { gsap.killTweensOf('#mana'); gsap.set('#mana', { autoAlpha: 0 }); },
    arata: () => {
      const tl = gsap.timeline();
      for (const x of LAZI) tl.set('#mana', { x, y: LADA_Y + 40 }).to('#mana', { autoAlpha: 1, duration: 0.2 }).to('#mana', { y: '-=26', duration: 0.3, yoyo: true, repeat: 1 }).to('#mana', { autoAlpha: 0, duration: 0.2 }, '+=0.2');
    },
  });
  svg.onpointerdown = () => indiciu.atins();

  function intreaba() {
    stare = 'alege';
    voce.spune('ridica-pod');
    indiciu.asteapta();
  }

  function raspuns(p) {
    stare = 'asteapta';
    indiciu.opreste();
    sunet.prinde();
    stergeCifrele();
    gsap.to(p.el, { ...p.acasa, duration: 0.3 });
    gsap.to(lazi.filter((q) => q !== p).map((q) => q.el), { autoAlpha: 0.35, duration: 0.25 });
    const care = ridicate.slice(0, p.cifra);
    // Mai multe osii decât cere podul țin și ele: apasă fiecare și mai puțin.
    osii(care, 0, () => dupa(0.4, jos + p.cifra >= cere ? trece : () => seIndoaie(care)));
  }

  function trece() {
    mergi(PE_POD, 3.4, 'power1.inOut', () => {
      raspunsBun();
      spune('ridica-pod-tine');
      dupa(0.8, () => numara(() => { rundaGata(svg, gata); dupa(2.4, pleaca); }));
    });
  }

  // Prima roată lasă scândura până aproape de apă: broasca se mută, iar camionul dă înapoi.
  function seIndoaie(care) {
    mergi(PRIMA - v.roti.at(-1).x * S, 1.5, 'power2.out', () => {
      sunet.scartie();
      spune('ridica-pod-greu');
      mirat(true);
      dupa(0.4, () => {
        sunet.broasca();
        gsap.timeline().to('#broasca', { x: PRIMA + 84, y: Y + 40, duration: 0.25, ease: 'power2.out' }).to('#broasca', { x: PRIMA + 2 * CAMP, y: Y + 96, duration: 0.35, ease: 'power2.in', onComplete: sunet.pleosc });
      });
      dupa(1.9, () => mergi(ACASA, 1.8, 'power1.inOut', () => {
        mirat(false);
        numara(() => {
          stergeCifrele();
          gsap.to('#broasca', { x: PRIMA, y: Y + 88, duration: 0.8 });
          osii(care, SUS, () => { gsap.to(lazi.map((q) => q.el), { autoAlpha: 1, duration: 0.25 }); intreaba(); });
        });
      }));
    });
  }

  function pleaca() {
    stare = 'pleaca';
    stergeCifrele();
    $('#lazile').replaceChildren();
    mergi(1700, 2.6, 'power2.in', gata);
  }

  aseaza();
  mergi(ACASA, 1.8, 'power2.out', () => {
    stare = 'asteapta';
    const ordine = amesteca([1, 2, 3].slice(0, sus));
    $('#lazile').innerHTML = ordine.map((c) => `<g class="piesa" data-cifra="${c}">${lada(c)}</g>`).join('');
    lazi = [...$('#lazile').children].map((el, i) => ({ el, cifra: ordine[i], acasa: { x: LAZI[i], y: LADA_Y } }));
    apar(lazi);
    piese(svg, lazi, { activ: () => stare === 'alege', ridica: sunet.ia, laTinta: ({ y }) => y < 544, pus: raspuns });
    dupa(0.5, intreaba);
  });

  return { indiciu, pas: () => { if (stare === 'alege') raspuns(lazi.find((p) => p.cifra === cere - jos)); } };
}
