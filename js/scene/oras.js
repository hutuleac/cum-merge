// „Orașul meu”: joc liber, fără runde. Copilul pune clădiri și vehicule, schimbă semafoarele, umple stațiile și trimite pompierii.
import { X, Y, FELURI, CEL_MULT, ASTEAPTA_MULT, CLADIRI, LOCURI, STATII, DRUM, nodul, incepe, adauga, asazaPe, scoate, comuta, culoarea, lungaCoada, daFoc, trimite, avanseaza, asezare, deSalvat, citit } from '../oras.js';
import { STRAZI, LOC_GOL, LOCURI_GOALE, PE_TAVA, SOARE, LUNA, COS, FOC, FARURI, cladire, luminile, vehicul, semafoare, aprinde } from '../desen-oras.js';
import { om } from '../desen-statie.js';
import { creeazaTragere } from '../tragere.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { punctSvg } from '../atinge.js';
import { MANA } from '../desen.js';
import * as sunet from '../sunet.js';
import * as progres from '../progres.js';

const RANDURI = [78, 218, 358, 498], STANGA = 72, DREAPTA = 1061, COLT = { x: DREAPTA, y: 654 };
const TAVA = [...CLADIRI.map((fel, i) => ({ fel, x: STANGA, y: RANDURI[i] })), ...Object.keys(FELURI).map((fel, i) => ({ fel, x: DREAPTA, y: RANDURI[i] }))];
const NODURI = [0, 1].flatMap((r) => [0, 1].map((c) => ({ c, r, i: nodul(c, r), x: X[c], y: Y[r] })));
const TAP = 14, SIRENA = 14;
const eCladire = (fel) => CLADIRI.includes(fel), in_ = (p, x, y, l, h = l) => Math.abs(p.x - x) < l && Math.abs(p.y - y) < h;

let indiciu = null, cadru = null, lasa = null, acum = null;

export default {
  id: 'oras',
  runde: 1,
  replici: ['oras-cere', 'oras-semafor', 'oras-foc', 'oras-plin', ...Array.from({ length: ASTEAPTA_MULT }, (_, i) => `nr-${i + 1}`)],
  stare: () => acum,

  porneste(svg, { voce }) {
    const vechi = citit(progres.tinut('oras')), st = incepe();
    let noapte = vechi.noapte, jucat = false, dus = null, timp = 0, atinsLa = 0, semafoareAtinse = 0;
    st.cladiri = vechi.cladiri;
    vechi.vehicule.forEach((fel) => adauga(st, fel));
    svg.innerHTML = `${STRAZI}<g id="cladiri">${LOCURI_GOALE}</g><g id="oameni">${STATII.map((s, i) => `<g transform="translate(${s.x} ${i ? 422 : 308})"></g>`).join('')}</g><g id="pleaca"></g><g id="masini"></g>
      <rect id="noaptea" x="-2000" y="-1500" width="5200" height="4000" fill="#0b1a42" pointer-events="none" opacity="${noapte ? 0.62 : 0}"/>
      <g id="lumini">${LOCURI_GOALE}</g><g id="faruri"></g><g id="semafoare">${NODURI.map((n) => `<g>${semafoare(n.c, n.r)}</g>`).join('')}</g><g id="focuri">${LOCURI_GOALE}</g><g id="apa"></g><g id="numere"></g>
      <rect class="atins" id="camp" x="-2000" y="-1500" width="5200" height="4000"/>
      ${TAVA.map((t) => `<g class="piesa" data-fel="${t.fel}" transform="translate(${t.x} ${t.y})"><g><rect fill="#fff" opacity=".9" x="-64" y="-64" width="128" height="128" rx="22"/>${PE_TAVA[t.fel]}</g></g>`).join('')}
      <g class="piesa" id="cerul" transform="translate(${COLT.x} ${COLT.y})"><rect fill="#fff" opacity=".9" x="-64" y="-64" width="128" height="128" rx="22"/><g></g></g>
      <g id="cos" transform="translate(${COLT.x} ${COLT.y})" pointer-events="none"><g><rect fill="#ffd9d2" x="-64" y="-64" width="128" height="128" rx="22"/><g transform="scale(1.25)">${COS}</g></g></g>
      <g id="dus" pointer-events="none"></g>${MANA}`;
    const $ = (s) => svg.querySelector(s), camp = $('#camp'), cos = $('#cos'), mana = $('#dus'), stalpi = [...$('#semafoare').children], desenate = new Map();
    gsap.set([cos, '#mana'], { autoAlpha: 0 });
    const tine = () => progres.tine('oras', deSalvat(st, noapte));
    const salt = (el) => el && gsap.fromTo(el, { scale: 0.8, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)', overwrite: 'auto' });

    // ---- desenul ----
    const inauntru = (strat, i) => $(`#${strat} [data-loc="${i}"]`);
    function locul(i, nou = false) {
      const c = st.cladiri[i];
      inauntru('cladiri', i).innerHTML = c ? `<g>${cladire(c.fel)}</g>` : LOC_GOL;
      inauntru('lumini', i).innerHTML = c?.aprins ? luminile(c.fel) : '';
      inauntru('focuri', i).innerHTML = c?.foc ? FOC : '';
      if (nou) salt(inauntru('cladiri', i).firstElementChild);
    }
    function statia(i, nou = false) {
      const g = $('#oameni').children[i], n = st.statii[i];
      g.innerHTML = Array.from({ length: n }, (_, k) => `<g transform="translate(${(k - (n - 1) / 2) * 13} ${k % 2 ? 2 : -2})"><g><g transform="scale(.29)">${om(k * 3 + i * 5)}</g></g></g>`).join('');
      if (nou && n) salt(g.lastElementChild.firstElementChild);
    }
    function cerul() { $('#cerul').lastElementChild.innerHTML = noapte ? SOARE : LUNA; gsap.to('#noaptea', { attr: { opacity: noapte ? 0.62 : 0 }, duration: 0.8 }); $('#faruri').style.display = noapte ? '' : 'none'; }
    function mutaVehiculul(v, x, y, rot) {
      let d = desenate.get(v);
      if (!d) {
        const pune = (strat, ce) => { $(strat).insertAdjacentHTML('beforeend', `<g>${ce}</g>`); return $(strat).lastElementChild; };
        d = { el: pune('#masini', `<g>${vehicul(v.fel, v.id)}</g>`), far: pune('#faruri', FARURI(FELURI[v.fel].l)), nr: v.fel === 'autobuz' ? pune('#numere', '<circle fill="#ffd75e" stroke="#23404a" stroke-width="2.5" r="13"/><text class="card-nume" y="6"></text>') : null };
        desenate.set(v, d);
      }
      const seVede = x !== null;
      for (const e of [d.el, d.far, d.nr]) if (e) e.style.display = seVede && (e !== d.nr || v.oameni) ? '' : 'none';
      if (!seVede) return;
      const unde = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`;
      d.el.setAttribute('transform', unde);
      d.far.setAttribute('transform', unde);
      if (d.nr) { d.nr.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); if (d.oameni !== v.oameni) { d.oameni = v.oameni; d.nr.lastElementChild.textContent = v.oameni; } }
      d.el.classList.toggle('cu-sirena', v.sirena);
    }

    // ---- ce poate face copilul ----
    const aJucat = () => { jucat = true; }, incercat = {}, eSirena = (v) => v.fel === 'pompieri' || v.fel === 'politie';
    function plin() {
      sunet.boing();
      voce.spune('oras-plin', false);
      gsap.timeline().set(cos, { autoAlpha: 1 }).fromTo(cos.firstElementChild, { rotation: -8 }, { rotation: 8, duration: 0.09, repeat: 9, yoyo: true, transformOrigin: '50% 100%' }).set(cos.firstElementChild, { rotation: 0 }).to(cos, { autoAlpha: 0, duration: 0.3 }, '+=0.8');
    }
    const amestecate = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
    const libere = () => LOCURI.flatMap((_, i) => (st.cladiri[i] ? [] : [i]));
    const loculDe = (p, raza = 95) => LOCURI.map((l, i) => [Math.hypot(l.x - p.x, l.y - p.y), i]).filter(([d]) => d < raza).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
    let ultima = CLADIRI[0];
    function construieste(c, i) { st.cladiri[i] = c; ultima = c.fel; locul(i, true); sunet.poc(); tine(); aJucat(); }
    // Din tavă: `p` e unde a fost lăsat; la o atingere, orașul alege locul.
    function pune(fel, p = null) {
      if (eCladire(fel)) {
        const goale = libere(), la = p && loculDe(p), i = la !== null && !st.cladiri[la] ? la : p && la === null ? null : amestecate(goale)[0];
        if (!goale.length) return plin();
        // Lăsată pe stradă, se duce la cel mai apropiat loc gol.
        return construieste({ fel, aprins: false, foc: 0 }, i ?? goale.sort((a, b) => Math.hypot(LOCURI[a].x - p.x, LOCURI[a].y - p.y) - Math.hypot(LOCURI[b].x - p.x, LOCURI[b].y - p.y))[0]);
      }
      if (st.vehicule.length >= CEL_MULT) return plin();
      adauga(st, fel, p);
      sunet[fel === 'autobuz' || fel === 'pompieri' ? 'claxonMare' : 'claxonDeJoaca']();
      tine();
      aJucat();
    }
    function semaforul(i) {
      if (!comuta(st, i)) return;
      semafoareAtinse++;
      sunet.prinde();
      salt(stalpi[i]);
      aJucat();
    }
    function vineOm(i) {
      incercat.statie = true;
      aJucat();
      if (st.statii[i] < ASTEAPTA_MULT) { st.statii[i]++; statia(i, true); sunet.sus(); }
      else gsap.fromTo($('#oameni').children[i].children, { y: 0 }, { y: -9, duration: 0.14, repeat: 3, yoyo: true, stagger: 0.05 });
      voce.spune(`nr-${st.statii[i]}`, false);
    }
    // Pompierii atinși pleacă la un foc; fără clădiri, doar pornesc sirena.
    function incendiu(v) {
      const i = amestecate(LOCURI.flatMap((_, k) => (st.cladiri[k] && st.cladiri[k].fel !== 'parc' && !st.cladiri[k].foc ? [k] : [])))[0];
      if (i === undefined || !daFoc(st, i, v)) return false;
      locul(i);
      voce.spune('oras-foc', false);
      return true;
    }
    function atinsVehicul(v) {
      if (eSirena(v)) incercat.sirena = true;
      aJucat();
      if (v.fel === 'pompieri') { if (v.foc === undefined && !incendiu(v)) { v.sirena = !v.sirena; v.pana = timp + SIRENA; } sunet.claxonMare(); }
      else if (v.fel === 'politie') { v.sirena = !v.sirena; v.pana = timp + SIRENA; sunet.prinde(); }
      else if (v.fel === 'autobuz') sunet.claxonMare();
      else sunet.claxonDeJoaca();
      salt(desenate.get(v)?.el.firstElementChild);
    }
    function lumina(i) { const c = st.cladiri[i]; c.aprins = !c.aprins; locul(i); salt(inauntru('cladiri', i).firstElementChild); sunet.prinde(); tine(); incercat.lumina = true; aJucat(); }

    // Ce e sub deget: intersecția, apoi vehiculul, stația, clădirea; la urmă, ce e aproape.
    function sub(p) {
      const nod = (l) => NODURI.find((n) => in_(p, n.x, n.y, l)), cat = (v) => {
        const { x, y, rot } = asezare(v), u = (rot * Math.PI) / 180, dx = p.x - x, dy = p.y - y, l = FELURI[v.fel].l / 2 - 15, t = Math.max(-l, Math.min(l, dx * Math.cos(u) + dy * Math.sin(u)));
        return Math.hypot(dx - t * Math.cos(u), dy - t * Math.sin(u));
      };
      const [d, v] = st.vehicule.filter((q) => q.piese.length).map((q) => [cat(q), q]).sort((a, b) => a[0] - b[0])[0] ?? [Infinity], loc = loculDe(p, 72), statie = (l) => STATII.findIndex((s, i) => in_(p, s.x, i ? 432 : 318, l, 50));
      const n = nod(DRUM), s = statie(38), langa = statie(66);
      if (n) return { nod: n.i };
      if (d < 30) return { v };
      if (s >= 0) return { statie: s };
      if (loc !== null && in_(p, LOCURI[loc].x, LOCURI[loc].y, 60, 56)) return { loc };
      if (d < 64) return { v };
      if (langa >= 0) return { statie: langa };
      return nod(84) ? { nod: nod(84).i } : loc !== null ? { loc } : {};
    }

    // ---- degetul ----
    const tragere = creeazaTragere();
    const peCos = (p) => in_(p, COLT.x, COLT.y, 84);
    function ridica(ce) {
      dus = ce;
      mana.innerHTML = `<g>${eCladire(ce.fel) ? cladire(ce.fel) : vehicul(ce.fel, ce.v?.id ?? 1)}</g>`;
      if (ce.v) { Object.assign(ce.v, { piese: [], afara: Infinity, sta: 0, stinge: 0, v: 0 }); mutaVehiculul(ce.v, null); }
      if (ce.de !== undefined) { st.cladiri[ce.de] = null; locul(ce.de); }
      if (ce.v || ce.de !== undefined) { gsap.killTweensOf(cos); gsap.to(cos, { autoAlpha: 1, duration: 0.15 }); }
      sunet.ia();
    }
    function poarta(p) { mana.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y - 18).toFixed(1)}) scale(${peCos(p) && (dus.v || dus.de !== undefined) ? 0.7 : 1.15})`); }
    // `p` null: gestul a fost întrerupt, deci totul rămâne ca înainte.
    function lasaJos(p) {
      const d = dus;
      dus = null;
      mana.innerHTML = '';
      gsap.to(cos, { autoAlpha: 0, duration: 0.25, delay: 0.25 });
      const arunca = p && peCos(p), acolo = p && { x: p.x, y: p.y - 18 };
      if (d.v) {
        if (arunca) { scoate(st, d.v); for (const e of [desenate.get(d.v)?.el, desenate.get(d.v)?.far, desenate.get(d.v)?.nr]) e?.remove(); desenate.delete(d.v); trimite(st); sunet.jos(); } else { if (!acolo || !asazaPe(st, d.v, acolo)) d.v.afara = 0; sunet.poc(); }
        tine();
      } else if (d.de !== undefined) {
        if (arunca) { sunet.jos(); tine(); return; }
        const la = acolo && loculDe(acolo), alta = la !== null && st.cladiri[la];
        if (alta?.foc) construieste(d.c, d.de);
        else { if (alta) { st.cladiri[d.de] = alta; locul(d.de, true); } construieste(d.c, la ?? d.de); }
      } else if (p && in_(p, d.x, d.y, 70)) pune(d.fel); // tras puțin, apoi lăsat pe butonul lui: tot o atingere
      else if (p && in_(p, 566, 372, 566 - 145, 800)) pune(d.fel, acolo);
    }
    function apasat(e, tinta) {
      const p = punctSvg(svg, e.clientX, e.clientY);
      if (dus || !tragere.incepe(e.pointerId, p.x, p.y, { x: 0, y: 0 })) return;
      const el = e.currentTarget;
      let miscat = false, ultimul = p;
      try { el.setPointerCapture(e.pointerId); } catch { /* degetul s-a ridicat deja */ }
      const misca = (q) => {
        if (q.pointerId !== e.pointerId || !tragere.muta(q.pointerId, 0, 0)) return;
        ultimul = punctSvg(svg, q.clientX, q.clientY);
        if (!miscat && Math.hypot(q.clientX - e.clientX, q.clientY - e.clientY) > TAP) {
          miscat = true;
          if (tinta.fel) ridica(tinta);
          else if (tinta.v && tinta.v.piese.length) ridica({ fel: tinta.v.fel, v: tinta.v });
          else if (tinta.loc !== undefined && st.cladiri[tinta.loc] && !st.cladiri[tinta.loc].foc) ridica({ fel: st.cladiri[tinta.loc].fel, c: st.cladiri[tinta.loc], de: tinta.loc });
        }
        if (dus) poarta(ultimul);
      };
      const gata = (q, forta = false) => {
        if (!forta && q.pointerId !== e.pointerId) return;
        tragere.termina(e.pointerId);
        el.removeEventListener('pointermove', misca);
        for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) el.removeEventListener(tip, gata);
        lasa = null;
        const bun = !forta && q.type === 'pointerup';
        if (dus) lasaJos(bun ? ultimul : null); else if (bun && !miscat) atins(tinta);
      };
      el.addEventListener('pointermove', misca);
      for (const tip of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(tip, gata);
      lasa = () => gata(null, true);
    }
    function atins(t) {
      if (t.fel) { salt($(`[data-fel="${t.fel}"]`).firstElementChild); pune(t.fel); } else if (t.nod !== undefined) semaforul(t.nod);
      else if (t.v) atinsVehicul(t.v); else if (t.statie !== undefined) vineOm(t.statie);
      else if (t.loc !== undefined) { if (!st.cladiri[t.loc]) construieste({ fel: ultima, aprins: false, foc: 0 }, t.loc); else if (st.cladiri[t.loc].foc) sunet.claxonMare(); else lumina(t.loc); }
    }
    svg.onpointerdown = () => { atinsLa = timp; indiciu.atins(); };
    camp.addEventListener('pointerdown', (e) => apasat(e, sub(punctSvg(svg, e.clientX, e.clientY))));
    for (const el of svg.querySelectorAll('[data-fel]')) el.addEventListener('pointerdown', (e) => apasat(e, TAVA.find((t) => t.fel === el.dataset.fel)));
    $('#cerul').addEventListener('pointerdown', () => { noapte = !noapte; cerul(); sunet.prinde(); tine(); aJucat(); });

    // ---- timpul ----
    // Cine coboară se vede: iese din autobuz și pleacă pe trotuar.
    function pleacaOm(i) {
      const { x } = STATII[i], y = i ? 454 : 296, spre = Math.random() < 0.5 ? -1 : 1;
      $('#pleaca').insertAdjacentHTML('beforeend', `<g><g transform="scale(.29)">${om(Math.floor(Math.random() * 12))}</g></g>`);
      const el = $('#pleaca').lastElementChild;
      gsap.timeline({ onComplete: () => el.remove() }).fromTo(el, { x, y: y - 20, autoAlpha: 0 }, { y: i ? 432 : 306, autoAlpha: 1, duration: 0.3 }).to(el, { x: x + spre * 105, duration: 1.8, ease: 'none' }).to(el, { autoAlpha: 0, duration: 0.3 }, '-=0.3');
    }
    function laEveniment(e) {
      if (e.fel === 'urca') { statia(e.i); sunet.poc(); }
      else if (e.fel === 'coboara') { sunet.jos(); pleacaOm(e.i); }
      else if (e.fel === 'opreste') sunet.fas();
      else if (e.fel === 'stins') { locul(e.i); sunet.bravo(); }
    }
    cadru = (_t, ms) => {
      const dt = Math.min(ms / 1000, 0.05);
      timp += dt;
      avanseaza(st, dt).forEach(laEveniment);
      let apa = '', suna = false;
      for (const v of st.vehicule) {
        if (v.sirena && v.foc === undefined && timp > (v.pana ?? 0)) v.sirena = false;
        suna ||= v.sirena && !v.stinge && v.piese.length > 0;
        if (!v.piese.length) { mutaVehiculul(v, null); continue; }
        const { x, y, rot } = asezare(v);
        mutaVehiculul(v, x, y, rot);
        if (v.stinge && v.foc !== undefined) { const l = LOCURI[v.foc]; apa += `<path fill="none" stroke="#8fd0f5" stroke-width="8" stroke-linecap="round" stroke-dasharray="14 9" stroke-dashoffset="${(-timp * 160).toFixed(0)}" d="M${x.toFixed(0)} ${y.toFixed(0)}Q${((x + l.x) / 2 + 26).toFixed(0)} ${(Math.min(y, l.y) - 52).toFixed(0)} ${l.x} ${l.y - 34}"/>`; }
      }
      if ($('#apa').innerHTML !== apa) $('#apa').innerHTML = apa;
      if (apa) sunet.bucla('apa', 0.7);
      if (suna) sunet.bucla('sirena', timp % 1.2 < 0.6 ? 0.65 : 1);
      st.cladiri.forEach((c, i) => {
        if (!c?.foc) return;
        const g = inauntru('focuri', i), m = 0.35 + 0.65 * c.foc;
        g.querySelector('.flacari')?.setAttribute('transform', `translate(0 -30) scale(${(m * (1 + 0.06 * Math.sin(timp * 13 + i))).toFixed(3)} ${(m * (1 + 0.12 * Math.sin(timp * 17 + i))).toFixed(3)}) translate(0 30)`);
        g.querySelector('.fum-oras')?.setAttribute('transform', `translate(${(4 * Math.sin(timp * 1.7)).toFixed(1)} ${(-6 * (timp % 1)).toFixed(1)})`);
      });
      for (const n of NODURI) {
        const semn = ['h', 'v'].map((ax) => culoarea(st.semafoare[n.i], ax)), el = stalpi[n.i];
        if (el.dataset.semn !== semn.join()) { el.dataset.semn = semn.join(); aprinde(el, 'h', semn[0]); aprinde(el, 'v', semn[1]); }
      }
      // Cine așteaptă de mult la roșu claxonează slab; prima dată, spune și vocea ce e de făcut.
      const cozi = lungaCoada(st), lunga = Math.max(...cozi);
      if (lunga > 9 && timp - (st.claxonat ?? 0) > 12 && timp - atinsLa < 40 && !dus) {
        st.claxonat = timp;
        sunet.claxonSlab();
        if (jucat && !semafoareAtinse && !st.spus) { st.spus = true; voce.spune('oras-semafor', false); }
      }
      acum = { stare: dus ? 'dus' : 'joc', cladiri: st.cladiri.map((c) => (c ? c.fel[0] + (c.aprins ? '*' : '') + (c.foc ? '!' : '') : '-')).join(' '), vehicule: st.vehicule.map((v) => ({ fel: v.fel, oameni: v.oameni, sirena: v.sirena, ...(v.piese.length ? asezare(v) : {}) })), statii: [...st.statii], semafoare: st.semafoare.map((m) => m.verde).join(''), noapte };
    };
    LOCURI.forEach((_, i) => locul(i));
    cerul();
    gsap.ticker.add(cadru);

    let rand = 0;
    indiciu = creeazaIndiciu({
      repeta: () => { if (!jucat) voce.repeta(false); }, ascunde: ascundeMana,
      // Întâi arată cum se construiește, apoi, pe rând, doar ce n-a încercat încă; după aceea, nimic.
      arata() {
        const i = libere()[0], cozi = lungaCoada(st), coada = Math.max(...cozi) > 4 ? cozi.indexOf(Math.max(...cozi)) : rand % 4, camion = st.vehicule.find((v) => eSirena(v) && v.piese.length), casa = st.cladiri.findIndex((c) => c && !c.foc);
        const noi = jucat ? [!semafoareAtinse && NODURI[coada], !incercat.statie && { x: STATII[0].x, y: 318 }, !incercat.lumina && LOCURI[casa], !incercat.sirena && camion && asezare(camion)].filter(Boolean) : [];
        if (noi.length) return arataMana(noi[rand++ % noi.length]);
        if (jucat || i === undefined) return;
        arataMana({ x: STANGA, y: RANDURI[0] }, { x: LOCURI[i].x, y: LOCURI[i].y });
      },
    });
    // „?” face pe rând câte ceva din tot ce se poate.
    let pasul = 0;
    this.pas = () => {
      lasa?.();
      const cozi = lungaCoada(st), lunga = Math.max(...cozi);
      const lucruri = [
        () => libere().length && (pune(CLADIRI[pasul % 4]), true),
        () => (semaforul(lunga ? cozi.indexOf(lunga) : pasul % 4), true),
        () => (vineOm(st.statii[0] <= st.statii[1] ? 0 : 1), true),
        () => st.vehicule.length < CEL_MULT && (pune(Object.keys(FELURI)[pasul % 4]), true),
        () => { const v = st.vehicule.find((q) => q.fel === 'pompieri' && q.foc === undefined); return v && (atinsVehicul(v), true); },
      ];
      for (let k = 0; k < lucruri.length; k++) if (lucruri[pasul++ % lucruri.length]()) return;
    };
    voce.spune('oras-cere');
    indiciu.asteapta();
  },

  opreste() {
    lasa?.();
    if (cadru) gsap.ticker.remove(cadru);
    cadru = lasa = acum = null;
    indiciu?.opreste();
  },
};
