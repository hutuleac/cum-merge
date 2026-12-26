// „Din plat în 3D”: jocul. Copilul trage, pliază sau învârte o formă plată, iar ea devine un lucru cunoscut.
import { creeazaLumea } from './lume.js';
import { M, rotunjit } from './unelte.js';
import { faCorp, bucati, planseta, PODOABE } from './forme-corpuri.js';
import { ALEGERI, CULCATE, IN_PICIOARE } from './forme-alegeri.js';
import { RUNDE, TRASE, COMBINATII, inainteaza } from '../forme.js';
import { punctSvg } from '../atinge.js';
import { amesteca } from '../logica.js';
import { creeazaIndiciu } from '../indiciu.js';
import { ascundeMana, arataMana, arataRotire } from '../mana.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';
import * as sunet from '../sunet.js';

const DEPARTE = { trage: 8.8, pliaza: 10.6, invarte: 8.8, ghiceste: 8.8, combina: 9.2 }, PRAG = 0.985;
// Înclinarea camerei: forma plată se vede de sus, corpul mai din lateral.
const VEDERE = { trage: [1.05, 0.44], pliaza: [1.05, 0.5], invarte: [0.62, 0.46], semicerc: [0.78, 0.46], ghiceste: [0.5, 0.5], combina: [0.62, 0.5] };
const note = (t) => sunet.ton(330 * 2 ** (Math.round(t * 8) / 8));

export function porneste(svg, panza, { voce, gata, runda }) {
  const cer = RUNDE[runda], L = creeazaLumea(svg, panza, { podeaGoala: false }), { T, scena, ochi, tinta } = L;
  scena.add(rotunjit(13, 0.3, 8, 0.12, M.tava, [0, -0.25, -0.4]), planseta());
  scena.environmentIntensity = 0.45;
  let stare = 'asteapta', gest = null, vedere = (VEDERE[cer.forma] ?? VEDERE[cer.fel])[0], spre = vedere, aproape = DEPARTE[cer.fel], departe = aproape;
  const priveste = (t) => { const [a, b] = VEDERE[cer.forma] ?? VEDERE[cer.fel]; spre = a + (b - a) * t; };
  const cere = (id) => { stare = 'lucru'; voce.spune(id); indiciu.asteapta(); };
  const sta = () => { stare = 'asteapta'; indiciu.opreste(); };
  const punct = (x, y, z) => L.peEcran(new T.Vector3(x, y, z));

  // Corpul e gata: sare, se întoarce puțin și primește podoabele. Întoarce animația.
  function devine(c, obiect) {
    const alt = ALEGERI[obiect], p = (PODOABE[obiect] ?? alt.face)(), tl = gsap.timeline(), y = c.o.position.y;
    tl.call(sunet.prinde).to(c.o.position, { y: y + 0.35, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' })
      .to(c.o.rotation, { y: CULCATE.includes(obiect) ? -0.55 : 0.55, duration: 0.6, ease: 'sine.inOut' }, '<');
    if (CULCATE.includes(obiect)) tl.add(culca(c, 0.6));
    // Colacul se ridică în picioare, ca o roată.
    const [sus, gros] = IN_PICIOARE[obiect] ?? [];
    if (sus) tl.to(c.interior.rotation, { x: Math.PI / 2, duration: 0.6, ease: 'power2.inOut' }).to(c.interior.position, { y: sus, z: -gros, duration: 0.6, ease: 'power2.inOut' }, '<').call(sunet.poc);
    p.visible = false;
    (obiect === 'dintate' ? c.o : c.interior).add(p);
    tl.call(() => { if (alt) coloreaza(c.interior, p, alt.culoare); p.visible = true; sunet.pistol(); }, null, '+=0.15');
    if (obiect === 'casa') casa(c, p.userData, tl);
    else tl.fromTo(p.scale, { x: 0.3, y: 0.3, z: 0.3 }, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'back.out(1.6)' });
    // Două roți dințate: una o împinge pe cealaltă, în sens invers.
    if (obiect === 'dintate') {
      const { pereche, a } = p.userData, tura = { duration: 5, repeat: -1, ease: 'none' };
      tl.to(c.o.position, { x: -0.8, duration: 0.5 }, '<').call(() => { spre = 0.75; sunet.clic(); gsap.to([c.interior.rotation, a.rotation], { y: '+=6.2832', ...tura }); gsap.to(pereche.rotation, { y: '-=6.2832', ...tura }); });
    }
    return tl;
  }
  // Corpul își schimbă culoarea; podoabele și muchiile, nu.
  function coloreaza(interior, podoabe, culoare) {
    interior.traverse((o) => { if (!o.isMesh) return; for (let q = o; q; q = q.parent) if (q === podoabe) return; for (const m of [o.material].flat()) { m.vertexColors = false; m.color.set(culoare); } });
  }
  // Copilul alege ce devine corpul: trei modele mici în față, fiecare gata făcut. Toate sunt bune.
  function alegerea(c) {
    let ales = false, atinsa = null;
    const Z = -2.4, lista = amesteca(cer.alege).map((obiect, i) => {
      const r = corpul(cer.fel, cer.forma, (i - 1) * 2.1, 1.0, 0.52), alt = ALEGERI[obiect], p = (PODOABE[obiect] ?? alt.face)();
      r.pune(1);
      if (alt) coloreaza(r.interior, p, alt.culoare);
      (obiect === 'dintate' ? r.o : r.interior).add(p);
      if (CULCATE.includes(obiect)) { r.interior.rotation.x = Math.PI / 2; r.interior.position.set(0, -TRASE.triunghi.puncte[0][1], -TRASE.triunghi.inalt / 2); }
      if (IN_PICIOARE[obiect]) { r.interior.rotation.x = Math.PI / 2; r.interior.position.set(0, IN_PICIOARE[obiect][0], -IN_PICIOARE[obiect][1]); }
      if (obiect === 'casa') r.interior.position.y = p.userData.inalt;
      if (obiect === 'casa') r.o.scale.setScalar(0.42);
      if (obiect === 'dintate') r.o.position.x -= 0.35;
      r.o.rotation.y = CULCATE.includes(obiect) ? -0.4 : 0.4;
      r.o.traverse((o) => { o.castShadow = false; });
      const k = r.o.scale.x;
      gsap.from(r.o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: 0.25 + i * 0.12, ease: 'back.out(1.5)' });
      return { ...r, obiect, k };
    });
    gsap.to(c.o.position, { z: Z, duration: 0.5, ease: 'sine.inOut' });
    sunet.poc();
    gsap.delayedCall(0.7, () => cere('forme-alege'));
    const gaseste = (e) => { const o = L.ceAtinge(e, lista.map((r) => r.o), 130); return lista.find((r) => r.o === o); };
    function alege(r) {
      if (ales) return;
      ales = true;
      sta();
      stare = 'gata';
      sunet.ia();
      const tl = gsap.timeline();
      for (const q of lista) if (q !== r) tl.to(q.o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3 }, 0);
      tl.to(r.o.position, { x: 0, y: 0.5, z: Z + 0.6, duration: 0.5, ease: 'power2.in' }, 0.1).to(r.o.scale, { x: 0.05, y: 0.05, z: 0.05, duration: 0.2 }, 0.45)
        .to(c.o.position, { z: 0, duration: 0.5, ease: 'sine.inOut' }, 0.5)
        .call(() => { for (const q of lista) { q.o.removeFromParent(); q.o.traverse((x) => x.geometry?.dispose()); } }).add(() => incheie(c, r.obiect));
    }
    return {
      jos(_, e) { atinsa = gaseste(e); },
      misca() {},
      // Atins sau tras, modelul e ales.
      atinge() { if (atinsa) alege(atinsa); },
      lasa(intrerupt) { if (atinsa && !intrerupt) alege(atinsa); },
      pas() { alege(lista.find((r) => r.obiect === cer.obiect)); },
      // Mâna trece pe la toate, ca să nu pară că doar unul e bun.
      arata() { arataMana(L.peEcran(lista[0].o), L.peEcran(lista[2].o)); },
      proba: () => ({ alegeri: lista.map((r) => { const p = L.peEcran(r.o); return [r.obiect, p.x, p.y - 30]; }) }),
    };
  }
  // Zidurile cresc sub acoperiș, țiglele se așază rând cu rând, apoi apare curtea.
  function casa(c, { ziduri, randuri, curte, inalt }, tl) {
    for (const o of [...randuri, curte]) o.visible = false;
    tl.call(() => { aproape = 8.2; c.interior.traverse((o) => { if (o.isLineSegments) o.visible = false; }); })
      .fromTo(ziduri.scale, { y: 0.01 }, { y: 1, duration: 0.8, ease: 'power2.out' }).to(c.o.position, { y: inalt, duration: 0.8, ease: 'power2.out' }, '<');
    randuri.forEach((o, i) => tl.call(() => { o.visible = true; if (i % 2 === 0) sunet.lemn(); }, null, '+=0.09'));
    tl.call(() => { curte.visible = true; sunet.poc(); }).fromTo(curte.scale, { x: 0.45, z: 0.45 }, { x: 1, z: 1, duration: 0.5, ease: 'back.out(1.3)' });
  }
  // Prisma se culcă pe o față: triunghiul ajunge în față, cu vârful în sus.
  function culca(c, durata) {
    const { puncte, inalt } = TRASE.triunghi, i = c.interior;
    return gsap.timeline().to(i.rotation, { x: Math.PI / 2, duration: durata, ease: 'power2.in' }).to(i.position, { y: -puncte[0][1], z: -inalt / 2, duration: durata, ease: 'power2.in' }, '<').call(sunet.lemn);
  }
  // Tot ce ține de corp stă într-un grup interior: cel de afară se întoarce și sare, cel dinăuntru se culcă.
  function corpul(fel, forma, x = 0, z = 0, marime = 1) {
    const c = faCorp(fel, forma), o = new T.Group();
    o.add(c.o);
    o.position.set(x, 0, z);
    o.scale.setScalar(marime);
    // Învârtitul pornește din stânga și trece întâi prin față: se vede cum crește corpul.
    if (fel === 'invarte') o.rotation.y = Math.PI - 0.3;
    scena.add(o);
    return { ...c, interior: c.o, o };
  }
  const sare = (c) => { sunet.boing(); return gsap.to(c.o.position, { y: '+=0.4', duration: 0.24, yoyo: true, repeat: 3, ease: 'power2.out' }); };
  function sfarsit(c) {
    sta();
    stare = 'gata';
    priveste(1);
    joc = alegerea(c);
  }
  function incheie(c, obiect) {
    devine(c, obiect).call(() => { rundaGata(svg, gata); voce.spune('forme-gata', false); if (!['casa', 'dintate'].includes(obiect)) sare(c); }, null, '+=0.1').call(gata, null, '+=2.6');
  }

  // Trasul în sus și învârtitul: un singur număr, de la plat la gata.
  function lucreaza(c, fel, laGata) {
    const u = { t: 0 };
    let nota = 0, terminat = false;
    const pune = () => {
      if (terminat) return;
      c.pune(u.t);
      priveste(u.t);
      if (Math.round(u.t * 8) !== nota) { nota = Math.round(u.t * 8); note(u.t); }
      if (u.t >= PRAG) { terminat = true; gsap.killTweensOf(u); u.t = 1; c.pune(1); gest = null; sta(); laGata(); }
    };
    const pana = (t, durata) => gsap.to(u, { t, duration: durata, ease: 'sine.inOut', overwrite: true, onUpdate: pune });
    cere(fel === 'trage' ? 'forme-trage' : 'forme-invarte');
    return {
      jos() { gsap.killTweensOf(u); },
      misca(q, de) { u.t = inainteaza(fel, u.t, q.x - de.x, q.y - de.y); pune(); },
      // O atingere face o treime.
      atinge() { pana(Math.min(1, (Math.floor(u.t * 3 + 0.05) + 1) / 3), 0.6); },
      pas() { sta(); pana(1, 1.4); },
      arata() {
        const { x, z } = c.o.position;
        if (fel === 'invarte') { arataRotire(punct(x, 0.8, z), 120); return; }
        const p = punct(x, u.t, z);
        arataMana(p, { x: p.x, y: p.y - 200 });
      },
      proba: () => ({ t: u.t, fel, loc: punct(c.o.position.x, 0.6, c.o.position.z) }),
    };
  }
  function continuu() { const c = corpul(cer.fel, cer.forma); return lucreaza(c, cer.fel, () => sfarsit(c)); }

  // Mai multe corpuri, făcute pe rând în dreapta; fiecare zboară la locul lui în obiectul din stânga, desenat ca o umbră.
  function combinat() {
    const parti = COMBINATII[cer.obiect], tot = new T.Group(), umbre = bucati(cer.obiect, true);
    tot.add(...umbre);
    tot.position.set(-1.55, 0, -0.3);
    tot.rotation.y = 0.35;
    tot.scale.setScalar(0.85);
    scena.add(tot);
    let i = -1, lucru;
    function urmatoarea() {
      const p = parti[++i], c = corpul(p.fel, p.forma, 1.6, 0.5, 0.95);
      priveste(0);
      gsap.from(c.o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, ease: 'back.out(1.5)' });
      lucru = lucreaza(c, p.fel, () => pune(c, p));
    }
    function pune(c, { la, k = 1, rot = [0, 0, 0] }) {
      gsap.killTweensOf(c.o.scale);
      tot.attach(c.o);
      const d = 0.75;
      gsap.timeline({ delay: 0.35 }).call(sunet.aer)
        .to(c.o.position, { x: la[0], z: la[2], duration: d, ease: 'sine.inOut' }).to(c.o.position, { keyframes: [{ y: la[1] + 1, ease: 'sine.out' }, { y: la[1], ease: 'sine.in' }], duration: d }, '<')
        .to(c.o.rotation, { x: rot[0], y: rot[1], z: rot[2], duration: d, ease: 'sine.inOut' }, '<').to(c.o.scale, { x: k, y: k, z: k, duration: d, ease: 'sine.inOut' }, '<')
        .call(() => { umbre[i].visible = false; sunet.prinde(); if (i + 1 < parti.length) { raspunsBun(); urmatoarea(); } else final(); });
    }
    function final() {
      stare = 'gata';
      const p = PODOABE[cer.obiect](), d = p.userData;
      p.visible = false;
      tot.add(p);
      const tl = gsap.timeline().to(tot.position, { x: 0, z: 0, duration: 0.8, ease: 'sine.inOut' }).to(tot.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: 'sine.inOut' }, '<')
        .call(() => { p.visible = true; sunet.pistol(); }).fromTo(p.scale, { x: 0.3, y: 0.3, z: 0.3 }, { x: 1, y: 1, z: 1, duration: 0.5, ease: 'back.out(1.4)' })
        .call(() => { rundaGata(svg, gata); voce.spune('forme-gata', false); }, null, '+=0.2');
      if (cer.obiect === 'racheta') {
        tl.call(() => { d.flacara.visible = true; sunet.racheta(); gsap.to(d.flacara.scale, { y: 1.5, duration: 0.08, repeat: -1, yoyo: true }); }, null, '+=0.8')
          .to(tot.position, { x: 0.03, duration: 0.05, repeat: 11, yoyo: true }).to(tot.position, { y: 7, duration: 1.8, ease: 'power2.in' });
      } else if (cer.obiect === 'locomotiva') {
        const drum = 9, a = tot.rotation.y;
        let abur = -1;
        tl.call(sunet.tren, null, '+=0.8').to(tot.position, { x: drum * Math.cos(a), z: -drum * Math.sin(a), duration: 2.6, ease: 'power2.in', onUpdate() { const k = Math.floor(this.progress() * 12); if (k !== abur) { abur = k; sunet.pufait(); } } }).to(d.roti.map((r) => r.rotation), { z: -drum / 0.32, duration: 2.6, ease: 'power2.in' }, '<');
      } else tl.call(() => sare({ o: tot })).to({}, { duration: 2.4 });
      tl.call(gata, null, '+=0.5');
    }
    urmatoarea();
    // Bucata de acum primește toate gesturile.
    return { jos: () => lucru.jos(), misca: (q, de) => lucru.misca(q, de), atinge: () => lucru.atinge(), pas: () => lucru.pas(), arata: () => lucru.arata(), proba: () => ({ ...lucru.proba(), parte: i }) };
  }

  // Pliatul: fiecare față se ridică singură, trasă spre mijloc sau atinsă.
  function pliat() {
    const c = corpul('pliaza', cer.forma, cer.forma === 'cruce' ? -0.7 : 0);
    let f = null, t = 0;
    const libere = () => c.fete.filter((q) => !q.pusa);
    const spreMijloc = (q) => { const a = L.peEcran(q.m), b = L.peEcran(c.baza), d = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { a, b, x: (b.x - a.x) / d, y: (b.y - a.y) / d, d }; };
    const misca = (q, la, gata) => { const u = { t: q.t }; q.mers?.kill(); q.mers = gsap.to(u, { t: la, duration: 0.5, ease: la ? 'back.out(1.2)' : 'power2.out', onUpdate: () => q.pune(Math.min(1, u.t)), onComplete: gata }); };
    function ridica(q) {
      q.pusa = true;
      const n = c.fete.length - libere().length;
      priveste(n / c.fete.length);
      if (!libere().length) sta();
      misca(q, 1, () => {
        q.asezata = true;
        note(n / c.fete.length);
        if (!c.fete.every((r) => r.asezata)) return;
        gsap.to(c.o.position, { x: 0, duration: 0.5, ease: 'sine.inOut' });
        sfarsit(c);
      });
    }
    let dir = null, mers = 0;
    cere('forme-pliaza');
    return {
      jos(q, e) { const m = L.ceAtinge(e, libere().map((r) => r.m), 120); f = m && c.fete.find((r) => r.m === m); if (f) { f.mers?.kill(); dir = spreMijloc(f); mers = 0; t = f.t; sunet.ia(); } },
      misca(q, de) { if (!f) return; mers += (q.x - de.x) * dir.x + (q.y - de.y) * dir.y; f.pune(Math.max(0, Math.min(1, t + mers / Math.max(110, dir.d)))); },
      atinge() { if (f) ridica(f); f = null; },
      // Lăsată pe drum: continuă dacă a trecut de o treime, altfel cade la loc.
      lasa(intrerupt) { if (!f) return; if (!intrerupt && f.t > 0.33) ridica(f); else misca(f, 0); f = null; },
      pas() { const q = libere()[0]; if (q) ridica(q); },
      arata() { const q = libere()[0]; if (q) { const { a, b } = spreMijloc(q); arataMana(a, b); } },
      proba: () => ({ ramase: libere().length, fete: libere().map((q) => { const p = L.peEcran(q.m); return [p.x, p.y]; }), baza: L.peEcran(c.baza) }),
    };
  }

  // Ghicitul: un obiect și trei forme plate. Forma aleasă se face corp pe loc; dacă iese altceva, se vede.
  function ghicit() {
    let i = 0, q, model, lista = [], incercate, gasite;
    const bune = () => q.bune ?? [q.buna];
    function pune() {
      q = cer.intrebari[i];
      incercate = new Set();
      gasite = [];
      const compus = COMBINATII[q.obiect];
      model = compus ? { o: new T.Group() } : corpul(q.fel, q.buna, 0, -2, 0.85);
      if (compus) { model.o.add(...bucati(q.obiect), PODOABE[q.obiect]()); model.o.position.z = -2; model.o.scale.setScalar(0.72); scena.add(model.o); } else { model.pune(1); model.interior.add(PODOABE[q.obiect]()); }
      model.o.rotation.y = 0.5;
      // O variantă e numele formei sau, când mișcările diferă, `fel:forma`.
      lista = amesteca(q.variante).map((id, k) => { const [forma, fel = q.fel] = id.split(':').reverse(); return { forma: id, ...corpul(fel, forma, (k - 1) * 1.95, 0.95, forma === 'cos' ? 1.2 : 0.56) }; });
      for (const c of [model, ...lista]) gsap.from(c.o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, ease: 'back.out(1.5)' });
      sunet.poc();
      cere('forme-ghiceste');
    }
    const cresti = (c, t) => { const u = { t: 1 - t }; return gsap.to(u, { t, duration: 0.9, ease: 'sine.inOut', onUpdate: () => c.pune(u.t) }); };
    function alege(c) {
      sta();
      incercate.add(c.forma);
      sunet.ia();
      const bun = bune().includes(c.forma);
      const tl = gsap.timeline().add(cresti(c, 1));
      if (!bun) {
        tl.call(() => { sunet.boing(); voce.spune('forme-altceva', false); }).to(c.o.rotation, { y: '+=0.35', duration: 0.12, yoyo: true, repeat: 5 }).add(cresti(c, 0), '+=0.9').call(() => cere('forme-ghiceste'));
        return;
      }
      gasite.push(c.forma);
      // Mai sunt forme de găsit: cea bună rămâne construită.
      if (gasite.length < bune().length) { tl.call(() => { raspunsBun(); sare(c); }).call(() => cere('forme-ghiceste'), null, '+=1.1'); return; }
      if (!q.bune) tl.add(devine(c, q.obiect));
      tl.call(() => { raspunsBun(); sare(c); sare(model); });
      if (++i < cer.intrebari.length) tl.call(() => { for (const r of [model, ...lista]) { r.o.removeFromParent(); r.o.traverse((x) => x.geometry?.dispose()); } pune(); }, null, '+=2.2');
      else tl.call(() => { rundaGata(svg, gata); voce.spune('forme-gata', false); }, null, '+=0.6').call(gata, null, '+=2.6');
    }
    pune();
    const libere = () => lista.filter((r) => !gasite.includes(r.forma));
    const atinsa = (e) => { const o = L.ceAtinge(e, libere().map((r) => r.interior), 120); return o && lista.find((r) => r.interior === o); };
    let c = null;
    return {
      jos(_, e) { c = atinsa(e); },
      misca() {},
      // Atinsă sau trasă, forma e aleasă.
      atinge() { if (c) alege(c); },
      lasa(intrerupt) { if (c && !intrerupt) alege(c); },
      pas() { alege(libere().find((r) => bune().includes(r.forma))); },
      arata() { const r = libere().find((x) => !incercate.has(x.forma)) ?? libere()[0]; arataMana(L.peEcran(r.interior)); },
      proba: () => ({ intrebare: i, total: cer.intrebari.length, gasite: gasite.length, variante: libere().map((r) => { const p = L.peEcran(r.interior); return [r.forma, p.x, p.y]; }), buna: libere().find((r) => bune().includes(r.forma))?.forma }),
    };
  }

  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => joc.arata() });
  const aseaza = () => { ochi.position.set(0, 0.75 + departe * Math.sin(vedere), departe * Math.cos(vedere)); tinta.set(0, 0.75, 0); };
  aseaza();
  let joc = cer.fel === 'pliaza' ? pliat() : cer.fel === 'ghiceste' ? ghicit() : cer.fel === 'combina' ? combinat() : continuu();

  function cadru(_, dt) {
    vedere += (spre - vedere) * Math.min(1, (dt / 1000) * 5);
    departe += (aproape - departe) * Math.min(1, (dt / 1000) * 3);
    aseaza();
    L.deseneaza();
  }
  gsap.ticker.add(cadru);

  const lasa = (intrerupt) => { const g = gest; gest = null; if (!g) return; if (!g.miscat && !intrerupt) joc.atinge(); else joc.lasa?.(intrerupt); };
  svg.onpointerdown = (e) => {
    indiciu.atins();
    // Un deget care doar se sprijină pe ecran lasă locul celui nou; unul care trage, nu.
    if (gest) { if (gest.miscat) return; lasa(true); }
    if (stare !== 'lucru') return;
    const q = punctSvg(svg, e.clientX, e.clientY);
    gest = { id: e.pointerId, de: q, start: q, miscat: false };
    svg.setPointerCapture(e.pointerId);
    joc.jos(q, e);
  };
  svg.onpointermove = (e) => {
    if (!gest || e.pointerId !== gest.id || stare !== 'lucru') return;
    const q = punctSvg(svg, e.clientX, e.clientY);
    if (!gest.miscat && Math.hypot(q.x - gest.start.x, q.y - gest.start.y) < 12) return;
    gest.miscat = true;
    const { de } = gest;
    gest.de = q;
    joc.misca(q, de);
  };
  svg.onpointerup = svg.onpointercancel = (e) => { if (gest?.id === e.pointerId) lasa(e.type !== 'pointerup' || stare !== 'lucru'); };

  return {
    pas() { if (stare !== 'lucru') return; lasa(true); joc.pas(); },
    opreste() {
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare, ...joc.proba() }),
  };
}
