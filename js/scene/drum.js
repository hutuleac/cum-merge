// „Construiește drumul”: bucată cu bucată până la destinație, apoi vehiculul pleacă singur.
// Pe drum strânge ce găsește și îl duce acasă sau la căsuța care îl așteaptă; ce stă în cale se dă la o parte. Harta întreagă stă mereu pe ecran.
import { HARTI, BUCATI, stare as undeDuce, cale, celule, inCopaci, treceriPe, loculObstacolelor, scurteaza, caleCuLivrare, treceri, segmente, lungime, laMijloc, punct, peAxe, aproapeDe } from '../trasee.js';
import { bucata, peste, vehicul, TREN, GARAJ, CASA, GARA, BALTA, COPACI, RAU, SOSEA, POD_SINE, PORT, FAR, PISICA, LUCRURI, OBSTACOLE, MUNTE, VAPOR, MASINUTE, nod, tunel, casuta, ridicaPodul } from '../desen-drum.js';
import { MANA, MAI_DEPARTE } from '../desen.js';
import { pornesteLin } from '../logica.js';
import { piese, apar, gest, punctSvg } from '../atinge.js';
import { creeazaTragere } from '../tragere.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, arataUna, ascundeMana } from '../mana.js';
import { jucarie } from '../viu.js';
import * as sunet from '../sunet.js';
import { glas } from '../glas.js';
import { raspunsBun } from '../sarbatoare.js';
import { deAles } from '../alegere.js';

const L = 140, LAT = 1133, BARA = 656; // căsuța, lățimea ecranului, unde începe bara de jos
const GARAJUL = 0.6; // câtă căsuță ocupă garajul, în stânga hărții
const TAVI = [432, 566, 700], TAVA_Y = 702, TAVA = 0.47; // la mijlocul barei; în dreapta e loc pentru ce s-a strâns
const ZONA_BARA = '<rect class="atins" x="-66" y="-46" width="132" height="88"/>';
const LADA = { x: 966, pas: 45 };
const IARASI = 499, INAINTE = 633;
const FELURI = ['stanga', 'drept', 'dreapta'];
const PAS_VAGON = 86;
const OSII = { strada: 34.5, sina: 25, apa: 26 }; // de la mijlocul vehiculului la fiecare osie
const LA_OBSTACOL = 118; // vehiculul oprește cu botul în fața lui
const LA_SOSEA = 62; // vaporul oprește cu botul înaintea podului
const PE_APA = ['rate', 'broasca', 'bustean', 'cutii']; // ce poate pluti în calea vaporului
const VITEZA = 260, ACCELERATIE = 420; // pe ecran, pe secundă
const DINCOLO = 58; // cât intră vehiculul în baltă
const TAP = 14;
// O zonă de atins pătrată, cu latura dată pe ecran, oricât de mică e harta.
const zona = (lat) => `<rect class="atins" x="${-lat / 2}" y="${-lat / 2}" width="${lat}" height="${lat}"/>`;
const SUNETE = { vaca: sunet.vaca, rate: sunet.mac, broasca: sunet.broasca, bustean: sunet.lemn, bolovan: sunet.buf, cutii: sunet.lemn };
const MERE = [[-34, -20], [22, -30], [2, 8], [36, 4]];

let indiciu = null;

export default {
  id: 'drum',
  runde: HARTI.length,
  replici: ['drum-cere', 'drum-sina', 'drum-trecere', 'drum-balta', 'drum-blocat', 'drum-condu-masina', 'drum-condu-tren', 'drum-bariera', 'drum-obstacol', 'drum-gata', 'drum-pod', 'drum-peste', 'drum-ia', 'drum-ocolit', 'drum-culege', 'drum-tunel', 'drum-vapor', 'drum-livrare', 'drum-livrat', 'drum-apa', 'drum-condu-vapor', 'drum-sosea', 'drum-pod-sus'],

  // `harta`: una făcută de copil (`js/scene/harta.js`), în locul celei din listă.
  porneste(svg, { voce, gata, runda, harta = HARTI[runda] }) {
    const eTren = harta.fel === 'sina', eApa = harta.fel === 'apa', alLui = glas(eTren ? 'tren' : eApa ? 'vapor' : 'masina'), benzi = harta.benzi, sinele = benzi.find((b) => b.fel === 'sina'), cuVapor = benzi.find((b) => b.vapor);
    const TINE = { sina: 'drum-trecere', rau: 'drum-pod', vapor: 'drum-pod', munte: 'drum-tunel', drum: 'drum-peste', iar: 'drum-peste', sosea: 'drum-sosea' };
    const CERE = eApa ? 'drum-apa' : harta.pisica ? 'drum-ia' : harta.casute ? 'drum-livrare' : harta.culege ? 'drum-culege' : eTren ? 'drum-sina' : 'drum-cere';
    const cerinta = (id) => voce.spune(id);
    // Harta se micșorează cu totul, cât să încapă întreagă deasupra barei, cu garajul în stânga ei.
    const k = Math.min(LAT / ((harta.col + GARAJUL) * L), (BARA - 4) / (harta.lin * L));
    const loc = { x: (LAT - (harta.col - GARAJUL) * L * k) / 2, y: (BARA - harta.lin * L * k) / 2 }, ZONA = zona(L);
    const peEcran = (p) => ({ x: loc.x + p.x * k, y: loc.y + p.y * k }), peMasa = (q) => ({ x: (q.x - loc.x) / k, y: (q.y - loc.y) / k });
    const mijloc = (c, l) => ({ x: (c + 0.5) * L, y: (l + 0.5) * L });
    const la = (c, l, desen, alt = '') => { const p = mijloc(c, l); return `<g transform="translate(${p.x} ${p.y})" ${alt}>${desen}</g>`; };
    const peHarta = (d) => punct(seg, d);
    // O bandă se desenează de sus în jos; pe un rând, culcată.
    const peBanda = (b) => (b.l === undefined ? `translate(${mijloc(b.c, 0).x} 0)` : `translate(0 ${mijloc(0, b.l).y}) rotate(-90)`);
    // Capătul de drum din căsuța unei clădiri; la garaj începe chiar de la ușă.
    const iesire = (dir, x = 0) => `<g transform="rotate(${dir * 90})">${(eTren ? ['pietris', 'traverse'] : eApa ? ['canal-mal', 'canal'] : ['asfalt-margine', 'asfalt']).map((c) => `<path class="${c}" d="M${x} 0H70"/>`).join('')}${eTren ? `<path class="sina" d="M${x} -20H70M${x} 20H70"/>` : ''}</g>`;
    const patrate = Array.from({ length: harta.col * harta.lin }, (_, i) => la(i % harta.col, Math.floor(i / harta.col), '<rect class="patrat" x="-64" y="-64" width="128" height="128" rx="18"/>')).join('');
    const SINE = '<path class="pietris" d="M0 -1500V3800"/><path class="traverse" d="M0 -1500V3800"/><path class="sina" d="M-20 -1500V3800M20 -1500V3800"/>';
    // Lanțul de munți iese puțin din hartă la ambele capete.
    const munti = benzi.filter((b) => b.fel === 'munte').map((b) => Array.from({ length: (b.l === undefined ? harta.lin : harta.col) + 2 }, (_, i) => la(b.c ?? i - 1, b.l ?? i - 1, MUNTE)).join('')).join('');
    const rauri = benzi.filter((b) => b.fel === 'rau'), banda = (b, desen) => `<g transform="${peBanda(b)}">${desen}</g>`;
    const apeSiSine = rauri.map((b) => banda(b, RAU)).join('') + (sinele ? rauri.filter((b) => (b.l === undefined) !== (sinele.l === undefined)).map((b) => la(b.c ?? sinele.c, b.l ?? sinele.l, `<g transform="rotate(${b.l === undefined ? 0 : 90})">${POD_SINE}</g>`)).join('') + banda(sinele, SINE) : '') + benzi.filter((b) => b.fel === 'sosea').map((b) => banda(b, SOSEA)).join('');

    svg.innerHTML = `<g id="harta" transform="translate(${loc.x} ${loc.y}) scale(${k})"><rect class="iarba" x="-5000" y="-4000" width="15000" height="12000"/>${patrate}${apeSiSine}${munti}
      ${harta.balta.map(([c, l]) => la(c, l, `<g>${BALTA}</g>${ZONA}`, 'data-viu="rata"')).join('')}${harta.copaci.map(([c, l]) => la(c, l, `<g>${COPACI}</g>${ZONA}`, 'data-viu="copac"')).join('')}${la(harta.final.c, harta.final.l, ZONA, 'data-viu="tinta"')}
      ${la(harta.start.c, harta.start.l, iesire(harta.start.dir, -110))}<g id="capat-final"></g>
      <g transform="${cuVapor ? peBanda(cuVapor) : ''}"><g id="vaporul"><g transform="rotate(90)">${VAPOR}</g></g></g>
      <g id="bucati"></g><g id="casute" pointer-events="none">${(harta.casute ?? []).map(([, , fel]) => `<g><g>${casuta(fel)}</g></g>`).join('')}</g><g id="loc-liber"><rect class="aici" x="-62" y="-62" width="124" height="124" rx="18"/></g>
      <g id="stropi">${[0, 1, 2, 3, 4, 5].map(() => '<circle class="strop" r="9"/>').join('')}</g>
      <g id="lucruri">${(harta.culege ?? []).map(([, , fel]) => `<g><g>${LUCRURI[fel]}</g></g>`).join('')}</g>
      <g id="vehicul">${vehicul(harta.fel).map((d, i) => `<g>${i ? '' : zona(140 / k)}${d}</g>`).join('')}</g>
      <g id="deasupra" pointer-events="none"></g>
      <g id="pisica">${PISICA}${ZONA}</g>
      <g id="obstacole"></g>
      <g class="cladiri">${la(harta.final.c, harta.final.l, `<g id="tinta">${eTren ? GARA : eApa ? FAR : CASA}</g>`)}${la(harta.start.c, harta.start.l, `<g transform="translate(-112 0) scale(.78)">${eApa ? PORT : GARAJ}</g>`)}</g>
      <g id="masini">${eApa ? [4, 1].map((m, i) => `<g transform="translate(0 ${-i * 170}) rotate(90) scale(1.5)">${MASINUTE[m].desen}</g>`).join('') : ''}</g>
      <g transform="${sinele ? peBanda(sinele) : ''}"><g id="trenul-mare">${TREN.map((d, i) => `<g transform="translate(0 ${-i * PAS_VAGON}) rotate(90)">${d}</g>`).join('')}</g></g></g>
      <rect class="banc" x="-2000" y="${BARA}" width="5200" height="2000"/><rect class="muchie" x="-2000" y="${BARA}" width="5200" height="6"/>
      <g id="tavile">${TAVI.map((x) => `<rect class="tava" x="${x - 59}" y="${TAVA_Y - 38}" width="118" height="74" rx="16"/>`).join('')}</g>
      <g id="lada">${(harta.culege ?? []).map(([, , fel], i) => `<g transform="translate(${LADA.x + i * LADA.pas} ${TAVA_Y})"><g opacity=".28"><g transform="scale(.52)">${LUCRURI[fel]}</g></g></g>`).join('')}</g>
      <g id="piesele">${FELURI.map(() => `<g class="piesa">${ZONA_BARA}<g class="desen"></g></g>`).join('')}</g>
      <g id="alegeri">
        <g class="piesa" id="inca" transform="translate(${IARASI} ${TAVA_Y})">${ZONA_BARA}<circle class="buton-alb" r="36"/><path class="sageata-iar" transform="scale(.5)" d="M32 -14A36 36 0 1 0 35 6M37 -34V-11H14"/></g>
        <g class="piesa" id="inainte" transform="translate(${INAINTE} ${TAVA_Y})">${ZONA_BARA}<g transform="scale(.48)">${MAI_DEPARTE}</g></g></g>${MANA}`;
    const $ = (s) => svg.querySelector(s);
    const lista = [...$('#piesele').children].map((el, i) => ({ el, fel: FELURI[i], acasa: { x: TAVI[i], y: TAVA_Y } }));
    const vagoane = [...$('#vehicul').children], cap = $('#vehicul');
    const poz = { d: 0, bariera: 0, pod: 0 };
    let podSus = null; // de unde încolo vaporul a trecut de podul ridicat
    let auzit = 0, puse = [], seg = segmente(harta, puse, L), stare = 'asteapta', vine = false;
    // Lucrurile de cules: unde sunt pe drum (null, dacă drumul nu trece pe la ele) și dacă sunt deja în vehicul.
    const casute = (harta.casute ?? []).map(([c, l, fel], i) => ({ c, l, fel, el: $('#casute').children[i], d: null, dus: false }));
    const lucruri = (harta.culege ?? []).map(([c, l, fel], i) => ({ c, l, casuta: casute.find((q) => q.fel === fel), el: $('#lucruri').children[i], semn: $('#lada').children[i].firstElementChild, d: null, luat: false }));
    const deDus = (q) => !q.luat || (q.casuta && !q.casuta.dus);
    let poduri = [], opriri = []; // ce acoperă vehiculul: podurile peste propriul drum și tunelurile; locurile unde se oprește la condus

    if (casute.length) gsap.set('#casute > g', { svgOrigin: '0 0' }); // altfel se micșorează spre colțul balonului
    gsap.set(['#mana', '#alegeri', '#pisica', '#stropi circle', '#loc-liber', '#piesele > g', '#trenul-mare', '#vaporul', '#masini'], { autoAlpha: 0 });

    // Motorul sau aburii se aud după cât a mers vehiculul, nu după cât ține degetul apăsat.
    function suna() {
      const mers = Math.abs(poz.d - auzit);
      if (!eTren) { if (mers > 0.5) sunet.bucla('motor', Math.min(1, mers / 9), eApa ? 0.7 : 1); auzit = poz.d; }
      else if (mers > 44) { sunet.pufait(); if (Math.floor(poz.d / L) !== Math.floor(auzit / L)) sunet.cioc(); auzit = poz.d; }
    }

    function aseaza() {
      suna();
      vagoane.forEach((el, i) => {
        const p = peAxe(seg, poz.d - i * PAS_VAGON, OSII[harta.fel]);
        el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.unghi})`);
        el.querySelectorAll('.vireaza').forEach((r) => r.setAttribute('transform', `rotate(${p.virare})`));
      });
      svg.querySelectorAll('.brat').forEach((el) => el.setAttribute('transform', `rotate(${(1 - poz.bariera) * 90})`));
      svg.querySelectorAll('#bucati .aripa').forEach((el) => ridicaPodul(el, poz.pod));
      if (podSus !== null && poz.d > podSus) coboaraPodul(0.9);
      // Pe sub pod trece tot vehiculul, cu vagoane cu tot; abia apoi podul rămâne sub el.
      const coada = (vagoane.length - 1) * PAS_VAGON + 60;
      poduri.forEach((p) => { p.el.style.display = stare !== 'pune' && poz.d - coada < p.d ? '' : 'none'; if (p.tunel !== undefined) inTunel(p); });
      if (stare !== 'pune' && stare !== 'ajuns') lucruri.forEach((q) => { if (!q.luat && q.d !== null && poz.d >= q.d - 24) culege(q); else if (q.luat && q.casuta && !q.casuta.dus && q.casuta.d > q.d && poz.d >= q.casuta.d) livreaza(q); });
    }
    // Înăuntru, claxonul mașinii are ecou, iar farurile se văd la ieșire.
    function inTunel(p) {
      const cat = poz.d - p.tunel, inauntru = cat > 10 && cat < L;
      if (inauntru && !p.inauntru) { if (eTren) sunet.tren(); else sunet.ecou(); }
      p.inauntru = inauntru;
      p.el.querySelector('.lumina-tunel').setAttribute('opacity', inauntru ? Math.min(1, cat / 60) : 0);
    }

    // Lucrul sare în vehicul și se aprinde în bara de jos.
    function culege(q) {
      q.luat = true;
      sunet.prinde();
      gsap.killTweensOf([q.el, q.semn]);
      gsap.to(q.el, { keyframes: [{ y: '-=70', scale: 1.25, duration: 0.18, ease: 'power2.out' }, { y: '+=60', scale: 0.2, autoAlpha: 0, duration: 0.22, ease: 'power2.in' }] });
      gsap.to(q.semn, { opacity: 1, duration: 0.2, delay: 0.3 });
      gsap.fromTo(q.semn, { scale: 1 }, { scale: 1.35, duration: 0.16, delay: 0.3, repeat: 1, yoyo: true, svgOrigin: '0 0' });
    }
    // Lucrul zboară din vehicul la căsuța care îl aștepta.
    function livreaza(q) {
      const o = q.casuta, p = loculLa(poz.d), unde = { x: gsap.getProperty(o.el, 'x'), y: gsap.getProperty(o.el, 'y') };
      o.dus = true;
      gsap.killTweensOf(q.el);
      $('#deasupra').after(q.el);
      gsap.set(q.el, { ...p, scale: 0.4, autoAlpha: 1 });
      gsap.to(q.el, { x: unde.x, duration: 0.5, ease: 'none' });
      gsap.to(q.el, { keyframes: [{ y: Math.min(p.y, unde.y) - 60, scale: 0.9, duration: 0.25, ease: 'power2.out' }, { y: unde.y, scale: 0.5, duration: 0.25, ease: 'power2.in' }], onComplete: () => { gsap.set(q.el, { autoAlpha: 0 }); sunet.hihi(); } });
      gsap.to(o.el.querySelector('.vrea'), { autoAlpha: 0, duration: 0.2, delay: 0.5 });
      gsap.fromTo(o.el.firstElementChild, { y: 0 }, { y: -18, duration: 0.16, delay: 0.5, repeat: 5, yoyo: true, ease: 'power1.out' });
      voce.spune('drum-livrat', false);
    }
    // Căsuța stă în mijlocul locului ei; când drumul ajunge acolo, se dă la o parte, spre colțul liber.
    function asazaCasutele(peDrum) {
      casute.forEach((o) => {
        const i = peDrum.findLastIndex((b) => b.c === o.c && b.l === o.l), p = mijloc(o.c, o.l);
        o.d = i < 0 ? null : laMijloc(seg, i);
        let [x, y] = [0, 0];
        if (i >= 0) {
          const { dir, fel } = peDrum[i];
          [x, y] = { drept: [0, -58], dreapta: [32, -32], stanga: [32, 32] }[fel];
          for (let k = 0; k < dir; k++) [x, y] = [-y, x];
          // Pe o bucată dreaptă, mereu în partea dinspre mijlocul hărții.
          if (fel === 'drept' && (dir % 2 ? (o.c < harta.col / 2) !== (x > 0) : (o.l < harta.lin / 2) !== (y > 0))) [x, y] = [-x, -y];
        }
        // Unde se leagă două drumuri, pe latura fără drum sau, la o intersecție, în colț.
        if (i >= 0) { const b = brate(peDrum.filter((q) => q.c === o.c && q.l === o.l)); if (b.length > 2) [x, y] = [[58, 0], [0, 58], [-58, 0], [0, -58]].find((_, d) => !b.includes(d)) ?? [48, -48]; }
        // Oricum, întreagă pe hartă.
        const pe = (v, n) => Math.max(46, Math.min(n * L - 46, v));
        gsap.to(o.el, { x: i < 0 ? p.x : pe(p.x + x, harta.col), y: i < 0 ? p.y : pe(p.y + y, harta.lin), scale: i < 0 ? 1 : 0.6, duration: 0.25, overwrite: 'auto' });
      });
    }
    function puneLucrurile() {
      casute.forEach((o) => { o.dus = false; gsap.killTweensOf(o.el.querySelector('.vrea')); gsap.set(o.el.querySelector('.vrea'), { autoAlpha: 1 }); });
      lucruri.forEach((q) => {
        gsap.killTweensOf([q.el, q.semn]);
        q.luat = false;
        $('#lucruri').append(q.el);
        gsap.set(q.el, { ...mijloc(q.c, q.l), scale: 1.15, autoAlpha: 1 });
        gsap.set(q.semn, { opacity: 0.28, scale: 1 });
      });
    }

    const loculLa = (d) => { const { x, y } = peHarta(d); return { x, y }; };
    const oprirea = () => opriri.find((o) => !o.gata);
    indiciu = creeazaIndiciu({
      repeta: () => voce.repeta(false), // doar vocea; balonul nu mai revine singur
      ascunde: ascundeMana,
      arata: () => {
        if (stare === 'pune') {
          const u = undeDuce(harta, puse), oferite = lista.filter(oferita);
          arataUna(oferite.map((p) => p.acasa), peEcran(mijloc(u.c, u.l)));
        } else if (stare === 'condu' && oprirea()?.fel === 'obstacol') {
          const p = peEcran(oprirea().loc);
          arataMana(p, { x: p.x + 60, y: p.y - 90 });
        } else if (stare === 'alege') arataUna([INAINTE, IARASI].map((x) => ({ x, y: TAVA_Y })));
      },
    });
    svg.onpointerdown = () => indiciu.atins();

    // Ce e de trecut la capătul drumului: 'sina', 'rau', propriul 'drum' sau nimic. Doar pe propriul drum merge orice bucată: dreaptă, trece peste el; curbă, se leagă de el.
    const deTrecut = () => undeDuce(harta, puse).peste;
    const oferita = (p) => [undefined, 'drum', 'iar'].includes(deTrecut()) || p.fel === 'drept';
    // Pe unde intră și iese drumul, la un loc pentru toate bucățile dintr-o căsuță.
    const brate = (bucati) => [...new Set(bucati.flatMap((b) => [(b.dir + 2) % 4, (b.dir + BUCATI[b.fel] + 4) % 4]))].sort();
    const apropiat = (a, b) => Math.abs(a.c - b.c) < 2 && Math.abs(a.l - b.l) < 2;

    // Desenează drumul pus și arată bucățile așa cum s-ar așeza la capătul lui.
    function deseneaza() {
      seg = segmente(harta, puse, L);
      const peDrum = treceriPe(harta, puse), unde = (b) => peDrum.filter((q) => q.c === b.c && q.l === b.l);
      // Trecut a doua oară, un pod sau un tunel e deja acolo.
      const desenul = (b) => b.peste === 'iar' ? `<g>${nod(harta.fel, brate(unde(b)))}</g>` : b.peste && b.peste !== 'drum' && unde(b)[0] !== peDrum[b.i ?? peDrum.indexOf(b)] ? '<g></g>' : `<g transform="rotate(${b.dir * 90})">${b.peste ? peste(harta.fel, b.peste, b.dir) : bucata(harta.fel, b.fel)}</g>`;
      $('#bucati').innerHTML = peDrum.map((b, i) => la(b.c, b.l, `${desenul(b)}${i === peDrum.length - 1 && stare === 'pune' ? `${zona(140 / k)}<g class="inapoi" transform="translate(46 -46) scale(${1 / k})"><circle r="20"/><path d="M-8 -8L8 8M8 -8L-8 8"/></g>` : ''}`)).join('');
      if (stare === 'pune' && puse.length) $('#bucati').lastElementChild.addEventListener('pointerup', scoate);
      // Podurile peste propriul drum au și un desen deasupra vehiculului, cât trece pe sub ele.
      // La fel munții, peste tunel: sub ei vehiculul nu se vede deloc.
      const sus = peDrum.map((b, i) => ({ ...b, i })).filter((b) => b.peste === 'drum' || b.peste === 'munte');
      $('#deasupra').innerHTML = sus.map((b) => la(b.c, b.l, b.peste === 'drum' ? desenul(b) : `<g transform="rotate(${b.dir * 90})">${tunel(b.dir)}</g>`)).join('');
      poduri = sus.map((b, i) => ({ el: $('#deasupra').children[i], ...(b.peste === 'munte' ? { d: Infinity, tunel: lungime(seg.slice(0, b.i + 1)) } : { d: lungime(seg.slice(0, peDrum.findIndex((q) => q.c === b.c && q.l === b.l) + 2)) }) }));
      asazaCasutele(peDrum);
      lucruri.forEach((q) => { const i = peDrum.findIndex((b) => b.c === q.c && b.l === q.l); q.d = i < 0 ? null : laMijloc(seg, i); });
      // Cu drumul pus pe la ea, pisica nu mai prinde degetul: acolo se scoate bucata.
      const ultima = peDrum.at(-1);
      if (harta.pisica) $('#pisica').style.pointerEvents = (ultima && apropiat(ultima, harta.pisica)) || peDrum.some((b) => b.c === harta.pisica.c && b.l === harta.pisica.l) ? 'none' : '';
      // La fel vehiculul din garaj, care e lângă prima bucată.
      cap.style.pointerEvents = stare === 'pune' ? 'none' : '';
      const u = undeDuce(harta, puse);
      lista.forEach((p) => {
        p.el.querySelector('.desen').innerHTML = `<g transform="scale(${TAVA}) rotate(${u.dir * 90})">${u.peste && p.fel === 'drept' && u.peste !== 'iar' ? peste(harta.fel, u.peste, u.dir) : bucata(harta.fel, p.fel)}</g>`;
      });
      if (stare === 'pune') gsap.to(lista.map((p) => p.el), { autoAlpha: (i) => (oferita(lista[i]) ? 1 : 0), duration: 0.2 });
      const q = mijloc(u.c, u.l);
      gsap.killTweensOf('#loc-liber');
      gsap.set('#loc-liber', { ...q, autoAlpha: stare === 'pune' ? 1 : 0 });
      gsap.fromTo('#loc-liber rect', { scale: 0.9, transformOrigin: '50% 50%' }, { scale: 1.02, duration: 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut', overwrite: true });
      aseaza();
    }

    function cere() {
      stare = 'pune';
      deseneaza();
      cerinta(TINE[deTrecut()] ?? CERE);
      indiciu.asteapta();
    }

    function scoate() {
      if (stare !== 'pune' || !puse.length) return;
      sunet.ia();
      puse.pop();
      deseneaza();
      indiciu.asteapta();
    }

    function pune(p) {
      gsap.killTweensOf(p.el, 'x,y,scale');
      gsap.set(p.el, { ...p.acasa, scale: 1 });
      puse.push(p.fel);
      sunet.lemn();
      const { fel } = undeDuce(harta, puse);
      if (fel !== 'liber') { stare = 'asteapta'; indiciu.opreste(); }
      deseneaza();
      gsap.from($('#bucati').lastElementChild.firstElementChild, { opacity: 0.2, duration: 0.25 });
      if (fel === 'gata') terminat();
      else if (fel !== 'liber') fundatura(fel);
      else if (deTrecut()) cerinta(TINE[deTrecut()]);
      else if (treceriPe(harta, puse).at(-1).peste) cerinta(CERE);
    }

    const dute = (d, altele) => gsap.to(poz, { d, duration: Math.max(0.3, Math.abs(d - poz.d) / 420), ease: 'power1.inOut', onUpdate: aseaza, ...altele });

    // Drumul nu mai are unde continua: mașina merge până acolo, vedem ce se întâmplă, apoi se întoarce.
    function fundatura(fel) {
      ascundeTavile();
      const capat = lungime(seg) - L / 2, copaci = fel === 'blocat' && inCopaci(harta, puse), departe = capat / 420;
      const tinta = fel === 'balta' ? capat + DINCOLO : capat - 44;
      const timpPana = (d) => Math.max(0.3, Math.min(4.5, ((d - poz.d) * k) / 340));
      // Și pe un drum înfundat, trenul și vaporul trec la fiecare barieră și la fiecare pod întâlnit.
      const asteptari = deAsteptat().filter((o) => o.d < tinta);
      const pleaca = (delay, o = asteptari.shift()) => (o ? dute(o.d, { delay, duration: timpPana(o.d), onComplete: () => TREC[o.fel](() => pleaca(0), o) }) : dute(tinta, {
        delay,
        duration: timpPana(tinta),
        ...(fel === 'blocat' && { ease: pornesteLin }),
        onComplete() {
          const p = peHarta(poz.d);
          // S-a lovit: sare puțin înapoi.
          if (fel === 'blocat') dute(tinta - 14, { duration: 0.35, ease: 'power2.out' });
          if (fel === 'balta') {
            sunet.pleosc();
            gsap.delayedCall(0.7, sunet.broasca);
            svg.querySelectorAll('#stropi circle').forEach((el, i) => gsap.fromTo(el, { x: p.x, y: p.y, autoAlpha: 1, scale: 1 }, { x: p.x + Math.cos(i) * 86, y: p.y + Math.sin(i) * 86, scale: 0.3, autoAlpha: 0, duration: 0.8, ease: 'power2.out' }));
          } else if (fel === 'ocolit') { alLui.claxon(); cheama(); } else if (copaci) cadMere(undeDuce(harta, puse)); else ametit(p);
          voce.spune(`drum-${fel}`, false);
          gsap.delayedCall(1.5, podulLaIntoarcere);
          dute(0, {
            delay: 1.6,
            duration: Math.max(0.3, Math.min(1.3, departe)), // înapoi repede, și de pe drumurile lungi
            onComplete() {
              coboaraPodul(0);
              puse = scurteaza(harta, puse.slice(0, -1));
              puneLucrurile();
              gsap.to('#tavile', { autoAlpha: 1, duration: 0.2 });
              if (fel === 'ocolit') cere(); else cere2();
            },
          });
        },
      }));
      pleaca(0.3);
    }
    // Copacul scutură merele.
    function cadMere({ c, l }) {
      const p = mijloc(c, l);
      sunet.boing();
      gsap.delayedCall(0.3, sunet.buf);
      $('#bucati').insertAdjacentHTML('beforeend', `<g id="mere" transform="translate(${p.x} ${p.y})">${MERE.map(([x, y]) => `<g transform="translate(${x} ${y})"><g><circle r="12" fill="#e2402f" stroke="#8f2318" stroke-width="3"/><path stroke="#5c3d1e" stroke-width="4" stroke-linecap="round" d="M0 -11L4 -18"/></g></g>`).join('')}</g>`);
      gsap.from('#mere > g > g', { y: -70, duration: 0.7, stagger: 0.12, ease: 'bounce.out' });
      const copac = svg.querySelectorAll('[data-viu="copac"] > g')[harta.copaci.findIndex(([a, b]) => a === c && b === l)];
      gsap.fromTo(copac, { rotation: -9, transformOrigin: '50% 80%' }, { rotation: 9, duration: 0.11, repeat: 7, yoyo: true, onComplete: () => gsap.set(copac, { rotation: 0 }) });
    }
    // S-a lovit de margine sau de alt drum: stele în jurul capotei.
    function ametit(p) {
      sunet.boing();
      alLui.claxon();
      $('#deasupra').insertAdjacentHTML('beforeend', `<g id="stele" transform="translate(${p.x} ${p.y})"><g>${[0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a}) translate(0 -62)" fill="#ffd84d" stroke="#23404a" stroke-width="3" stroke-linejoin="round" d="M0 -14L4 -5L14 -4L6 3L9 13L0 7L-9 13L-6 3L-14 -4L-4 -5Z"/>`).join('')}</g></g>`);
      gsap.to('#stele > g', { rotation: 360, svgOrigin: '0 0', duration: 1.5, ease: 'none', onComplete: () => $('#stele')?.remove() });
    }
    // Ca `cere`, dar lasă replica despre fundătură să se audă.
    function cere2() { stare = 'pune'; deseneaza(); indiciu.asteapta(); }

    const ascundeTavile = () => gsap.to([...lista.map((p) => p.el), '#tavile'], { autoAlpha: 0, duration: 0.25 });

    function terminat() {
      ascundeTavile();
      const u = undeDuce(harta, puse);
      $('#capat-final').innerHTML = la(harta.final.c, harta.final.l, iesire((u.dir + 2) % 4));
      raspunsBun();
      gsap.delayedCall(0.6, conduci);
    }

    // Pisica așteaptă lângă drum. Mașina oprește, ea sare înăuntru și coboară la destinație.
    const LANGA = { x: 40, y: -34 };
    function asazaPisica() {
      if (!harta.pisica) return;
      const p = mijloc(harta.pisica.c, harta.pisica.l);
      gsap.set('#pisica', { x: p.x, y: p.y, scale: 1, autoAlpha: 1 });
    }
    function cheama() {
      sunet.sus();
      gsap.fromTo('#pisica > .cap-pisica', { rotation: -14, transformOrigin: '50% 100%' }, { rotation: 14, duration: 0.15, repeat: 7, yoyo: true, onComplete: () => gsap.set('#pisica > .cap-pisica', { rotation: 0 }) });
      gsap.fromTo('#pisica > ellipse', { y: 0 }, { y: -5, duration: 0.15, repeat: 7, yoyo: true });
    }
    function urca(o) {
      if (vine) return;
      vine = true;
      alLui.claxon();
      const p = loculLa(poz.d);
      gsap.timeline()
        .call(sunet.sus, null, 0.4)
        .to('#pisica', { x: p.x, duration: 0.5, ease: 'none' }, 0.4)
        .to('#pisica', { keyframes: [{ y: p.y - 80, duration: 0.25, ease: 'power2.out' }, { y: p.y, duration: 0.25, ease: 'power2.in' }], scale: 0.4 }, 0.4)
        .set('#pisica', { autoAlpha: 0 })
        .call(() => { sunet.prinde(); o.gata = true; vine = false; singur(); }, null, '+=0.2');
    }

    // Pe drum apar, la întâmplare, lucruri și animale: se trag la o parte sau se ating. Se pot da la o parte și dinainte.
    function puneObstacole() {
      const feluri = gsap.utils.shuffle(eApa ? [...PE_APA] : Object.keys(OBSTACOLE)), unde = loculObstacolelor(harta, puse, harta.obstacole ?? 0);
      $('#obstacole').innerHTML = unde.map((_, i) => `<g class="piesa"><g>${OBSTACOLE[feluri[i]]}</g>${zona(Math.max(L, 128 / k))}</g>`).join('');
      return unde.map((i, n) => {
        const mij = laMijloc(seg, i), p = peHarta(mij), a = (p.unghi * Math.PI) / 180, el = $('#obstacole').children[n];
        // Pleacă în lateral, pe partea care rămâne pe hartă.
        const parte = p.y + Math.cos(a) * L < harta.lin * L && p.y + Math.cos(a) * L > 0 ? 1 : -1;
        const o = { fel: 'obstacol', d: mij - LA_OBSTACOL, gata: false, el, loc: { x: p.x, y: p.y }, suna: SUNETE[feluri[n]], spre: { x: -Math.sin(a) * parte, y: Math.cos(a) * parte } };
        gsap.set(el, o.loc);
        gsap.from(el, { autoAlpha: 0, duration: 0.3 });
        gest(svg, el, {
          activ: () => !o.gata && stare === 'condu',
          incepe: () => { sunet.ia(); gsap.killTweensOf(el, 'x,y'); },
          misca: (q) => gsap.set(el, peMasa(q)),
          atinge: () => laOparte(o),
          lasa: () => {
            const dx = gsap.getProperty(el, 'x') - o.loc.x, dy = gsap.getProperty(el, 'y') - o.loc.y, m = Math.hypot(dx, dy);
            if (m > L * 0.45) laOparte(o, { x: dx / m, y: dy / m }); else gsap.to(el, { ...o.loc, duration: 0.3 });
          },
        });
        return o;
      });
    }
    // `tras`: încotro l-a dus degetul; altfel sare singur în lateral.
    function laOparte(o, tras) {
      if (o.gata) return;
      o.gata = true;
      o.suna();
      indiciu.opreste();
      const v = tras ?? o.spre, m = tras ? 30 : L * 0.85, x = gsap.getProperty(o.el, 'x'), y = gsap.getProperty(o.el, 'y');
      gsap.fromTo(o.el.firstElementChild, { rotation: -10, transformOrigin: '50% 80%' }, { rotation: 10, duration: 0.12, repeat: 3, yoyo: true });
      gsap.to(o.el, { x: x + v.x * m, duration: 0.6, ease: 'power1.out' });
      gsap.to(o.el, { keyframes: [{ y: y + (v.y * m) / 2 - (tras ? 12 : 50), duration: 0.3, ease: 'power2.out' }, { y: y + v.y * m, duration: 0.3, ease: 'power2.in' }] });
      gsap.to(o.el, { autoAlpha: 0, duration: 0.4, delay: 1 });
      gsap.delayedCall(0.45, singur);
    }

    function conduci() {
      // Unde se oprește, în ordinea de pe drum: la barieră, la podul mobil, la pisică și în fața obstacolelor.
      opriri = [
        ...deAsteptat(),
        ...(harta.pisica ? [{ fel: 'pisica', d: laMijloc(seg, celule(harta, puse).findIndex((b) => b.c === harta.pisica.c && b.l === harta.pisica.l)), gata: false }] : []),
        ...puneObstacole(),
      ].sort((a, b) => a.d - b.d);
      if (harta.pisica) { const p = mijloc(harta.pisica.c, harta.pisica.l); gsap.to('#pisica', { x: p.x + LANGA.x, y: p.y + LANGA.y, duration: 0.3 }); }
      stare = 'condu';
      cap.style.pointerEvents = '';
      gsap.set('#alegeri', { autoAlpha: 0 });
      voce.spune(eTren ? 'drum-condu-tren' : eApa ? 'drum-condu-vapor' : 'drum-condu-masina');
      alLui.claxon();
      indiciu.opreste();
      gsap.delayedCall(0.8, singur);
    }

    // Vehiculul oprește în fața clădirii, nu peste ea.
    const sosire = () => lungime(seg) - 80;

    const limita = () => Math.min(oprirea()?.d ?? Infinity, sosire());

    function laLimita() {
      if (stare !== 'condu' || vine || poz.d < limita() - 6) return;
      const o = oprirea();
      if (!o || o.d > sosire()) ajuns();
      else if (o.fel === 'pisica') urca(o);
      else if (TREC[o.fel]) TREC[o.fel](() => { o.gata = true; singur(); }, o);
      else if (!o.claxonat) {
        o.claxonat = true;
        alLui.claxon();
        cerinta('drum-obstacol');
        indiciu.asteapta();
        gsap.fromTo(o.el.firstElementChild, { scale: 1, transformOrigin: '50% 90%' }, { scale: 1.12, duration: 0.18, repeat: 3, yoyo: true });
      }
    }

    // Trenul la barieră și vaporul la podul mobil: vehiculul oprește înainte și așteaptă.
    const TREC = { bariera, vapor, sosea };
    const deAsteptat = () => [['bariera', 'sina', 44], ['vapor', 'vapor', 44], ['sosea', 'sosea', LA_SOSEA]].flatMap(([fel, ce, inainte]) => treceri(harta, puse, L, ce).map((d) => ({ fel, d: d - inainte, gata: false }))).sort((a, b) => a.d - b.d);
    // Clopotul și luminile roșii, cât bariera e jos sau podul sus. Întoarce cum se opresc.
    function clipeste() {
      const becuri = svg.querySelectorAll('#bucati .lumina-rosie');
      let bate = 0;
      const clopot = gsap.to({}, { duration: 0.4, repeat: -1, onRepeat() { sunet.clopot(); bate++; becuri.forEach((b, i) => b.classList.toggle('aprinsa', (i + bate) % 2 === 0)); } });
      return () => { clopot.kill(); becuri.forEach((b) => b.classList.remove('aprinsa')); };
    }
    // Podul se ridică (toate, dacă drumul trece râul de mai multe ori), vaporul trece printre aripi, podul coboară.
    function vapor(dupa) {
      if (vine) return;
      vine = true;
      indiciu.opreste();
      voce.spune('drum-vapor', false);
      sunet.vapor();
      const stinge = clipeste(), pana = (cuVapor.l === undefined ? harta.lin : harta.col + 1) * L + 220;
      gsap.timeline()
        .call(sunet.scartie, null, 0.3)
        .to(poz, { pod: 1, duration: 1.1, ease: 'sine.inOut', onUpdate: aseaza }, 0.3)
        .set('#vaporul', { x: 0, y: -L * 1.8, autoAlpha: 1 }, 0.6)
        .call(sunet.vapor, null, 1.2)
        .to('#vaporul', { y: pana, duration: 4, ease: 'none' }, 0.6)
        .to('#vaporul', { x: 5, duration: 0.5, repeat: 7, yoyo: true, ease: 'sine.inOut' }, 0.6)
        .set('#vaporul', { autoAlpha: 0 })
        .call(sunet.scartie)
        .to(poz, { pod: 0, duration: 0.9, ease: 'sine.inOut', onUpdate: aseaza })
        .call(() => { stinge(); vine = false; dupa(); });
    }

    // Vaporul claxonează, mașinile trec, apoi podul lor se ridică și coboară după ce a trecut el.
    function sosea(dupa, o) {
      if (vine) return;
      vine = true;
      indiciu.opreste();
      voce.spune('drum-pod-sus', false);
      alLui.claxon();
      coboaraPodul(0);
      const stinge = clipeste(), { x } = peHarta(o.d + LA_SOSEA + L / 2);
      gsap.timeline()
        .set('#masini', { x, y: -L, autoAlpha: 1 }, 0.4)
        .call(glas('autobuz').claxon, null, 0.6)
        .to('#masini', { y: harta.lin * L + 340, duration: 2.6, ease: 'none' }, 0.4)
        .set('#masini', { autoAlpha: 0 })
        .call(sunet.scartie)
        .to(poz, { pod: 1, duration: 1.1, ease: 'sine.inOut', onUpdate: aseaza })
        .call(() => { stinge(); podSus = o.d + LA_SOSEA + L + 70; vine = false; dupa(); });
    }
    function coboaraPodul(timp) {
      podSus = null;
      if (!eApa) return;
      gsap.killTweensOf(poz, 'pod');
      if (!timp) { poz.pod = 0; aseaza(); return; }
      sunet.scartie();
      gsap.to(poz, { pod: 0, duration: timp, ease: 'sine.inOut', onUpdate: aseaza });
    }
    // Înapoi în port, podurile stau ridicate.
    function podulLaIntoarcere() {
      if (!eApa) return;
      podSus = null;
      gsap.killTweensOf(poz, 'pod');
      gsap.to(poz, { pod: 1, duration: 0.3, onUpdate: aseaza });
    }

    let auzitTren = 0;
    function bariera(dupa) {
      if (vine) return;
      vine = true;
      indiciu.opreste();
      voce.spune('drum-bariera', false);
      sunet.tren();
      const stinge = clipeste();
      // De dincolo de un capăt al ecranului până după ce trece ultimul vagon.
      const pana = (sinele.l === undefined ? harta.lin : harta.col + 1) * L + TREN.length * PAS_VAGON + 80;
      gsap.timeline()
        .to(poz, { bariera: 1, duration: 0.6, onUpdate: aseaza })
        .set('#trenul-mare', { y: -L * 1.5, autoAlpha: 1 })
        .call(() => { sunet.tren(); sunet.treceTren(); }, null, '+=0.4')
        .to('#trenul-mare', { y: pana, duration: 3.2, ease: 'none', onUpdate() { const t = Math.floor(this.progress() * 18); if (t !== auzitTren) { auzitTren = t; sunet.pufait(); } } })
        .call(stinge)
        .set('#trenul-mare', { autoAlpha: 0 })
        .to(poz, { bariera: 0, duration: 0.6, onUpdate: aseaza })
        .call(() => { vine = false; dupa(); });
    }

    function ajuns() {
      stare = 'ajuns';
      gsap.killTweensOf(poz, 'd');
      alLui.claxon();
      voce.spune('drum-gata', false);
      gsap.fromTo('#tinta', { scale: 1, transformOrigin: '50% 100%' }, { scale: 1.18, duration: 0.2, repeat: 5, yoyo: true });
      const p = mijloc(harta.final.c, harta.final.l);
      if (harta.pisica) gsap.fromTo('#pisica', { x: p.x - 40, y: p.y - 30, scale: 0.4, autoAlpha: 1 }, { x: p.x - 86, y: p.y + 20, scale: 1, duration: 0.6, ease: 'bounce.out', onComplete: cheama });
      // Lucrurile strânse coboară la destinație, unul câte unul; cele rămase pe hartă sar, ca să fie văzute.
      lucruri.filter((q) => q.luat && !q.casuta?.dus).forEach((q, i, toate) => {
        gsap.killTweensOf(q.el);
        $('#harta').append(q.el); // în fața casei
        gsap.fromTo(q.el, { x: p.x, y: p.y, scale: 0.3, autoAlpha: 0 }, { x: p.x + (i - (toate.length - 1) / 2) * 42, y: p.y + 40, scale: 0.7, autoAlpha: 1, duration: 0.5, delay: 0.3 + i * 0.35, ease: 'back.out(2)', onStart: sunet.prinde });
      });
      const uitate = [...lucruri.filter((q) => !q.luat), ...casute.filter((o) => !o.dus)].map((q) => q.el);
      if (uitate.length) gsap.to(uitate, { y: '-=26', duration: 0.25, delay: 1.2, repeat: 7, yoyo: true, ease: 'power1.out' });
      raspunsBun();
      gsap.delayedCall(1.4, () => deAles(svg, { vehicul: eTren ? 'tren' : eApa ? 'vapor' : 'masina', tinta: peEcran(p) }, () => {
        gsap.to('#alegeri', { autoAlpha: 1, duration: 0.3 });
        stare = 'alege';
        indiciu.asteapta();
      }));
    }

    function inca() {
      if (stare !== 'alege') return;
      stare = 'asteapta';
      indiciu.opreste();
      gsap.set('#alegeri', { autoAlpha: 0 });
      const uitat = lucruri.find(deDus);
      podulLaIntoarcere();
      dute(0, {
        duration: 1.2,
        onComplete() {
          coboaraPodul(0);
          asazaPisica();
          puneLucrurile();
          if (!uitat) { conduci(); return; }
          // A rămas ceva pe hartă: drumul se redeschide de unde se mai poate ajunge la el.
          puse = uitat.casuta ? scurteaza(harta, puse, caleCuLivrare(uitat, uitat.casuta)) : scurteaza({ ...harta, pisica: { c: uitat.c, l: uitat.l } }, puse);
          $('#capat-final').innerHTML = '';
          gsap.to('#tavile', { autoAlpha: 1, duration: 0.2 });
          cere();
        },
      });
    }

    function inainte() {
      if (stare !== 'alege') return;
      stare = 'asteapta';
      indiciu.opreste();
      gsap.killTweensOf('#loc-liber rect');
      gata();
    }

    // Vehiculul merge singur, dar se poate și trage pe drum; când ridici degetul, pleacă mai departe.
    const tragere = creeazaTragere();
    let start = null, miscat = false; // start: unde a prins degetul vehiculul
    cap.addEventListener('pointerdown', (ev) => {
      if (stare !== 'condu' || vine || !tragere.incepe(ev.pointerId, 0, 0, { x: 0, y: 0 })) return;
      cap.setPointerCapture(ev.pointerId);
      gsap.killTweensOf(poz, 'd');
      start = { x: ev.clientX, y: ev.clientY };
      miscat = false;
      alLui.pleaca();
    });
    cap.addEventListener('pointermove', (ev) => {
      if (!start || stare !== 'condu' || vine || !tragere.muta(ev.pointerId, 0, 0)) return;
      miscat ||= Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > TAP;
      if (!miscat) return;
      const q = punctSvg(svg, ev.clientX, ev.clientY);
      poz.d = Math.min(limita(), aproapeDe(seg, peMasa(q), poz.d));
      aseaza();
      laLimita();
    });
    const lasa = (ev) => {
      if (!tragere.termina(ev.pointerId)) return;
      start = null;
      singur();
    };
    for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) cap.addEventListener(tip, lasa);
    // Pornește încet și frânează la timp pentru următoarea oprire; dacă drumul se eliberează din mers, nici nu încetinește.
    let viteza = 0, merge = false;
    function singur() { merge = stare === 'condu' && !vine && !start; }
    gsap.to({}, {
      duration: 1, repeat: -1,
      onUpdate() {
        if (!merge || stare !== 'condu' || vine || start) { merge = false; viteza = 0; return; }
        const s = Math.min(0.05, gsap.ticker.deltaRatio(60) / 60), rest = limita() - poz.d, a = ACCELERATIE / k;
        viteza = Math.min(viteza + a * s, VITEZA / k, Math.sqrt(2 * a * Math.max(0, rest)) + 12);
        poz.d += Math.min(Math.max(0, rest), viteza * s);
        aseaza();
        if (limita() - poz.d < 1) { merge = false; viteza = 0; laLimita(); }
      },
    });

    const SUNA = { rata: sunet.mac, copac: sunet.ciripit, tinta: alLui.claxon };
    svg.querySelectorAll('[data-viu]').forEach((z) => jucarie(z.lastElementChild, z.dataset.viu === 'tinta' ? $('#tinta') : z.firstElementChild, SUNA[z.dataset.viu]));

    piese(svg, lista, {
      activ: (p) => stare === 'pune' && oferita(p),
      ridica: sunet.ia,
      laTinta: ({ y }) => y < BARA,
      pus: pune,
    });
    $('#inca').addEventListener('pointerup', inca);
    $('#inainte').addEventListener('pointerup', inainte);

    // Pentru probe: face singur pasul la care e jocul.
    this.pas = () => {
      if (stare === 'pune') {
        // Drumul s-a închis singur: scoatem bucăți până se poate ajunge.
        const rest = cale(harta, puse);
        if (rest) pune(lista.find((p) => p.fel === rest[0])); else scoate();
      }
      else if (stare === 'condu') { const o = oprirea(); if (o?.fel === 'obstacol') laOparte(o); else singur(); }
      else inainte();
    };

    asazaPisica();
    if (harta.pisica) jucarie($('#pisica').lastElementChild, $('#pisica .cap-pisica'), sunet.hihi);
    puneLucrurile();
    if (rauri.length) gsap.to('.rau-unda', { strokeDashoffset: -126, duration: 3, repeat: -1, ease: 'none' });
    apar(lista);
    cere();
  },

  opreste() { indiciu?.opreste(); },
};
