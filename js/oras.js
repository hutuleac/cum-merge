// „Orașul meu”: traficul, clădirile și focul. Două străzi orizontale și două verticale, patru intersecții cu semafor. Fără DOM, testat.
// Direcții: 0 dreapta, 1 jos, 2 stânga, 3 sus. Se merge pe dreapta. O bucată de stradă e { d, r, k }: încotro, a câta stradă, a câta parte din ea.
export const X = [350, 783], Y = [230, 520], LAT = 1133, INALT = 744;
export const DRUM = 50, BANDA = 25, LINIE = 68; // jumătatea străzii, mijlocul benzii, unde se oprește față de mijlocul intersecției
const AFARA = 170, SPATIU = 14, ACCEL = 150, GALBEN = 0.8;
export const FELURI = { auto: { l: 73, lat: 33, v: 105 }, autobuz: { l: 108, lat: 35, v: 90 }, politie: { l: 73, lat: 33, v: 115 }, pompieri: { l: 108, lat: 36, v: 110 } };
export const CEL_MULT = 9, LOCURI_BUS = 5, ASTEAPTA_MULT = 5;
export const CLADIRI = ['casa', 'bloc', 'magazin', 'parc'];
const PAS = [[1, 0], [0, 1], [-1, 0], [0, -1]], opus = (d) => (d + 2) % 4, oriz = (d) => d % 2 === 0, inainte = (d) => d < 2;
export const axa = (d) => (oriz(d) ? 'h' : 'v');

// ---- străzile ----
const cheia = (s) => `${s.d}${s.r}${s.k}`;
export const BUCATI = [0, 1, 2, 3].flatMap((d) => [0, 1].flatMap((r) => [0, 1, 2].map((k) => {
  const N = oriz(d) ? X : Y, capete = [[-AFARA, N[0] - LINIE], [N[0] + LINIE, N[1] - LINIE], [N[1] + LINIE, (oriz(d) ? LAT : INALT) + AFARA]][k];
  const [de, la] = inainte(d) ? capete : [...capete].reverse(), i = inainte(d) ? k : k - 1, are = i >= 0 && i < 2, lateral = (oriz(d) ? Y[r] : X[r]) + (d === 0 || d === 3 ? BANDA : -BANDA);
  const punct = (s) => { const u = de + Math.sign(la - de) * s; return oriz(d) ? { x: u, y: lateral } : { x: lateral, y: u }; };
  return { d, r, k, de, cheie: `${d}${r}${k}`, L: Math.abs(la - de), punct, nod: are ? (oriz(d) ? { c: i, r } : { c: r, r: i }) : null };
})));
const DUPA = Object.fromEntries(BUCATI.map((b) => [b.cheie, b]));
const INTRARI = BUCATI.filter((b) => b.k === (inainte(b.d) ? 0 : 2));
const dupaNod = ({ c, r }, e) => { const i = oriz(e) ? c : r; return DUPA[cheia({ d: e, r: oriz(e) ? r : c, k: inainte(e) ? i + 1 : i })]; };
const iesirile = (b) => (b.nod ? [0, 1, 2, 3].filter((e) => e !== opus(b.d)).map((e) => dupaNod(b.nod, e)) : INTRARI);

// Câte bucăți mai sunt de la fiecare până la `tinta`; cine iese din oraș se întoarce pe altă stradă.
const drumuri = {};
export function pana(tinta) {
  if (drumuri[tinta]) return drumuri[tinta];
  const cat = { [tinta]: 0 };
  for (let schimbat = true; schimbat;) {
    schimbat = false;
    for (const b of BUCATI) if (b.cheie !== tinta) {
      const n = Math.min(...iesirile(b).map((q) => cat[q.cheie] ?? Infinity)) + (b.nod ? 1 : 3);
      if (n < (cat[b.cheie] ?? Infinity)) { cat[b.cheie] = n; schimbat = true; }
    }
  }
  return (drumuri[tinta] = cat);
}

// Trecerea prin intersecție: dreaptă sau un arc.
function trecerea(a, b) {
  const p = a.punct(a.L), q = b.punct(0), m = oriz(a.d) ? { x: q.x, y: p.y } : { x: p.x, y: q.y }, drept = a.d === b.d;
  const la = (t) => (drept ? { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t } : { x: (1 - t) ** 2 * p.x + 2 * t * (1 - t) * m.x + t * t * q.x, y: (1 - t) ** 2 * p.y + 2 * t * (1 - t) * m.y + t * t * q.y });
  let L = 0;
  for (let i = 0; i < 12; i++) { const u = la(i / 12), v = la((i + 1) / 12); L += Math.hypot(v.x - u.x, v.y - u.y); }
  return { cheie: `x${a.cheie}${b.cheie}`, L, punct: (s) => la(s / L), prin: a.nod, din: a.d, spre: b.d };
}

// ---- locurile pentru clădiri și stațiile ----
export const LOCURI = [92, 375, 652].flatMap((y, rand) => [221, 480, 652, 912].map((x) => ({ x, y, rand })));
const partea = (x) => (x < X[0] ? 0 : x < X[1] ? 1 : 2);
const oprirea = (d, r, x, fel) => { const b = DUPA[cheia({ d, r, k: partea(x) })]; return { cheie: b.cheie, s: Math.abs(x + (d ? -1 : 1) * (FELURI[fel].l / 2) - b.de) }; };
// Pompierii opresc pe banda de lângă clădire.
export const laFoc = (i) => { const { x, rand } = LOCURI[i]; return oprirea(rand ? 0 : 2, rand === 2 ? 1 : 0, x, 'pompieri'); };
export const STATII = [{ x: 566, y: 296, ...oprirea(0, 0, 566, 'autobuz') }, { x: 566, y: 454, ...oprirea(2, 1, 566, 'autobuz') }];

// ---- starea ----
export const nodul = (c, r) => r * 2 + c;
export function incepe(rnd = Math.random) {
  return { rnd, timp: 0, nr: 0, vehicule: [], semafoare: [0, 1, 2, 3].map((i) => ({ verde: i % 3 ? 'v' : 'h', galben: 0, spre: null })), cladiri: Array(12).fill(null), statii: [0, 0] };
}
const lung = (v) => FELURI[v.fel].l, coada = (v) => v.s - lung(v);
// Pe ce bucăți e un vehicul: [bucata, unde îi e coada, unde îi e botul], în măsura bucății.
function peBucati(v) {
  let de = 0;
  return v.piese.map((p) => { const r = [p, coada(v) - de, v.s - de]; de += p.L; return r; });
}
const ultima = (v) => v.piese.at(-1), eLa = (v, cheie) => v.piese.some((p) => p.cheie === cheie);

function incape(st, b, a, z, afara) {
  return st.vehicule.every((q) => q === afara || !q.piese.length || peBucati(q).every(([p, c, f]) => p.cheie !== b.cheie || f < a - SPATIU || c - inSpate(q) > z + SPATIU));
}
function intra(st, v) {
  const cat = v.tinta && pana(v.tinta.cheie), libere = INTRARI.filter((b) => incape(st, b, -20, lung(v), v));
  if (!libere.length) return false;
  const buna = cat ? Math.min(...libere.map((b) => cat[b.cheie])) : 0, alese = cat ? libere.filter((b) => cat[b.cheie] === buna) : libere;
  Object.assign(v, { piese: [alese[Math.floor(st.rnd() * alese.length)]], s: lung(v), v: FELURI[v.fel].v * 0.7, sta: 0 });
  return true;
}
// Un vehicul nou. Cu un loc ales, apare pe strada cea mai apropiată, dacă încape; altfel vine de la marginea orașului.
export function adauga(st, fel, loc = null) {
  const v = { id: st.nr++, fel, piese: [], s: 0, v: 0, afara: 0, sta: 0, sirena: false, tinta: null, stinge: 0, oameni: 0, statie: 0, asteptat: 0 };
  st.vehicule.push(v);
  if (fel === 'autobuz') v.tinta = STATII[0];
  if (loc) asazaPe(st, v, loc);
  return v;
}
// Nu chiar la linie: acolo poate fi încă coada celui care tocmai a intrat în intersecție.
export function asazaPe(st, v, { x, y }) {
  const l = lung(v), bune = BUCATI.map((b) => {
    const t = Math.abs((oriz(b.d) ? x : y) - b.de) * (((oriz(b.d) ? x : y) - b.de) * (inainte(b.d) ? 1 : -1) > 0 ? 1 : 0), s = Math.max(l + 1, Math.min(b.L - 30, t + l / 2)), p = b.punct(s - l / 2);
    return { b, s, cat: Math.hypot(p.x - x, p.y - y) };
  }).filter((q) => q.cat < 90 && incape(st, q.b, q.s - l, q.s, v)).sort((a, b) => a.cat - b.cat);
  Object.assign(v, { piese: [], v: 0, afara: 0, sta: 0, asteptat: 0 });
  if (bune.length) Object.assign(v, { piese: [bune[0].b], s: bune[0].s });
  return bune.length > 0;
}
export const scoate = (st, v) => { st.vehicule = st.vehicule.filter((q) => q !== v); };

// ---- semafoarele ---- Una dintre străzi are mereu verde; schimbarea trece prin galben.
export function comuta(st, i) {
  const m = st.semafoare[i];
  if (m.spre) return false;
  m.spre = m.verde === 'h' ? 'v' : 'h';
  m.galben = GALBEN;
  return true;
}
export const culoarea = (m, ax) => (m.verde === ax ? (m.spre ? 'galben' : 'verde') : 'rosu');
// Cine stă la roșu, pe intersecții: de câte secunde așteaptă cel mai răbdător.
export const lungaCoada = (st) => st.semafoare.map((m, i) => Math.max(0, ...st.vehicule.filter((v) => v.piese.length && ultima(v).nod && nodul(ultima(v).nod.c, ultima(v).nod.r) === i && axa(ultima(v).d) !== m.verde).map((v) => v.asteptat)));

const cuSirena = (v) => v.sirena && !v.stinge;
// Cei din fața unei sirene pleacă și ei, ca să-i facă loc.
const impins = (st, v) => cuSirena(v) || st.vehicule.some((q) => q !== v && cuSirena(q) && q.piese.length && eLa(q, ultima(v).cheie) && q.s < Infinity && peBucati(q).some(([p, , f]) => p.cheie === ultima(v).cheie && f > 0 && f < peBucati(v).at(-1)[2]));
const seImpaca = (a, b) => (a.din === b.din ? a.spre === b.spre : a.din === opus(b.din) && a.spre !== (a.din + 3) % 4 && b.spre !== (b.din + 3) % 4);

function alegeDrumul(st, v, b, pana_) {
  const { c, r } = b.nod, m = st.semafoare[nodul(c, r)], graba = impins(st, v);
  if (!graba && (m.verde !== axa(b.d) || (m.spre && pana_ > 36))) return null;
  // Sirenei care vine din lateral i se face loc.
  if (!graba && st.vehicule.some((q) => cuSirena(q) && q.piese.length && ultima(q).nod?.c === c && ultima(q).nod.r === r && axa(ultima(q).d) !== axa(b.d) && ultima(q).L - peBucati(q).at(-1)[2] < 170)) return null;
  const prin = st.vehicule.flatMap((q) => q.piese.filter((p) => p.prin?.c === c && p.prin.r === r));
  const merge = (e) => {
    const t = { din: b.d, spre: e.d };
    if (!prin.every((p) => seImpaca(p, t))) return false;
    return !e.nod || e.L - st.vehicule.reduce((a, q) => a + (eLa(q, e.cheie) ? lung(q) + SPATIU : 0), 0) >= lung(v) + SPATIU;
  };
  const toate = iesirile(b), bune = toate.filter(merge);
  if (!bune.length) return null;
  if (v.tinta && v.asteptat < 7) {
    const cat = pana(v.tinta.cheie), min = Math.min(...toate.map((e) => cat[e.cheie]));
    return bune.find((e) => cat[e.cheie] === min) ?? null;
  }
  // Mai degrabă rămâne în oraș.
  const sanse = bune.map((e) => (e.nod ? 3 : 1)), tot = sanse.reduce((a, q) => a + q, 0);
  let u = st.rnd() * tot;
  return bune.find((_, i) => (u -= sanse[i]) < 0) ?? bune[0];
}

// ---- focul ----
export function daFoc(st, i, camion = null) {
  const c = st.cladiri[i];
  if (!c || c.foc) return false;
  c.foc = 1;
  if (camion) pleacaLa(camion, i);
  trimite(st);
  return true;
}
const pleacaLa = (v, i) => Object.assign(v, { foc: i, tinta: laFoc(i), sirena: true });
// Pompierii liberi primesc focul la care nu merge nimeni; dacă orașul n-are niciun camion, vine unul.
export function trimite(st) {
  st.cladiri.forEach((c, i) => {
    if (!c?.foc || st.vehicule.some((v) => v.foc === i)) return;
    let v = st.vehicule.find((q) => q.fel === 'pompieri' && q.foc === undefined);
    if (!v && !st.vehicule.some((q) => q.fel === 'pompieri')) v = adauga(st, 'pompieri');
    if (v) pleacaLa(v, i);
  });
}
function gataFocul(v) { Object.assign(v, { tinta: null, sirena: false, stinge: 0 }); delete v.foc; }

// ---- un pas ---- Întoarce ce s-a întâmplat: { fel, ... }.
export function avanseaza(st, dt) {
  const s = [];
  st.timp += dt;
  for (const m of st.semafoare) if (m.spre && (m.galben -= dt) <= 0) { m.verde = m.spre; m.spre = null; }
  for (const v of st.vehicule) {
    if (v.foc !== undefined && !st.cladiri[v.foc]?.foc) { gataFocul(v); trimite(st); }
    if (!v.piese.length) { if ((v.afara -= dt) <= 0) intra(st, v); continue; }
    // Stă în stație sau stinge.
    if (v.sta > 0) {
      v.sta -= dt;
      v.v = 0;
      if (v.stinge) { const c = st.cladiri[v.foc]; c.foc = Math.max(0.01, c.foc - dt / 4); if (v.sta <= 0) { c.foc = 0; s.push({ fel: 'stins', i: v.foc, v }); } } else if (v.sta <= 0) {
        // Întâi coboară cine a ajuns, apoi urcă, câte unul.
        const p = st.statii;
        if (v.coboara > 0) { v.coboara--; v.oameni--; v.sta = 0.55; s.push({ fel: 'coboara', v, i: v.statie }); } else if (p[v.statie] && v.oameni < LOCURI_BUS) { p[v.statie]--; v.oameni++; v.sta = 0.55; s.push({ fel: 'urca', v, i: v.statie }); } else { v.statie = 1 - v.statie; v.tinta = STATII[v.statie]; s.push({ fel: 'pleaca', v }); }
      }
      continue;
    }
    let bot = peBucati(v), [b, , f] = bot.at(-1), loc = Infinity;
    // Cine e în față, pe aceleași bucăți.
    for (const [p, , f0] of bot) if (f0 >= 0 || p === b) for (const q of st.vehicule) if (q !== v && q.piese.length) for (const [p2, c2, f2] of peBucati(q)) if (p2.cheie === p.cheie && f2 > f0 && f2 >= 0 && c2 < p.L) loc = Math.min(loc, c2 - inSpate(q) - SPATIU - f0);
    const oprire = v.tinta && v.tinta.cheie === b.cheie && f <= v.tinta.s + 1 ? v.tinta.s - f : null;
    if (oprire !== null) loc = Math.min(loc, oprire);
    if (b.nod && oprire === null) {
      const rest = b.L - f;
      if (rest < 60) {
        const e = loc > rest ? alegeDrumul(st, v, b, rest) : null;
        if (e) v.piese.push(trecerea(b, e), e); else loc = Math.min(loc, rest);
      }
    }
    const max = FELURI[v.fel].v * (cuSirena(v) ? 1.5 : 1), vrea = Math.min(max, Math.sqrt(2 * ACCEL * Math.max(0, loc)));
    v.v = vrea < v.v ? vrea : Math.min(vrea, v.v + ACCEL * dt);
    v.s += Math.min(v.v * dt, Math.max(0, loc));
    v.asteptat = v.v < 6 ? v.asteptat + dt : 0;
    if (oprire !== null && oprire < 2) {
      if (v.foc !== undefined) { v.stinge = 1; v.sta = 4; s.push({ fel: 'stinge', v, i: v.foc }); } else if (v.fel === 'autobuz') { v.sta = 0.7; v.coboara = Math.min(v.oameni, Math.ceil(v.oameni / 2)); s.push({ fel: 'opreste', v, i: v.statie }); }
    }
    while (v.piese.length > 1 && coada(v) > v.piese[0].L) v.s -= v.piese.shift().L;
    // A ieșit din oraș cu totul: se întoarce peste o clipă, pe altă stradă.
    if (!b.nod && v.piese.length === 1 && v.piese[0].cheie === b.cheie && v.s >= b.L) Object.assign(v, { piese: [], afara: 0.8 + st.rnd() * 1.5 });
  }
  return s;
}

const peDrum = (v, s) => { let i = 0; while (i < v.piese.length - 1 && s > v.piese[i].L) s -= v.piese[i++].L; return v.piese[i].punct(s); };
// Unde se desenează: osiile stau pe drum. Cea din față e aproape de bot, altfel botul ar intra în viraj pe banda vecină.
const osii = (v) => [0.06, 0.94].map((k) => peDrum(v, v.s - lung(v) * k));
// La viraj, osiile sunt mai aproape între ele decât pe drum drept, deci coada desenată rămâne puțin în spate.
function inSpate(v) { const [a, b] = osii(v); return lung(v) * 0.88 - Math.hypot(a.x - b.x, a.y - b.y); }
export function asezare(v) {
  const l = lung(v), [a, b] = osii(v), u = Math.atan2(a.y - b.y, a.x - b.x);
  return { x: a.x - Math.cos(u) * l * 0.44, y: a.y - Math.sin(u) * l * 0.44, rot: (u * 180) / Math.PI };
}

export const deSalvat = (st, noapte) => ({ noapte, cladiri: st.cladiri.map((c) => c && { fel: c.fel, aprins: c.aprins }), vehicule: st.vehicule.map((v) => v.fel) });
// Fără nimic salvat, orașul pornește cu o mașină și un autobuz: se mișcă ceva de la început.
export function citit(d) {
  const lista = (l) => (Array.isArray(l) ? l : []), c = lista(d?.cladiri);
  return { noapte: !!d?.noapte, cladiri: Array.from({ length: 12 }, (_, i) => (CLADIRI.includes(c[i]?.fel) ? { fel: c[i].fel, aprins: !!c[i].aprins, foc: 0 } : null)), vehicule: d ? lista(d.vehicule).filter((f) => Object.hasOwn(FELURI, f)).slice(0, CEL_MULT) : ['auto', 'autobuz'] };
}
