// Etapele 13, 14 și 19 ale casei: panourile pe partea cu soare, ce duce bateria seara, mașina electrică.
import { S, T, grup, cilindru, cutie, prinde, topeste, mobila } from './santier.js';
import { banc, insira, strat, insigna } from './bloc-banc.js';
import { masinuta } from './bloc-parc.js';
import { amanat } from './bloc-energie.js';
import { panouCasa, bateriaCasei, locPanou, PANTA, LOC_BATERIE } from './casa-gradina.js';
import { locuita } from './casa-stare.js';
import { ursul } from './casa-urs.js';
import { CASA, COAMA } from '../santier.js';
import { RAZA, COPAC, LOC_PANOU, APARATE, CELULE, TELURI, INCARCARI, consum, eGata, pasConsum, areCurent } from '../casa-locuita.js';
import { amesteca } from '../logica.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import { DESEN_APARAT, PANOU_MIC, baterieMica } from '../cerinte-casa.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const trece = (de, la, durata, f, gata) => { const u = { k: de }; gsap.to(u, { k: la, duration: durata, onUpdate: () => f(u.k), onComplete: gata }); };

// ---- 13. panourile ---- De sus se văd amândouă părțile acoperișului. Raza soarelui arată de ce un loc e bun sau nu.
export function panourile(A) {
  const { L, scena } = A, B = banc(A, { tavan: 11, sus: 0.8, perete: 3, aproape: 170, rezerva: 130 }), bat = bateriaCasei(), dir = V(RAZA.x, RAZA.y, RAZA.z).normalize(), puse = [];
  locuita(A);
  A.priveste([-3.4, 26, 14.6], [-0.4, 3.4, 2.5]);
  L.lumineaza(1.5);
  const lumina = scena.children.find((o) => o.isDirectionalLight);
  lumina.position.copy(lumina.target.position).addScaledVector(dir, 24);
  bat.plin(0);
  scena.add(bat);
  const raza = cilindru(0.11, 1, new T.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false, fog: false }), [0, 0, 0], 'y', 0.11, 10);
  raza.castShadow = false; raza.visible = false;
  scena.add(raza);
  // Raza vine dinspre soare până la `la`; în drum poate da de copac.
  function trimite(la) {
    const lung = 9, a = la.clone().addScaledVector(dir, lung), u = { k: 0 };
    raza.visible = true;
    raza.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
    gsap.to(u, { k: 1, duration: 0.6, ease: 'none', onUpdate() { raza.scale.y = Math.max(0.01, lung * u.k); raza.position.copy(a).addScaledVector(dir, (-lung * u.k) / 2); } });
    gsap.delayedCall(1.8, () => { raza.visible = false; });
  }
  const piese = [0, 1, 2].map((i) => Object.assign(B.vino(grup(panouCasa(), prinde(1.6, 0.8, 1.2)), -5 + i * 2, 0.1, 6.6, i, 1.05), { fel: 'panou' }));
  let locuri = [];
  function urmatorul() {
    const n = puse.length, x = LOC_PANOU[n], spate = grup(cutie(1.6, 0.06, 1.2, S.loc));
    spate.children[0].castShadow = false;
    // Trei locuri: unul la soare, unul în umbra copacului, unul pe partea cealaltă.
    const pe = (fel, unde, inclina) => { const o = B.loc(1.6, 0.06, 1.2, unde.x, unde.y, unde.z, { fel }); o.rotation.x = inclina; return o; }, sp = locPanou(-LOC_PANOU[(n + 1) % 3]);
    locuri = amesteca([pe('soare', locPanou(x), PANTA), pe('copac', locPanou(LOC_PANOU[3]), PANTA), pe('spate', V(-sp.x, sp.y, -sp.z), -PANTA)]);
    B.seteaza(piese, locuri, (p, l) => {
      const unde = l ?? locuri.find((o) => o.fel === 'soare'), semn = p.children[0];
      A.sta();
      unde.visible = false;
      gsap.to(p.rotation, { x: unde.rotation.x, duration: 0.6 });
      B.du(p, unde.position, () => {
        sunet.prinde();
        gsap.delayedCall(0.25, () => trimite(unde.fel === 'copac' ? V(COPAC.x, COPAC.y, COPAC.z).addScaledVector(dir, COPAC.r) : unde.fel === 'soare' ? unde.position : V(unde.position.x, COAMA + 0.25, 0)));
        if (unde.fel === 'soare') {
          p.pus = true;
          puse.push(p);
          gsap.delayedCall(0.8, () => { trece(0, 1, 0.4, semn.lumineaza); trece((n) / 3, (n + 1) / 3, 1, bat.plin); A.bine(unde.position.clone().add(V(0, 0.6, 0.5))); });
          gsap.delayedCall(2, () => { locuri.forEach(A.sterge); if (puse.length < 3) urmatorul(); else gata(); });
          return;
        }
        // Raza se oprește în frunze sau în coamă: panoul rămâne stins.
        gsap.delayedCall(0.8, () => { sunet.jos(); if (unde.fel === 'copac') A.bucati.scantei(V(COPAC.x, COPAC.y, COPAC.z)); });
        gsap.delayedCall(1.4, sunet.hihi);
        gsap.delayedCall(2, () => { gsap.to(p.rotation, { x: 0, duration: 0.4 }); B.muta.inapoi(p); gsap.to(p.scale, { x: 1.05, y: 1.05, z: 1.05, duration: 0.4 }); gsap.delayedCall(0.8, () => { unde.visible = true; A.cere('panou', 'casa-umbrit', false); }); });
      }, 1.4);
    });
    A.cere('panou', 'casa-panou');
  }
  function gata() {
    A.sta();
    B.seteaza([], [], () => {});
    A.priveste([4.2, 9, 24], [0.6, 3.6, 0], 2);
    gsap.delayedCall(2.2, () => A.bine(LOC_BATERIE.clone().add(V(0, 1, 0.6))));
    gsap.delayedCall(2.9, () => A.bravo('casa-la-soare', 4));
  }
  gsap.delayedCall(1, urmatorul);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => B.arata(),
    pas() { B.pune(B.libere()[0], locuri.find((l) => l.fel === 'soare')); },
    proba: () => ({ ...B.proba(), bun: 'soare', puse: puse.length }),
  };
}

// ---- 14. ce duce bateria ---- Fiecare lucru aprins ține ocupate celulele lui. Când se cere prea mult, siguranța sare și ultimul se stinge.
const UNDE = { frigider: V(-2.75, 1.45, -0.2), cuptor: V(-1.3, 0.85, -1.2), televizor: V(-0.15, 1.3, -0.6), bec: V(1.3, 2.35, 0.7) };
const SEMN = { frigider: V(-2.75, 2.45, 0), cuptor: V(-1.32, 1.75, -1), televizor: V(0.1, 2.35, -0.6), bec: V(1.55, 1.75, 0.7) };
// Televizorul și luminile lor stau în casă de la runda 14.
export function aparatele(A) {
  const l = (c) => new T.MeshStandardMaterial({ color: '#30363a', emissive: c, emissiveIntensity: 0, roughness: 0.3 }), M = { televizor: l('#5fb8ff'), cuptor: l('#ff7a2a'), frigider: l('#e8f6ff') }, y = CASA.podea + 0.02;
  A.scena.add(mobila('cabinetTelevision', -0.15, y, -1.05), mobila('televisionModern', -0.15, y + 0.42, -1.05), cutie(0.78, 0.44, 0.03, M.televizor, [-0.15, y + 0.75, -0.9]), cutie(0.42, 0.26, 0.03, M.cuptor, [-1.32, y + 0.36, -1.24]), cutie(0.03, 1.1, 0.5, M.frigider, [-2.47, y + 0.75, -0.7]));
  const bec = A.facut.lampi.lampi[2];
  return { aprinde(f, k) { if (f === 'bec') bec.lumineaza(k); else M[f].emissiveIntensity = 1.5 * k; } };
}
export const consumul = (A, { tel, casnice, bat }) => (gata) => {
  const { L, svg } = A, S1 = strat(A), cere = tel === 'trei' ? 'casa-trei' : 'casa-cuptor', t = TELURI[tel];
  const semne = Object.keys(APARATE).map((f) => { const s = insigna(S1, `<g transform="translate(0 -9) scale(.82)">${DESEN_APARAT[f]}</g>${Array.from({ length: APARATE[f] }, (_, i) => `<circle cx="${(i - (APARATE[f] - 1) / 2) * 22}" cy="42" r="8" fill="#45e06a" stroke="#23404a" stroke-width="3.5"/>`).join('')}`, () => SEMN[f], 1.15); return Object.assign(s, { f, fond: s.el.querySelector('circle') }); });
  // Ce se cere: atâtea locuri goale; la al doilea, unul e al cuptorului.
  S1.el.insertAdjacentHTML('beforeend', `<g transform="translate(1040 ${320 - t.cate * 52})"></g>`);
  const tinta = S1.el.lastElementChild;
  const pornite = casnice.pornite ??= [];
  function scrie() {
    const alte = pornite.filter((f) => f !== t.cu), sir = Array.from({ length: t.cate }, (_, i) => (t.cu && !i ? [pornite.includes(t.cu), t.cu] : [alte.length > i - (t.cu ? 1 : 0), alte[i - (t.cu ? 1 : 0)]]));
    tinta.innerHTML = sir.map(([da, f], i) => `<g transform="translate(0 ${i * 104})"><circle r="45" fill="${da ? '#bfe8b4' : '#fff'}" stroke="#23404a" stroke-width="4" ${da ? '' : 'stroke-dasharray="11 9"'}/>${f ? `<g transform="scale(.62)" opacity="${da ? 1 : 0.35}">${DESEN_APARAT[f]}</g>` : ''}</g>`).join('');
    semne.forEach((s) => s.fond.setAttribute('fill', pornite.includes(s.f) ? '#fff0b0' : '#fff'));
  }
  const arataBateria = () => bat.plin(1 - Math.min(CELULE, consum(pornite)) / CELULE);
  function apasa(f) {
    const s = semne.find((o) => o.f === f);
    s.sare();
    if (pornite.includes(f)) { pornite.splice(pornite.indexOf(f), 1); casnice.aprinde(f, 0); sunet.clic(); arataBateria(); scrie(); A.atins(); return; }
    A.sta();
    pornite.push(f);
    sunet.lumina();
    trece(0, 1, 0.3, (k) => casnice.aprinde(f, k));
    arataBateria();
    if (consum(pornite) > CELULE) {
      gsap.delayedCall(0.5, () => { sunet.zap(); pornite.forEach((g) => casnice.aprinde(g, 0)); bat.plin(0); });
      gsap.delayedCall(1.4, () => { pornite.splice(pornite.indexOf(f), 1); pornite.forEach((g) => casnice.aprinde(g, 1)); s.clatina(); sunet.hihi(); arataBateria(); scrie(); A.cere('aparate', 'casa-prea-mult', false); });
      return;
    }
    scrie();
    if (eGata(pornite, t)) { A.bine(UNDE[f].clone().add(V(0, 0.3, 1))); gsap.delayedCall(1.5, () => { S1.el.remove(); gata(); }); } else A.cere('aparate', cere, false);
  }
  const ce = (e) => { const p = punctSvg(svg, e.clientX, e.clientY), l = semne.map((s) => { const [a, b] = [SEMN, UNDE].map((q) => { const o = L.peEcran(q[s.f]); return Math.hypot(o.x - p.x, o.y - p.y); }); return { f: s.f, d: Math.min(a, b + 12) }; }).sort((a, b) => a.d - b.d)[0]; return l.d < 88 ? l.f : null; };
  let tinut = null;
  scrie(); arataBateria();
  gsap.delayedCall(0.5, () => A.cere('aparate', cere));
  return {
    cadru: () => S1.cadru(),
    jos(e) { tinut = ce(e); }, misca() {},
    sus(e) { const f = tinut; tinut = null; if (f && e.type !== 'pointercancel' && ce(e) === f) apasa(f); },
    arata: () => arataMana(L.peEcran(SEMN.frigider), L.peEcran(SEMN.bec)),
    pas: () => apasa(pasConsum(pornite, t)),
    proba: () => ({ pornite, tel, aparate: Object.keys(APARATE).map((id) => ({ id, ...L.peEcran(SEMN[id]) })) }),
  };
};
export const VEDE_PARTERUL = [[0.7, 4.6, 12.8], [0.7, 1.4, 0]];
export function seara(A) {
  const { scena, facut } = A, casnice = aparatele(A), urs = ursul({ mic: true }), bat = facut.energie.baterie;
  locuita(A);
  A.L.cerul.vreme('noapte');
  A.L.lumineaza(0);
  A.priveste([3.4, 5.4, 21], [0.4, 3, 0]);
  A.fata(1, 1.4);
  gsap.delayedCall(0.9, () => A.priveste(...VEDE_PARTERUL, 1.3));
  urs.casca.visible = false;
  urs.position.set(2.5, CASA.podea + 0.02, 1.5);
  urs.rotation.y = -0.5;
  scena.add(urs);
  return insira(A, [(gata) => { let c = null; gsap.delayedCall(2.2, () => { c = consumul(A, { tel: 'trei', casnice, bat })(gata); }); return amanat(() => c); }, (gata) => { urs.sare(1); return consumul(A, { tel: 'cuptor', casnice, bat })(gata); }],
    () => { urs.sare(); gsap.delayedCall(0.6, () => A.bravo('casa-ajunge', 4)); });
}

// ---- 19. mașina electrică ---- Cablul se duce la stâlpul cu panouri sau la cel cu baterie. Are curent doar unul.
const STALPI = { panouri: V(3.7, 0, 7.6), baterie: V(5.5, 0, 7.6) }, PARCAT = 8.7, PRIZA_Y = 0.95;
export const VEDE_ALEEA = [[4, 7.2, 24], [3.6, 2.7, 2]];
function stalpul(fel) {
  const m = new T.MeshStandardMaterial({ color: '#3a4a44', emissive: '#45e06a', emissiveIntensity: 0 }), g = grup(topeste(grup(cutie(0.42, 1.35, 0.3, S.toc, [0, 0.67, 0]), cutie(0.5, 0.08, 0.38, S.negru, [0, 1.38, 0]), cilindru(0.1, 0.06, S.negru, [0, PRIZA_Y, 0.17], 'z', 0.1, 16))), cutie(0.24, 0.1, 0.02, m, [0, 1.2, 0.16]));
  g.position.copy(STALPI[fel]);
  return Object.assign(g, { fel, aprinde(k) { m.emissiveIntensity = 1.8 * k; } });
}
export const incarcarea = (A, cazuri) => (gata) => {
  const { L, scena, facut } = A, bat = facut.energie.baterie, panouri = facut.energie.panouri, stalpi = ['panouri', 'baterie'].map(stalpul), S1 = strat(A), B = banc(A, { tavan: 3, sus: 0.5, perete: 7.4, aproape: 180, rezerva: 120 }), culori = [S.albastru, S.rosu, S.galben];
  let k = -1, masina = null, bara = null, inPriza = null;
  scena.add(...stalpi);
  stalpi.forEach((s) => { gsap.from(s.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'back.out(1.6)' }); s.semn = insigna(S1, s.fel === 'panouri' ? PANOU_MIC : `<g>${baterieMica(0)}</g>`, () => V(s.position.x, 2.3, 7.6), 1.05); });
  const stecher = grup(cilindru(0.1, 0.26, S.negru, [0, 0, 0.06], 'z', 0.12, 14), cilindru(0.03, 0.14, S.tabla, [0, 0, -0.12], 'z', 0.03, 8), prinde(1.1, 0.9, 0.7)), cablu = Array.from({ length: 12 }, () => { const o = cilindru(0.045, 1, S.portocaliu, [0, 0, 0], 'y', 0.045, 8); o.castShadow = false; scena.add(o); return o; });
  scena.add(stecher);
  const ACASA = V(6.8, 0.45, 8.4);
  stecher.acasa = ACASA.clone(); stecher.fel = 'cablu';
  // Semnul bateriei arată câtă are chiar acum.
  const arePlin = (n) => { bat.plin(n / 3); stalpi[1].semn.el.firstElementChild.lastElementChild.innerHTML = baterieMica(n); };
  // Celulele mașinii, deasupra ei.
  S1.el.insertAdjacentHTML('beforeend', '<g></g>');
  S1.lista.push({ el: S1.el.lastElementChild, unde: () => V(masina?.position.x ?? 40, 2.7, 6) });
  const scrie = (n, rosu) => { S1.lista.at(-1).el.innerHTML = `<rect x="-58" y="-24" width="116" height="48" rx="12" fill="${rosu ? '#f3a19a' : '#fff'}" stroke="#23404a" stroke-width="4"/><rect x="58" y="-9" width="9" height="18" fill="#23404a"/>${[0, 1, 2].map((i) => `<rect x="${-46 + i * 32}" y="-14" width="28" height="28" rx="5" fill="${i < n ? '#45e06a' : '#d5dadb'}"/>`).join('')}`; };
  const caz = () => cazuri[k], loc = stalpi.map((s) => B.loc(0.8, 0.8, 0.4, s.position.x, PRIZA_Y, 7.95, { fel: s.fel }));
  const varf = (c) => V(c.position.x, PRIZA_Y, 8.02);
  B.seteaza([stecher], loc, (p, l) => {
    const la = l ?? loc.find((o) => areCurent(caz(), o.fel)), s = stalpi.find((o) => o.fel === la.fel);
    A.sta();
    loc.forEach((o) => { o.visible = false; });
    B.du(p, varf(s), () => {
      sunet.prinde();
      inPriza = s;
      if (!areCurent(caz(), la.fel)) {
        // Panourile noaptea sau bateria goală: nu vine nimic.
        scrie(0, true);
        sunet.jos();
        gsap.fromTo(masina.position, { y: 0 }, { y: 0.05, duration: 0.09, repeat: 5, yoyo: true });
        gsap.delayedCall(0.9, sunet.hihi);
        gsap.delayedCall(1.5, () => { scrie(0); inPriza = null; B.muta.inapoi(p); gsap.delayedCall(0.7, () => { loc.forEach((o) => { o.visible = true; }); A.cere('cablu', 'casa-fara-curent', false); }); });
        return;
      }
      s.aprinde(1);
      if (la.fel === 'panouri') panouri.forEach((q) => q.lumineaza(1));
      [1, 2, 3].forEach((n) => gsap.delayedCall(n * 0.5, () => { scrie(n); sunet.ton(360 + n * 90); if (la.fel === 'baterie') arePlin(3 - n); }));
      gsap.delayedCall(1.9, () => { A.bine(V(masina.position.x - 1, 1.6, 6.8)); inPriza = null; s.aprinde(0); panouri.forEach((q) => q.lumineaza(0)); B.du(p, ACASA, null, 0.4); });
      gsap.delayedCall(2.9, () => { sunet.claxon(); gsap.to(masina.position, { x: 26, duration: 1.8, ease: 'power2.in', onComplete: () => { A.sterge(masina); masina = null; urmatoarea(); } }); });
    }, 0.4);
  });
  function urmatoarea() {
    if (++k === cazuri.length) { A.sta(); S1.el.remove(); stalpi.concat(loc, cablu, stecher).forEach(A.sterge); gata(); return; }
    const { vreme, plina } = caz();
    if (k || vreme !== 'zi') L.cerul.vreme(vreme, 1.2);
    arePlin(plina ? 3 : 0);
    masina = masinuta(culori[k % 3]);
    masina.scale.setScalar(1.25);
    masina.position.set(26, 0, 6);
    masina.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    scena.add(masina);
    scrie(0);
    sunet.camion();
    gsap.to(masina.position, { x: PARCAT, duration: 1.7, ease: 'power2.out', onComplete() { loc.forEach((o) => { o.visible = true; }); A.cere('cablu', 'casa-masina'); } });
  }
  stecher.position.copy(ACASA);
  loc.forEach((o) => { o.visible = false; });
  gsap.delayedCall(0.5, urmatoarea);
  const sus = V(0, 1, 0);
  let ud = 0;
  return {
    cadru(s, t) {
      B.cadru(s, t); S1.cadru(); masina?.cadru();
      // Cablul: din botul mașinii până la ștecher, lăsat puțin în jos.
      const a = V((masina?.position.x ?? 26) - 1.3, 0.75, 6.2), b = stecher.position.clone().add(V(0, 0, 0.15)), la = (q) => a.clone().lerp(b, q).add(V(0, -0.55 * 4 * q * (1 - q) * Math.min(1, a.distanceTo(b) / 5), 0)), vede = !!masina && Math.abs(masina.position.x - PARCAT) < 0.4;
      stecher.visible = vede;
      cablu.forEach((o, i) => { o.visible = vede; if (!vede) return; const p = la(i / 12), q = la((i + 1) / 12), d = q.clone().sub(p); p.y = Math.max(0.05, p.y); o.position.copy(p).lerp(q, 0.5); o.position.y = Math.max(0.05, o.position.y); o.scale.set(1, d.length() + 0.02, 1); o.quaternion.setFromUnitVectors(sus, d.normalize()); });
      if (caz()?.vreme === 'ploaie' && (ud += s) > 0.05) { ud = 0; const x = -7 + Math.random() * 16, z = 2.7 + Math.random() * 6; A.bucati.arunca(S.apa, V(x + 0.3, 8, z), V(x, 0, z), { arc: 0, risipa: 0, durata: 0.45, marime: 0.7 }); }
    },
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => arataMana(L.peEcran(stecher), L.peEcran(V(4.6, 1, 7.8))),
    pas: () => B.pune(stecher, loc.find((o) => areCurent(caz(), o.fel))),
    proba: () => ({ ...B.proba(), k, bun: caz() && ['panouri', 'baterie'].find((f) => areCurent(caz(), f)) }),
  };
};
export function masinaElectrica(A) {
  locuita(A);
  A.L.lumineaza(2);
  A.priveste(...VEDE_ALEEA);
  return insira(A, [incarcarea(A, [INCARCARI[0], ...amesteca(INCARCARI.slice(1))])], () => { A.L.cerul.vreme('zi', 1.2); gsap.delayedCall(1, () => A.bravo('casa-drum', 4)); });
}
