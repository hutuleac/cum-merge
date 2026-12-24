// „Traseul meu”: copilul desenează cu degetul străzi și șine, cum vrea; mașinile și trenul circulă singure pe ele.
// Fără runde, fără destinație. Ce a construit rămâne salvat pe dispozitiv.
import { COL, LIN, L, brate, eAmestec, vecin, spre, gol, leaga, pune, curata, sterge, citita, asaza, reia, misca, legate, eInchisa, PAS_VAGON, MASINI } from '../liber.js';
import { peAxe } from '../trasee.js';
import { nod, vehicul, TRECERE, MASINUTE } from '../desen-drum.js';
import { MANA } from '../desen.js';
import { punctSvg } from '../atinge.js';
import { creeazaTragere } from '../tragere.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import * as progres from '../progres.js';

const BARA = 636, K = 0.9, LOC = { x: (1133 - COL * L * K) / 2, y: (BARA - LIN * L * K) / 2 };
const TAVA_Y = 690, OSIE_TREN = 25, X_MASINA = 1020;
const PRINS = 58; // cât de aproape de mijlocul unei căsuțe trebuie să treacă degetul, ca o diagonală să nu lase bucăți în plus
const RADIERA = '<g transform="rotate(-24)"><rect x="-50" y="-26" width="100" height="52" rx="10" fill="#f08cc0" stroke="#23404a" stroke-width="5"/><path fill="#2f7fc1" stroke="#23404a" stroke-width="5" d="M-6 -26H40Q50 -26 50 -16V16Q50 26 40 26H-6Z"/></g>';
const UNELTE = [
  { id: 'strada', x: 540, desen: `<g transform="scale(.56)">${nod('strada', [0, 2])}</g><g transform="scale(.62)">${vehicul('strada')[0]}</g>` },
  { id: 'sina', x: 700, desen: `<g transform="scale(.56)">${nod('sina', [0, 2])}</g><g transform="scale(.62)">${vehicul('sina')[0]}</g>` },
  { id: 'radiera', x: 860, desen: `<g transform="scale(.8)">${RADIERA}</g>` },
];

let indiciu = null;

export default {
  id: 'liber',
  runde: 1,
  bara: true,
  replici: ['liber-cere'],

  porneste(svg, { voce }) {
    const h = citita(progres.tinut('liber') ?? gol());
    svg.innerHTML = `<rect class="iarba" x="-2000" y="-1500" width="5200" height="4000"/>
      <g transform="translate(${LOC.x} ${LOC.y}) scale(${K})">
        ${Array.from({ length: COL * LIN }, (_, i) => `<rect class="patrat" x="${(i % COL) * L + 6}" y="${Math.floor(i / COL) * L + 6}" width="128" height="128" rx="18"/>`).join('')}
        <g id="retea">${Array.from({ length: COL * LIN }, (_, i) => `<g transform="translate(${((i % COL) + 0.5) * L} ${(Math.floor(i / COL) + 0.5) * L})"></g>`).join('')}</g>
        <g id="vehicule">${[...MASINUTE.map((m) => [m.desen]), vehicul('sina')].map((v) => `<g>${v.map((d) => `<g><g>${d}</g></g>`).join('')}</g>`).join('')}</g></g>
      <rect class="atins" id="camp" x="-2000" y="-1500" width="5200" height="${1500 + BARA}"/>
      <rect class="banc" x="-2000" y="${BARA}" width="5200" height="2000"/><rect class="muchie" x="-2000" y="${BARA}" width="5200" height="6"/>
      ${UNELTE.map((u) => `<g class="piesa unealta" data-id="${u.id}" transform="translate(${u.x} ${TAVA_Y})"><rect class="atins" x="-79" y="-54" width="158" height="112"/><rect class="tava" x="-70" y="-42" width="140" height="86" rx="20"/><g>${u.desen}</g></g>`).join('')}
      <g class="piesa" id="inca-una" transform="translate(${X_MASINA} ${TAVA_Y})"><rect class="atins" x="-79" y="-54" width="158" height="112"/><rect class="tava" x="-70" y="-42" width="140" height="86" rx="20"/><g id="urmatoarea"></g><g id="plus" transform="translate(48 -24)"><circle r="17" fill="#2f9e58" stroke="#fff" stroke-width="4"/><path stroke="#fff" stroke-width="5" stroke-linecap="round" d="M-8 0H8M0 -8V8"/></g></g>
      <g id="dusa" pointer-events="none"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), casute = [...$('#retea').children], unelte = [...svg.querySelectorAll('.unealta')];
    const desenate = [...$('#vehicule').children].map((g) => [...g.children]);
    // Mașinile cerute de copil; cele fără loc pe hartă (null) apar când drumul e destul de lung.
    const salvate = progres.tinut('liber')?.masini, cerute = MASINI.map((_, k) => (Array.isArray(salvate) && salvate.some((q) => MASINI[q]) ? salvate.includes(k) : k === 0));
    const pePista = MASINI.map(() => null), alte = (k) => pePista.filter((m, q) => m && q !== k);
    let tren = null;
    const toate = () => [...pePista, tren];
    const bariere = new Map(); // căsuța trecerii → cât e de jos bariera
    let unealta = 'strada', jucat = false, inchise = false, clopot = 0;

    gsap.set('#mana', { autoAlpha: 0 });

    const peMijloc = (i) => ({ x: LOC.x + ((i % COL) + 0.5) * L * K, y: LOC.y + (Math.floor(i / COL) + 0.5) * L * K });
    indiciu = creeazaIndiciu({
      repeta: () => voce.repeta(false),
      ascunde: ascundeMana,
      arata: () => arataMana(peMijloc(2 * COL + 2), peMijloc(2 * COL + 6)),
    });
    svg.onpointerdown = () => { if (jucat) ascundeMana(); else indiciu.atins(); };

    const desenul = (i) => {
      if (!eAmestec(h, i)) return ['sina', 'strada'].map((tip) => (h[tip][i] === null ? '' : nod(tip, brate(h[tip][i])))).join('');
      const bune = h.strada[i] === 5 || h.strada[i] === 10;
      // Cât se desenează, trecerea poate fi încă pe jumătate.
      return bune && (h.sina[i] === 5 || h.sina[i] === 10) ? `${nod('sina', brate(h.sina[i]))}<g transform="rotate(${h.strada[i] === 5 ? 0 : 90})">${TRECERE}</g>` : nod('sina', brate(h.sina[i])) + nod('strada', brate(h.strada[i]));
    };
    const puse = casute.map(() => '');
    function deseneaza() {
      casute.forEach((el, i) => {
        const d = desenul(i);
        if (d === puse[i]) return;
        const noua = d && !puse[i];
        puse[i] = d;
        el.innerHTML = `<g>${d}</g>`;
        if (noua) gsap.from(el.firstElementChild, { scale: 0.8, opacity: 0.3, svgOrigin: '0 0', duration: 0.18, ease: 'back.out(2)' });
        if (el.querySelector('.brat')) ridica(i, bariere.get(i) ?? 0); else bariere.delete(i);
      });
    }
    const ridica = (i, jos) => { bariere.set(i, jos); casute[i].querySelectorAll('.brat').forEach((el) => el.setAttribute('transform', `rotate(${(1 - jos) * 90})`)); };

    // Vehiculul apare când are un drum destul de lung; dacă i s-a șters drumul, trece pe altul.
    function pornesc(sigur) {
      const erau = toate();
      pePista.forEach((m, k) => { pePista[k] = reia(h, m, Math.random, pePista.slice(0, k).filter(Boolean)); });
      tren = reia(h, tren);
      if (sigur) {
        cerute.forEach((da, k) => { if (da) pePista[k] ??= asaza(h, 'strada', Math.random, null, { fel: k, alte: alte(k) }); });
        tren ??= asaza(h, 'sina');
        toate().forEach((v, k) => { if (v && !erau[k]) apare(k); });
      }
      if (toate().some(Boolean) && !jucat) { jucat = true; indiciu.opreste(); }
    }
    function apare(k) {
      gsap.from(desenate[k].map((g) => g.firstElementChild), { scale: 0, svgOrigin: '0 0', duration: 0.35, stagger: 0.08, ease: 'back.out(1.8)' });
      if (k === MASINI.length) sunet.tren(); else sunet.vruum();
    }

    // Butonul din dreapta arată următoarea mașină; când au ieșit toate, claxonează.
    const urmatoarea = () => cerute.indexOf(false);
    function arataUrmatoarea() {
      const k = urmatoarea();
      $('#urmatoarea').innerHTML = `<g transform="scale(${k === 4 ? 0.95 : 1.1})">${MASINUTE[k < 0 ? 0 : k].desen}</g>`;
      $('#inca-una').style.opacity = k < 0 ? 0.45 : 1;
      $('#plus').style.display = k < 0 ? 'none' : '';
    }
    function incaUna(aproape = null) {
      const k = urmatoarea(), m = k < 0 ? null : asaza(h, 'strada', Math.random, aproape, { fel: k, alte: alte(k) });
      if (m) {
        cerute[k] = true;
        pePista[k] = m;
        apare(k);
        arataUrmatoarea();
        schimbat(true);
        return;
      }
      sunet.claxonDeJoaca();
      gsap.fromTo('#urmatoarea', { rotation: -8, svgOrigin: '0 0' }, { rotation: 0, svgOrigin: '0 0', duration: 0.5, ease: 'elastic.out(1.2, .3)' });
      // Nu mai încape: mâna arată că trebuie drum.
      if (k >= 0) { arataMana(peMijloc(2 * COL + 2), peMijloc(2 * COL + 6)); gsap.delayedCall(2.5, ascundeMana); }
    }

    function schimbat(gata) {
      if (gata) { curata(h); progres.tine('liber', { ...h, masini: cerute.flatMap((da, k) => (da ? [k] : [])) }); }
      deseneaza();
      pornesc(gata);
    }

    // Desenul cu degetul: din mijloc de căsuță în mijloc de căsuță.
    const tragere = creeazaTragere();
    let acum = null, din = null, miscat = false, pe = null; // căsuța de unde continuă linia, ultimul loc al degetului, vehiculul atins
    const ultima = { strada: null, sina: null };
    const casuta = (q) => { const c = Math.floor(q.x / L), l = Math.floor(q.y / L); return c < 0 || l < 0 || c >= COL || l >= LIN ? null : l * COL + c; };
    const peHarta = (e) => { const q = punctSvg(svg, e.clientX, e.clientY); return { x: (q.x - LOC.x) / K, y: (q.y - LOC.y) / K, bara: q.y > BARA }; };
    function radeaza(i) {
      if (i === null || !sterge(h, i)) return false;
      sunet.ia();
      schimbat(false);
      return true;
    }
    function spreCasuta(i) {
      if (i === null || i === acum) return;
      miscat = true;
      if (unealta === 'radiera') { acum = i; radeaza(i); return; }
      // Degetul a sărit peste o căsuță: linia trece prin ea.
      let facut = false;
      while (acum !== null && acum !== i) {
        const dc = (i % COL) - (acum % COL), dl = Math.floor(i / COL) - Math.floor(acum / COL);
        const j = vecin(acum, Math.abs(dc) >= Math.abs(dl) ? (dc > 0 ? 0 : 2) : dl > 0 ? 1 : 3);
        if (!leaga(h, unealta, acum, spre(acum, j))) break; // aici nu se poate: linia începe din nou de sub deget
        acum = j;
        facut = true;
      }
      acum = i;
      if (facut) { ultima[unealta] = i; sunet.lemn(); schimbat(false); }
    }
    function incepe(e, el, deLaBara) {
      if (!tragere.incepe(e.pointerId, 0, 0, { x: 0, y: 0 })) return;
      el.setPointerCapture(e.pointerId);
      const q = peHarta(e);
      din = q;
      miscat = deLaBara;
      acum = deLaBara ? null : casuta(q);
      const sub = deLaBara ? [] : toate().flatMap((v, k) => (v ? desenate[k].filter((g) => g.dataset.x).map((g) => ({ k, cat: Math.hypot(g.dataset.x - q.x, g.dataset.y - q.y) })) : [])).filter(({ cat }) => cat < 50).sort((a, b) => a.cat - b.cat);
      pe = sub[0]?.k ?? null;
      if (unealta !== 'radiera' || deLaBara) return;
      // Radiera pornită de pe o mașină ia mașina, nu drumul de sub ea; ultima rămâne.
      if (pe !== null && pe < MASINI.length && cerute.filter(Boolean).length > 1) {
        cerute[pe] = false;
        pePista[pe] = null;
        sunet.ia();
        arataUrmatoarea();
      } else radeaza(acum);
    }
    function muta(e) {
      if (!tragere.muta(e.pointerId, 0, 0) || !din) return;
      const q = peHarta(e), n = Math.max(1, Math.ceil(Math.hypot(q.x - din.x, q.y - din.y) / 20));
      for (let k = 1; k <= n; k++) {
        const p = { x: din.x + ((q.x - din.x) * k) / n, y: din.y + ((q.y - din.y) * k) / n }, i = casuta(p);
        if (i !== null && Math.hypot(p.x - ((i % COL) + 0.5) * L, p.y - (Math.floor(i / COL) + 0.5) * L) < PRINS) spreCasuta(i);
      }
      din = q;
    }
    function lasa(e) {
      if (!tragere.termina(e.pointerId)) return;
      const atins = !miscat && e.type === 'pointerup';
      if (atins && pe !== null && unealta !== 'radiera') { if (pe === MASINI.length) sunet.tren(); else sunet.claxonDeJoaca(); }
      else if (atins && unealta !== 'radiera' && acum !== null) {
        if (pune(h, unealta, acum, ultima[unealta])) sunet.lemn();
        // Atins, un drum nelegat de celălalt cheamă vehiculul pe el.
        else if (h[unealta][acum]) cheama(acum);
        ultima[unealta] = acum;
      }
      din = acum = null;
      schimbat(true);
    }
    function cheama(i) {
      if (unealta === 'sina') {
        if (tren && !legate(h, 'sina', i, tren.seg[0].i)) { tren = asaza(h, 'sina', Math.random, i); sunet.tren(); }
        return;
      }
      const k = pePista.findLastIndex(Boolean);
      if (k < 0 || pePista.some((m) => m && legate(h, 'strada', i, m.seg[0].i))) return;
      pePista[k] = asaza(h, 'strada', Math.random, i, { fel: k, alte: alte(k) });
      sunet.vruum();
    }
    const asculta = (el, laInceput) => {
      el.addEventListener('pointerdown', laInceput);
      el.addEventListener('pointermove', muta);
      for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(tip, lasa);
    };
    asculta($('#camp'), (e) => incepe(e, $('#camp'), false));
    function alege(id) {
      unealta = id;
      unelte.forEach((el) => el.classList.toggle('aleasa', el.dataset.id === id));
    }
    // Unealta se atinge sau se trage direct pe hartă.
    unelte.forEach((el) => asculta(el, (e) => { if (din) return; alege(el.dataset.id); sunet.ia(); incepe(e, el, true); }));
    alege('strada');

    // Mașina nouă se atinge sau se trage pe drumul pe care o vrea copilul.
    const buton = $('#inca-una'), dusa = $('#dusa');
    let duce = null;
    buton.addEventListener('pointerdown', (e) => {
      if (din || duce !== null) return;
      duce = e.pointerId;
      buton.setPointerCapture(e.pointerId);
      sunet.ia();
    });
    buton.addEventListener('pointermove', (e) => {
      const k = urmatoarea();
      if (e.pointerId !== duce || k < 0) return;
      const q = punctSvg(svg, e.clientX, e.clientY);
      if (!dusa.innerHTML && Math.hypot(q.x - X_MASINA, q.y - TAVA_Y) < 24) return;
      if (!dusa.innerHTML) dusa.innerHTML = `<g transform="scale(1.2)">${MASINUTE[k].desen}</g>`;
      dusa.setAttribute('transform', `translate(${q.x} ${q.y})`);
    });
    for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) buton.addEventListener(tip, (e) => {
      if (e.pointerId !== duce) return;
      const trasa = !!dusa.innerHTML, q = peHarta(e);
      duce = null;
      dusa.innerHTML = '';
      // Lăsată înapoi în bară, nu pleacă nicăieri.
      if (tip === 'pointerup' && !(trasa && q.bara)) incaUna(trasa ? casuta(q) : null);
    });
    arataUrmatoarea();

    function asazaVehiculele() {
      toate().forEach((v, k) => desenate[k].forEach((g, n) => {
        const arata = !!v && n < v.vagoane;
        g.style.display = arata ? '' : 'none';
        if (!arata) { delete g.dataset.x; return; }
        const p = peAxe(v.seg, v.d - n * PAS_VAGON, MASINUTE[k]?.osii ?? OSIE_TREN);
        g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.unghi})`);
        g.querySelectorAll('.vireaza').forEach((r) => r.setAttribute('transform', `rotate(${p.virare})`));
        g.dataset.x = p.x;
        g.dataset.y = p.y;
      }));
    }
    gsap.to({}, {
      duration: 1, repeat: -1,
      onUpdate() {
        const dt = Math.min(0.05, gsap.ticker.deltaRatio(60) / 60);
        for (const ce of misca(h, { masini: pePista.filter(Boolean), tren }, dt)) if (ce === 'capat') sunet.tren(); else sunet.claxon();
        asazaVehiculele();
        let jos = false;
        for (const [i, cat] of bariere) {
          const inchisa = eInchisa(h, tren, i), nou = Math.max(0, Math.min(1, cat + (inchisa ? dt : -dt) / 0.45));
          jos ||= inchisa;
          if (nou !== cat) ridica(i, nou);
          casute[i].querySelectorAll('.lumina-rosie').forEach((b, n) => b.classList.toggle('aprinsa', inchisa && Math.floor(clopot / 0.4) % 2 === n % 2));
        }
        // Clopotul bate de câteva ori când coboară bariera, nu cât trece tot trenul.
        if (jos && !inchise) clopot = 0;
        if (jos) { const bate = Math.floor(clopot / 0.4); clopot += dt; if (bate < 4 && Math.floor(clopot / 0.4) !== bate) sunet.clopot(); }
        inchise = jos;
      },
    });

    // Ajutorul face un inel mic din unealta aleasă, unde e loc.
    this.pas = () => {
      const tip = unealta === 'radiera' ? 'strada' : unealta, liber = (i) => h.strada[i] === null && h.sina[i] === null;
      for (let l = 0; l < LIN - 1; l++) for (let c = 1; c < COL - 2; c++) {
        const inel = [0, 1, 2].map((q) => l * COL + c + q).concat([2, 1, 0].map((q) => (l + 1) * COL + c + q));
        if (!inel.every(liber)) continue;
        inel.forEach((i, k) => leaga(h, tip, i, spre(i, inel[(k + 1) % 6])));
        sunet.lemn();
        schimbat(true);
        return;
      }
      sunet.claxonDeJoaca();
    };

    schimbat(true);
    if (!jucat) { voce.spune('liber-cere'); indiciu.asteapta(); }
  },

  opreste() { indiciu?.opreste(); },
};
