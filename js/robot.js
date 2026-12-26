// „Robotul șofer”: comenzi puse la rând, apoi robotul le face întocmai. Fără DOM.
// Pe hartă: > v < ^ robotul, încotro privește; F casa; o balta; T copac; * ceva de luat; V o vacă.
const PASI = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const COMENZI = ['stanga', 'inainte', 'dreapta', 'ia', 'claxon', 'iar'];
const TREI = ['stanga', 'inainte', 'dreapta'];

// `locuri`: câte comenzi încap; `comenzi`: ce e în tavă; `umbra`: se vede dinainte unde ar ajunge. `iar` o ia de la capăt, până ajunge.
export const RUNDE = [
  { harta: ['>..F'], comenzi: ['inainte'], locuri: 3, umbra: true },
  { harta: ['>....F'], comenzi: ['inainte'], locuri: 5, umbra: true },
  { harta: ['>..', '.T.', '..F'], comenzi: ['inainte', 'dreapta'], locuri: 6, umbra: true },
  { harta: ['..F', 'oT.', '>..'], comenzi: ['stanga', 'inainte'], locuri: 6, umbra: true },
  { harta: ['>.o.', 'T..F'], comenzi: TREI, locuri: 7, umbra: true },
  { harta: ['v.T.', '.To.', '...F'], comenzi: TREI, locuri: 7, umbra: true },
  { harta: ['>*.F'], comenzi: ['inainte', 'ia'], locuri: 5 },
  { harta: ['o.*F', '>.To'], comenzi: [...TREI, 'ia'], locuri: 8 },
  { harta: ['F..', 'To.', '..<'], comenzi: TREI, locuri: 7 },
  { harta: ['>.V.F'], comenzi: ['inainte', 'claxon'], locuri: 6 },
  { harta: ['>*VF'], comenzi: ['inainte', 'ia', 'claxon'], locuri: 6 },
  { harta: ['T.F', '.V.', '>.o'], comenzi: [...TREI, 'claxon'], locuri: 8 },
  { harta: ['*V.F', '>.oT'], comenzi: [...TREI, 'ia', 'claxon'], locuri: 8 },
  { harta: ['>......F'], comenzi: ['inainte', 'iar'], locuri: 2 },
  { harta: ['>.oo.', 'T..o.', 'oT..o', '.oo.F'], comenzi: [...TREI, 'iar'], locuri: 5 },
  { harta: ['>*****F'], comenzi: ['inainte', 'ia', 'iar'], locuri: 3 },
  { harta: ['>..o', 'TT.T', 'F..T'], comenzi: [...TREI, 'iar'], locuri: 4 },
  { harta: ['>V.V.V.F'], comenzi: ['inainte', 'claxon', 'iar'], locuri: 4 },
  { harta: ['ooT.F', 'oT..T', '...To', '^.Too'], comenzi: [...TREI, 'iar'], locuri: 5 },
  { harta: ['>.*oo.', 'oT..*T', 'T.oT.F'], comenzi: [...TREI, 'ia', 'iar'], locuri: 7 },
];

export function citeste(runda) {
  const h = { col: runda.harta[0].length, lin: runda.harta.length, balta: [], copaci: [], lucruri: [], vaci: [], ...runda };
  runda.harta.forEach((rand, l) => [...rand].forEach((s, c) => {
    if ('>v<^'.includes(s)) h.start = { c, l, dir: '>v<^'.indexOf(s) };
    else if (s === 'F') h.final = { c, l };
    else if (s !== '.') h[{ o: 'balta', T: 'copaci', '*': 'lucruri', V: 'vaci' }[s]].push([c, l]);
  }));
  return h;
}
const indice = (lista, c, l) => lista.findIndex(([a, b]) => a === c && b === l);
export const laInceput = (h) => ({ ...h.start, luate: [], plecate: [] });
const cheia = (s) => `${s.c},${s.l},${s.dir}|${[...s.luate].sort()}|${[...s.plecate].sort()}`;
const acasa = (h, s) => s.c === h.final.c && s.l === h.final.l;
export const ajuns = (h, s) => acasa(h, s) && s.luate.length === h.lucruri.length;

// O comandă, din starea `s`: starea de după, ce s-a întâmplat și `care` vacă sau lucru ('balta', 'copac', 'margine', 'vaca' opresc robotul; restul nu).
export function executa(h, s, comanda) {
  if (comanda === 'stanga' || comanda === 'dreapta') return { s: { ...s, dir: (s.dir + (comanda === 'dreapta' ? 1 : 3)) % 4 } };
  const c = s.c + PASI[s.dir][0], l = s.l + PASI[s.dir][1];
  if (comanda === 'ia') { const i = indice(h.lucruri, s.c, s.l); return i < 0 || s.luate.includes(i) ? { s, efect: 'nimic' } : { s: { ...s, luate: [...s.luate, i] }, efect: 'luat', care: i }; }
  const vaca = indice(h.vaci, c, l), peDrum = vaca >= 0 && !s.plecate.includes(vaca);
  if (comanda === 'claxon') return peDrum ? { s: { ...s, plecate: [...s.plecate, vaca] }, efect: 'plecata', care: vaca } : { s, efect: 'claxon' };
  if (c < 0 || l < 0 || c >= h.col || l >= h.lin) return { s, efect: 'margine' };
  if (indice(h.copaci, c, l) >= 0) return { s, efect: 'copac', c, l };
  if (peDrum) return { s, efect: 'vaca', care: vaca };
  if (indice(h.balta, c, l) >= 0) return { s: { ...s, c, l }, efect: 'balta' };
  return { s: { ...s, c, l } };
}
export const OPRESC = ['balta', 'copac', 'margine', 'vaca'];

// Tot programul: pașii făcuți, fiecare cu comanda lui, și cum s-a terminat: 'gata', un accident, 'uitat' (acasă, dar fără tot ce era de luat) sau 'departe'.
export function ruleaza(h, program) {
  const pasi = [], vazute = new Set();
  let s = laInceput(h);
  for (let i = 0; i < program.length; i++) {
    if (program[i] === 'iar') {
      // De la capăt; dacă ar face la nesfârșit același lucru, se oprește.
      pasi.push({ i, comanda: 'iar', s });
      if (vazute.has(cheia(s)) || !i) break;
      vazute.add(cheia(s));
      i = -1;
      continue;
    }
    const r = executa(h, s, program[i]);
    s = r.s;
    pasi.push({ ...r, i, comanda: program[i] });
    if (OPRESC.includes(r.efect)) return { pasi, s, final: r.efect };
    if (ajuns(h, s)) return { pasi, s, final: 'gata' };
  }
  return { pasi, s, final: acasa(h, s) ? 'uitat' : 'departe' };
}

// Cel mai scurt program care începe cu `inceput`, încape în locuri și ajunge; null, dacă nu există. Fără `cuIar`, doar comenzi simple.
export function rezolva(h, inceput = [], cuIar = h.comenzi.includes('iar')) {
  if (ruleaza(h, inceput).final === 'gata') return [...inceput];
  if (inceput.includes('iar')) return null;
  const simple = h.comenzi.filter((c) => c !== 'iar'), vazute = new Set();
  let coada = [];
  { const r = ruleaza(h, inceput); if (OPRESC.includes(r.final)) return null; coada = [{ s: r.s, p: [...inceput] }]; }
  for (let n = inceput.length; n < h.locuri && coada.length; n++) {
    if (cuIar) { const bun = coada.find((q) => q.p.length && ruleaza(h, [...q.p, 'iar']).final === 'gata'); if (bun) return [...bun.p, 'iar']; }
    const apoi = [];
    for (const { s, p } of coada) for (const c of simple) {
      const r = executa(h, s, c), q = { s: r.s, p: [...p, c] };
      if (OPRESC.includes(r.efect)) continue;
      if (ajuns(h, r.s)) return q.p;
      // Cu `iar` contează și drumul până aici, nu doar locul.
      if (!cuIar) { if (vazute.has(cheia(r.s))) continue; vazute.add(cheia(r.s)); }
      apoi.push(q);
    }
    coada = apoi;
  }
  return null;
}
// Ce face „?”: comanda următoare, `null` = scoate ultima comandă, 'porneste' = programul e gata.
export function sfat(h, program) {
  const r = rezolva(h, program);
  return !r ? null : r.length === program.length ? 'porneste' : r[program.length];
}

// Programul cu o comandă pusă la locul `la`. `iar` stă mereu ultima și e una singură.
export function adauga(h, program, comanda, la = program.length) {
  if (program.length >= h.locuri || (comanda === 'iar' && program.includes('iar'))) return null;
  const sfarsit = program.includes('iar') ? program.length - 1 : program.length, i = comanda === 'iar' ? program.length : Math.max(0, Math.min(la, sfarsit));
  return [...program.slice(0, i), comanda, ...program.slice(i)];
}
