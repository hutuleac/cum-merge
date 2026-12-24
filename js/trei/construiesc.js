// „Atelierul meu”: jocul. O formă plată vine de pe margine pe masă, devine corp, apoi se mută, se culcă și se pune peste altele.
import { creeazaLumea } from './lume.js';
import { M, rotunjit } from './unelte.js';
import { faCorp, planseta } from './forme-corpuri.js';
import { CORPURI, CEL_MULT, K, cum, reazem, locNou, potrivit, asazaToate, tintit, varful, citita } from '../construiesc.js';
import { TRASE, INVARTITE, PLIATE, PIRAMIDA, inclinata, inainteaza } from '../forme.js';
import { punctSvg } from '../atinge.js';
import { creeazaIndiciu } from '../indiciu.js';
import { ascundeMana, arataMana, arataRotire } from '../mana.js';
import * as progres from '../progres.js';
import * as sunet from '../sunet.js';

// Formele stau pe margini, ca masa să rămână liberă: în stânga cele cu băț și cea care se pliază, în dreapta cele care se trag, apoi coșul.
const STANGA = ['con', 'minge', 'colac', 'piramida'], DREAPTA = ['cub', 'cutie', 'cilindru', 'prisma'];
const LOC = Object.fromEntries([...STANGA.map((f, i) => [f, { x: 72, y: 78 + i * 140 }]), ...DREAPTA.map((f, i) => [f, { x: 1061, y: 78 + i * 140 }])]), COS = { x: 1061, y: 654 }, MARGINE = 146;
const cale = (puncte, k, x0 = 0, y0 = 0) => `<path stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="M${puncte.map(([x, y]) => `${(x0 + x * k).toFixed(1)} ${(y0 - y * k).toFixed(1)}`).join('L')}Z"`;
function desenul(f) {
  const { fel, forma } = CORPURI[f];
  if (fel === 'trage') return `${cale(TRASE[forma].puncte, f === 'cutie' ? 34 : 46, 0, f === 'prisma' ? 8 : 0)} fill="${TRASE[forma].culoare}"/>`;
  if (fel === 'pliaza') { const l = PIRAMIDA.latura / 2, v = l + inclinata(PIRAMIDA); return `${cale([[l, l], [0, v], [-l, l], [-v, 0], [-l, -l], [0, -v], [l, -l], [v, 0]], 21)} fill="${PLIATE[forma].culoare}"/>${cale([[l, l], [-l, l], [-l, -l], [l, -l]], 21)} fill="none"/>`; }
  const { profil, culoare } = INVARTITE[forma], sus = Math.max(...profil.map(([, y]) => y)), k = 40;
  return `<path stroke="#5d666a" stroke-width="7" stroke-linecap="round" d="M-16 -48V48${f === 'colac' ? 'M-16 0H4' : ''}"/>${cale(profil, k, -16, (sus * k) / 2)} fill="${culoare}"/>`;
}
const TAVA = `<g id="tava">${Object.entries(LOC).map(([f, { x, y }]) => `<g transform="translate(${x} ${y})"><g class="piesa" data-f="${f}"><rect class="atins" x="-68" y="-68" width="136" height="136"/><rect x="-60" y="-60" width="120" height="120" rx="24" fill="#fff" fill-opacity=".88"/>${desenul(f)}</g></g>`).join('')}
  <g transform="translate(${COS.x} ${COS.y})"><g id="cos"><path fill="#8fa3a6" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M-36 -30H36L28 46H-28Z"/><path stroke="#23404a" stroke-width="5" stroke-linecap="round" d="M-14 -14L-11 30M14 -14L11 30M0 -14V30M-46 -32H46M-12 -34V-44H12V-34" fill="none"/></g></g></g>`;

const PRAG = 0.985, INCLINARE = 0.42;

export function porneste(svg, panza, { voce }) {
  const L = creeazaLumea(svg, panza, { podeaGoala: false }), { T, scena, ochi, tinta } = L;
  scena.add(rotunjit(13, 0.3, 8, 0.12, M.tava, [0, -0.25, -0.4]), planseta());
  scena.environmentIntensity = 0.45;
  svg.querySelector('#mana').insertAdjacentHTML('beforebegin', TAVA);
  const cos = svg.querySelector('#cos'), tava = [...svg.querySelectorAll('[data-f]')];
  // `lucru`: corpul nefăcut încă. `dus`: cel din mână.
  let lista = [], lucru = null, dus = null, gest = null, departe = 9.6, mijloc = 0.9, rand = 0;

  const punct = (x, y, z) => L.peEcran(new T.Vector3(x, y, z));
  const cere = (id) => { voce.spune(id); indiciu.asteapta(); };
  const plina = () => lista.length + (dus && !lista.includes(dus) ? 1 : 0) >= CEL_MULT;
  const peTava = () => { for (const el of tava) el.style.opacity = plina() ? 0.4 : 1; };
  const salveaza = () => progres.tine('construiesc', lista.filter((p) => p.gata).map(({ f, poz, x, y, z }) => ({ f, poz, x, y, z })));

  // `o` stă la locul lui, `salt` sare, `interior` se culcă.
  function corpul(f, date = {}) {
    const { fel, forma } = CORPURI[f], c = faCorp(fel, forma), salt = new T.Group(), o = new T.Group(), p = { f, poz: 0, x: 0, y: 0, z: 0, gata: false, t: 0, c, salt, o, interior: c.o, ...date };
    salt.add(c.o);
    // Învârtitul pornește din stânga și trece întâi prin față.
    if (fel === 'invarte') salt.rotation.y = Math.PI - 0.3;
    o.add(salt);
    o.scale.setScalar(K);
    scena.add(o);
    return p;
  }
  // Corpul e închis: bățul și foile ascunse pleacă, altfel degetul le-ar nimeri.
  function inchide(p) {
    p.c.pune(1);
    p.gata = true;
    p.salt.rotation.y = 0;
    for (const m of [...p.interior.children]) if (!m.visible) { m.removeFromParent(); arunca(m); }
  }
  const arunca = (o) => o.traverse((m) => { m.geometry?.dispose(); for (const x of [m.material].flat()) if (x && !Object.values(M).includes(x)) x.dispose(); });
  const sare = (p, inalt = 0.35) => { gsap.killTweensOf(p.salt.position); return gsap.timeline().to(p.salt.position, { y: inalt / K, duration: 0.16, ease: 'power2.out' }).to(p.salt.position, { y: 0, duration: 0.2, ease: 'bounce.out' }); };
  function culca(p, durata) {
    const { rot = [0, 0, 0], muta = [0, 0, 0], sfert = 0 } = cum(p), [x, y, z] = rot, [a, b, c] = muta, cu = { duration: durata, ease: 'power2.inOut', overwrite: true };
    gsap.to(p.interior.rotation, { x, y, z, ...cu });
    gsap.to(p.interior.position, { x: a, y: b, z: c, ...cu });
    gsap.to(p.o.rotation, { y: (sfert * Math.PI) / 2, ...cu });
  }
  function pleaca(p) {
    lista = lista.filter((q) => q !== p);
    if (lucru === p) { lucru = null; cere('construiesc-cere'); }
    if (dus === p) dus = null;
    gsap.killTweensOf([p.o.position, p.o.scale, p, p.salt.position, p.interior.position, p.interior.rotation, p.o.rotation]);
    gsap.to(p.o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.25, ease: 'power2.in', onComplete() { p.o.removeFromParent(); arunca(p.o); } });
  }

  // Fiecare corp ajunge unde îi e locul: cade drept sau, dacă nu s-a ținut, sare alături.
  function aseaza(nou) {
    const r = asazaToate(lista, nou);
    let cazut = false;
    for (const p of lista.filter((q) => !r.some((a) => a.p === q))) pleaca(p); // masa e plină până la margini
    for (const { p, x, y, z, cade } of r) {
      const mutat = Math.hypot(p.o.position.x - x, p.o.position.y - y, p.o.position.z - z) > 0.002, deSus = p.o.position.y;
      Object.assign(p, { x, y, z });
      if (!mutat) continue;
      gsap.killTweensOf(p.o.position);
      if (cade) {
        cazut = true;
        gsap.timeline().to(p.o.position, { x, z, duration: 0.55, ease: 'sine.out' }).to(p.o.position, { keyframes: [{ y: deSus + 0.45, duration: 0.2, ease: 'power2.out' }, { y, duration: 0.35, ease: 'power2.in' }] }, '<').call(() => { sunet.lemn(); sare(p, 0.18); });
      } else {
        gsap.to(p.o.position, { x, z, duration: 0.14, ease: 'sine.out' });
        gsap.to(p.o.position, { y, duration: Math.min(0.4, 0.12 + Math.abs(deSus - y) * 0.16), ease: 'power2.in', onComplete: () => (p === nou && y > 0 ? sunet.ton(262 * 2 ** (y / 2)) : sunet.lemn()) });
      }
    }
    if (cazut) sunet.boing();
    peTava();
    salveaza();
  }

  // Forma e pe masă: acum se trage, se învârte sau se pliază.
  function incepe(p) {
    lucru = p;
    cere(`forme-${CORPURI[p.f].fel}`);
  }
  function creste(p, t) {
    if (p.gata) return;
    const inainte = Math.round(p.t * 8);
    p.t = t;
    p.c.pune(t);
    if (Math.round(t * 8) !== inainte) sunet.ton(330 * 2 ** (Math.round(t * 8) / 8));
    if (t < PRAG) return;
    gsap.killTweensOf(p, 't');
    inchide(p);
    if (lucru === p) { lucru = null; gest = null; cere('construiesc-cere'); }
    sunet.prinde();
    sare(p);
    salveaza();
  }
  function pana(p, t, durata) { const u = { t: p.t }; p.mers?.kill(); p.mers = gsap.to(u, { t, duration: durata, ease: 'sine.inOut', onUpdate: () => creste(p, u.t) }); }

  function pune(p) {
    Object.assign(p, potrivit(p, lista));
    p.y = reazem(p, lista).y;
    lista.push(p);
    aseaza(p);
    if (!p.gata && lista.includes(p)) incepe(p); else indiciu.asteapta();
  }
  // Cine alege altă formă la jumătate nu pierde nimic: prima se termină singură.
  const termina = () => { if (lucru) { const p = lucru; lucru = null; pana(p, 1, 0.5); } };
  const nuMaiIncape = () => { sunet.boing(); gsap.fromTo(cos, { rotation: -9 }, { rotation: 9, duration: 0.09, repeat: 5, yoyo: true, transformOrigin: '50% 100%', onComplete: () => gsap.set(cos, { rotation: 0 }) }); };
  function dinTava(f) {
    const loc = !plina() && locNou(f, lista);
    if (!loc) { nuMaiIncape(); return; }
    termina();
    const p = corpul(f, loc);
    p.o.position.set(loc.x, 1.4, loc.z);
    sunet.ia();
    pune(p);
  }

  // Ce e în mână plutește puțin deasupra locului unde va cadea.
  function ia(p, e, dx, dy) {
    dus = p;
    p.duce = { dx, dy };
    gsap.killTweensOf(p.o.position);
    if (lista.includes(p)) { lista = lista.filter((q) => q !== p); aseaza(); }
    peTava();
    sunet.ia();
    indiciu.opreste();
    purta(e);
  }
  const laMargine = (e) => { const { x } = punctSvg(svg, e.clientX, e.clientY); return x < MARGINE || x > 1133 - MARGINE; };
  function purta(e) {
    const p = dus, s = svg.getScreenCTM().a, d = { clientX: e.clientX + p.duce.dx * s, clientY: e.clientY + p.duce.dy * s };
    Object.assign(p, tintit(ochi.position, L.peSol(d, 0, -8), lista));
    const loc = potrivit(p, lista), y = reazem({ ...p, ...loc }, lista).y;
    p.spre = { ...loc, y: y + 0.3 };
    const afara = laMargine(e);
    if (afara !== p.afara) { p.afara = afara; const k = afara ? K * 0.55 : K; gsap.to(p.o.scale, { x: k, y: k, z: k, duration: 0.15, overwrite: true }); gsap.to(cos, { scale: afara ? 1.2 : 1, duration: 0.15, transformOrigin: '50% 50%' }); }
  }
  function lasaJos(intrerupt) {
    const p = dus;
    dus = null;
    gsap.to(cos, { scale: 1, duration: 0.15, transformOrigin: '50% 50%' });
    if (p.afara && !intrerupt) { sunet.pufait(); pleaca(p); peTava(); salveaza(); indiciu.asteapta(); return; }
    if (p.afara) { p.afara = false; gsap.to(p.o.scale, { x: K, y: K, z: K, duration: 0.15, overwrite: true }); }
    pune(p);
  }
  // Atins, un corp se culcă sau se întoarce; cele care stau într-un singur fel sar.
  function atins(p) {
    const n = CORPURI[p.f].pozitii.length;
    sare(p, 0.5);
    if (n < 2) { sunet.hihi(); return; }
    p.poz = (p.poz + 1) % n;
    sunet.clic();
    culca(p, 0.32);
    aseaza(p);
  }

  const indiciu = creeazaIndiciu({
    repeta: () => voce.repeta(false),
    ascunde: ascundeMana,
    arata() {
      if (lucru) {
        const { x, y, z } = lucru;
        if (CORPURI[lucru.f].fel === 'invarte') { arataRotire(punct(x, y + 0.5, z), 100); return; }
        const p = punct(x, y + 0.1, z);
        arataMana(p, { x: p.x, y: p.y - 180 });
        return;
      }
      // Pe rând: o formă nouă vine pe masă, apoi un corp de pe masă trece peste altul.
      const jos = lista.filter((p) => p.gata && !p.y), [a, b] = jos;
      if (b && rand++ % 2 === 0) { arataMana(L.peEcran(b.o), punct(a.x, varful([a]), a.z)); return; }
      const f = tava[Math.floor(Math.random() * tava.length)].dataset.f;
      arataMana(LOC[f], punct(0, 0, 0.5));
    },
  });

  function cadru(_, dt) {
    const s = dt / 1000, sus = Math.max(1.8, varful(dus && !dus.afara ? [...lista, dus] : lista));
    // Camera se dă înapoi cât crește turnul; cu un corp în mână stă, ca degetul să nu alunece de pe loc.
    if (!dus) { const k = Math.min(1, s * 3); departe += (7.7 + sus * 1.62 - departe) * k; mijloc += (sus * 0.53 - mijloc) * k; }
    ochi.position.set(0, mijloc + departe * Math.sin(INCLINARE), departe * Math.cos(INCLINARE));
    tinta.set(0, mijloc, 0);
    if (dus) { const k = Math.min(1, s * 18), { x, y, z } = dus.o.position, q = dus.spre; dus.o.position.set(x + (q.x - x) * k, y + (q.y - y) * k, z + (q.z - z) * k); }
    L.deseneaza();
  }

  const lasa = (intrerupt) => {
    const g = gest;
    gest = null;
    if (!g) return;
    if (dus) { lasaJos(intrerupt); return; }
    if (g.miscat || intrerupt) return;
    if (g.f) dinTava(g.f);
    else if (g.lucru === lucru && lucru) pana(lucru, Math.min(1, (Math.floor(lucru.t * 3 + 0.05) + 1) / 3), 0.6);
    else if (g.p && lista.includes(g.p)) atins(g.p);
  };
  svg.onpointerdown = (e) => {
    indiciu.atins();
    // Un deget care doar se sprijină pe ecran lasă locul celui nou; unul care trage, nu.
    if (gest) { if (gest.miscat) return; lasa(true); }
    const q = punctSvg(svg, e.clientX, e.clientY), f = e.target.closest('[data-f]')?.dataset.f;
    gest = { id: e.pointerId, de: q, start: q, miscat: false, f, lucru: f ? null : lucru };
    if (!f && !lucru) { const o = L.ceAtinge(e, lista.filter((p) => p.gata).map((p) => p.o), 60); gest.p = o && lista.find((p) => p.o === o); }
    if (gest.lucru) lucru.mers?.kill();
    svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove = (e) => {
    if (!gest || e.pointerId !== gest.id) return;
    const q = punctSvg(svg, e.clientX, e.clientY), { de, start, f, p } = gest;
    if (dus) { purta(e); return; }
    if (!gest.miscat) {
      if (Math.hypot(q.x - start.x, q.y - start.y) < 12) return;
      gest.miscat = true;
      if (f) {
        if (plina()) { nuMaiIncape(); return; }
        termina();
        const nou = corpul(f), s = L.peSol(e, 0, -8);
        nou.o.position.set(s.x, s.y + 0.3, s.z);
        ia(nou, e, 0, 34);
        return;
      }
      if (p && lista.includes(p)) { const b = L.peEcran(p.o); ia(p, e, b.x - start.x, b.y - start.y); return; }
    }
    gest.de = q;
    if (gest.lucru && gest.lucru === lucru) creste(lucru, inainteaza(CORPURI[lucru.f].fel === 'invarte' ? 'invarte' : 'trage', lucru.t, q.x - de.x, q.y - de.y));
  };
  svg.onpointerup = svg.onpointercancel = (e) => { if (gest?.id === e.pointerId) lasa(e.type !== 'pointerup'); };

  // Ce a construit data trecută e încă pe masă.
  lista = citita(progres.tinut('construiesc')).map((d) => {
    const p = corpul(d.f, d), { rot = [0, 0, 0], muta = [0, 0, 0], sfert = 0 } = cum(p);
    inchide(p);
    p.interior.rotation.set(...rot);
    p.interior.position.set(...muta);
    p.o.rotation.y = (sfert * Math.PI) / 2;
    p.o.position.set(p.x, p.y, p.z);
    return p;
  });
  peTava();
  gsap.ticker.add(cadru);
  cere('construiesc-cere');

  return {
    // „?”: termină forma începută; altfel aduce una nouă. Pe masa plină arată coșul.
    pas() {
      lasa(true);
      if (lucru) { pana(lucru, 1, 1.2); return; }
      const f = [...DREAPTA, ...STANGA].sort((a, b) => lista.filter((p) => p.f === a).length - lista.filter((p) => p.f === b).length)[0];
      dinTava(f);
    },
    opreste() {
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare: 'lucru', lucru: lucru && { f: lucru.f, t: lucru.t, loc: punct(lucru.x, lucru.y + 0.3, lucru.z) }, dus: dus?.f ?? null, tava: LOC, cos: COS, corpuri: lista.map((p) => ({ f: p.f, poz: p.poz, gata: p.gata, x: p.x, y: p.y, z: p.z, loc: punct(p.x, p.y + (cum(p).h * K) / 2, p.z), varf: punct(p.x, p.y + cum(p).h * K, p.z) })) }),
  };
}
