// Etapa 11 a blocului: treptele care lipsesc, încotro urcă scara la fiecare etaj, apoi balustradele. Fața e deschisă cât se lucrează.
import { S, T, grup, cutie, prinde } from './santier.js';
import { treapta, xTreapta, rampa, scara, locRampa, balustrada, balustradele, locBalustrada, inclinare, locuit, fata } from './bloc-scari.js';
import { ursul } from './casa-urs.js';
import { banc } from './bloc-banc.js';
import { SCARA, TREAPTA, LIPSA, BLOC, ETAJE, nivel, spre, mersPeScara } from '../bloc.js';
import { amesteca } from '../logica.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MIC = 0.62;
// Balustradele puse de copil: una urcă spre dreapta, una spre stânga, una e dreaptă; la două etaje distanță, pentru deget.
const DE_PUS = [[0, 1], [3, -1], [ETAJE, 0]];

export function scarile(A) {
  const { scena, facut } = A, B = banc(A, { tavan: 9, sus: 0.6, perete: 0.3, aproape: 200, rezerva: 130 }), urs = ursul({ mic: true }), baza = locRampa(0), acasa = mersPeScara(0)[0];
  locuit(A);
  A.priveste([0.4, 6.6, 28], [0, 5, 0]);
  urs.scale.setScalar(MIC);
  urs.position.set(...acasa);
  urs.visible = false;
  const lipsesc = LIPSA.map((l) => l.treapta), trepte = grup(Array.from({ length: SCARA.trepte }, (_, i) => i + 1).filter((k) => !lipsesc.includes(k)).map((k) => treapta(k, xTreapta(k))));
  trepte.position.copy(baza);
  scena.add(urs, trepte);
  let bun = () => null, k = 0, n = 1;
  const alege = (stare, id, fel) => { bun = () => B.libere().find((p) => p.fel === fel); A.cere(stare, id); };
  const stramb = (p, loc, stare, id) => { B.muta.inapoi(p); gsap.to(p.scale, { x: p.mic, y: p.mic, z: p.mic, duration: 0.4 }); gsap.delayedCall(0.7, () => { loc.visible = true; A.cere(stare, id, false); }); };

  // ---- treptele ----
  function treptele() {
    const { treapta: cat, pe } = LIPSA[k], x = baza.x + xTreapta(cat), loc = B.loc(TREAPTA.l + 0.02, 1.36, SCARA.lat, x, baza.y + 0.68, baza.z);
    const piese = amesteca(pe).map((h, i) => Object.assign(B.vino(grup(treapta(h), prinde(0.8, 1.7, 0.8, [0, 0.75, 0])), -0.9 + i * 1.15, 0.03, 3.4, i, 1.15), { fel: h, mic: 1.15 }));
    B.seteaza(piese, [loc], (p) => {
      A.sta();
      loc.visible = false;
      B.du(p, V(x, baza.y, baza.z), () => {
        sunet.lemn();
        if (p.fel === cat) {
          p.pus = true;
          piese.forEach((o) => { if (o !== p) A.sterge(o); });
          A.sterge(loc);
          trepte.attach(p);
          A.bine(V(x, baza.y + 1, baza.z + 0.6));
          gsap.delayedCall(1, ++k < LIPSA.length ? treptele : urcaPrima);
          return;
        }
        // Ursul încearcă: se lovește de treapta prea înaltă sau cade pe cea prea joasă.
        const s = [acasa, [SCARA.x0 + 0.04, baza.y + TREAPTA.h, baza.z], [x - TREAPTA.l * 1.4, baza.y + (cat - 1) * TREAPTA.h, baza.z]], t = urs.mergi(s, 1.6);
        gsap.delayedCall(t, () => {
          sunet.boing();
          if (p.fel > cat) gsap.to(urs.rotation, { x: -0.35, duration: 0.12, repeat: 1, yoyo: true });
          else gsap.to(urs.position, { x: x, y: baza.y + p.fel * TREAPTA.h, duration: 0.22, ease: 'power2.in' });
          urs.brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * 2.5, duration: 0.15, repeat: 1, repeatDelay: 0.5, yoyo: true }));
          gsap.delayedCall(0.4, sunet.hihi);
        });
        gsap.delayedCall(t + 1.1, () => { urs.mergi([s[1], acasa], 2.4); stramb(p, loc, 'treapta', 'bloc-altatreapta'); });
      }, 0.5);
    });
    alege('treapta', 'bloc-treapta', cat);
  }
  function urcaPrima() {
    A.sterge(trepte);
    scena.add(scara(0));
    A.priveste([-2.6, 4.4, 17], [-1.1, 3.1, 0], 1.6);
    gsap.delayedCall(urs.mergi(mersPeScara(0), 1.3), incotro);
  }

  // ---- încotro urcă ---- Ursul stă unde s-a oprit scara dinainte: de acolo trebuie să înceapă cea nouă.
  function incotro() {
    const la = locRampa(n), loc = B.loc(1.75, 1.1, 0.6, la.x, la.y + 0.62, la.z);
    urs.mergi([mersPeScara(n)[0]], 1);
    const piese = amesteca([1, -1]).map((s, i) => Object.assign(B.vino(grup(rampa(s), prinde(2, 1.6, 0.9, [0, 0.75, 0])), -2.7 + i * 2.9, 0.03, 4, i, 0.9), { fel: s, mic: 0.9 }));
    B.seteaza(piese, [loc], (p) => {
      A.sta();
      loc.visible = false;
      B.du(p, la, () => {
        sunet.lemn();
        if (p.fel === spre(n)) {
          p.pus = true;
          piese.forEach((o) => { if (o !== p) A.sterge(o); });
          A.sterge(loc);
          A.bine(V(la.x, la.y + 1, la.z + 0.6));
          const t = urs.mergi(mersPeScara(n), 1.3);
          gsap.delayedCall(Math.max(1, t), ++n < 3 ? incotro : restul);
          return;
        }
        // Scara începe în partea cealaltă: ursul sare pe loc, la capătul ei înalt, și nu ajunge.
        urs.sare(2);
        gsap.delayedCall(0.4, sunet.boing);
        gsap.delayedCall(0.9, sunet.hihi);
        gsap.delayedCall(1.6, () => stramb(p, loc, 'scara', 'bloc-altascara'));
      }, 0.4);
    });
    alege('scara', 'bloc-scara', spre(n));
  }
  function restul() {
    urs.mergi([mersPeScara(3)[0]], 1);
    A.priveste([0.4, 6.6, 28], [-0.4, 5, 0], 1.6);
    for (let i = 3; i < ETAJE; i++) gsap.delayedCall(0.9 + (i - 3) * 0.5, () => { const o = scara(i); scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'back.out(1.6)' }); sunet.lemn(); });
    gsap.delayedCall(2.4, marginile);
  }

  // ---- balustradele ----
  function marginile() {
    const locuri = DE_PUS.map(([e, s]) => { const o = B.loc(s ? 2.3 : 1.9, 0.62, 0.1, 0, 0, 0, { fel: s }); o.position.copy(locBalustrada(e, s)); o.rotation.z = inclinare(s); return o; });
    const piese = amesteca(DE_PUS).map(([, s], i) => Object.assign(B.vino(grup(balustrada(s), prinde(2.1, 1.9, 0.5, [0, 0, 0])), -3.6 + i * 2.9, s ? 1.03 : 0.3, 4.4, i, 1), { fel: s, mic: 1 }));
    B.seteaza(piese, locuri, (p, t) => {
      const loc = t ?? B.goale()[0];
      A.sta();
      loc.visible = false;
      B.du(p, loc.position, () => {
        if (p.fel === loc.fel) {
          sunet.prinde();
          p.pus = loc.plin = true;
          A.bine(loc.position);
          if (B.libere().length) gsap.delayedCall(0.8, () => alege('margini', 'bloc-balustrada', B.libere()[0].fel)); else gsap.delayedCall(0.9, final);
          return;
        }
        sunet.boing();
        gsap.to(p.rotation, { z: 0.12, duration: 0.12, repeat: 5, yoyo: true, onComplete() { p.rotation.z = 0; } });
        gsap.delayedCall(0.5, sunet.hihi);
        gsap.delayedCall(1.2, () => stramb(p, loc, 'margini', 'bloc-stramb'));
      }, 0.5);
    });
    alege('margini', 'bloc-balustrada', piese[0].fel);
  }
  function final() {
    A.sta();
    B.seteaza([], [], () => {});
    const r = balustradele((e, s) => DE_PUS.some(([a, b]) => a === e && b === s));
    scena.add(r);
    gsap.from(r.position, { y: 0.4, duration: 0.5, ease: 'bounce.out' });
    sunet.prinde();
    // Urcă până sus, iar lumina se aprinde la fiecare etaj pe unde trece.
    let t = 0.6;
    const lumina = (e) => { const u = { k: 0 }; sunet.lumina(); gsap.to(u, { k: 1, duration: 0.3, onUpdate: () => facut.lampi[e].aprinde(u.k) }); };
    [0, 1, 2, 3].forEach((e) => gsap.delayedCall(0.3 + e * 0.2, () => lumina(e)));
    for (let e = 3; e < ETAJE; e++) { gsap.delayedCall(t, () => gsap.delayedCall(urs.mergi(mersPeScara(e), 1.5), () => lumina(e + 1))); t += (BLOC.h * 1.75) / 1.5 + 0.8; }
    gsap.delayedCall(t, () => { urs.mergi([[0.1, nivel(ETAJE), 1.3]], 1.4); gsap.delayedCall(0.6, () => { gsap.to(urs.rotation, { y: 0, duration: 0.2 }); urs.saluta(); }); A.bine(V(-0.5, nivel(ETAJE) + 0.9, 2)); });
    gsap.delayedCall(t + 2.6, () => { facut.lampi.forEach((l) => l.aprinde(0)); const d = fata(A, false); gsap.delayedCall(d, () => { urs.visible = false; A.bravo('bloc-sus', 2.6); }); });
  }

  gsap.delayedCall(0.6, () => {
    const d = fata(A, true);
    gsap.delayedCall(0.2, () => { urs.visible = true; });
    gsap.delayedCall(d - 0.2, () => A.priveste([-2.4, 2.3, 11], [-0.9, 1.15, 0], 1.6));
    gsap.delayedCall(d + 1.4, () => { urs.saluta(); treptele(); });
  });
  return {
    cadru: (s, timp) => B.cadru(s, timp),
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => B.arata(),
    pas() { const p = bun() ?? B.libere()[0]; if (p) B.pune(p, B.goale().find((l) => l.fel === p.fel) ?? null); },
    proba: () => ({ ...B.proba(), bun: bun()?.fel, k, n }),
  };
}
