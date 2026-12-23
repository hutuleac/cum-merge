// Suprafața unei caroserii, din secțiuni de-a lungul lui x. Fără three.js, ca să se poată testa.

// Curbă lină prin punctele [x, valoare], în ordinea crescătoare a lui x, fără să treacă dincolo de ele.
export function curba(p) {
  const n = p.length, d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
  const m = p.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1];
    const i = p.findIndex((q) => q[0] > x) - 1, h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, r = 1 - t;
    return p[i][1] * r * r * (1 + 2 * t) + p[i + 1][1] * t * t * (3 - 2 * t) + h * (m[i] * t * r * r - m[i + 1] * t * t * r);
  };
}

const LATURA = 12, SUS = 14; // puncte pe o latură, respectiv de la umăr până la mijloc

// `c`: capete [spate, față], `latime` (jumătate), `prag`, `umar`, `varf` = curbe după x; `roti` = [{ x, y, r }] scobite jos;
// `strans(y, x)` = cât se îngustează la înălțimea y; `coama(x, z)` = ce iese peste capotă; `colt` = cât de drept e colțul de sus;
// `muta(x, y, z)` = curbura botului și a spatelui. Întoarce suprafața vopsită și burta, cu tot cu locurile roților.
export function caroserie(c) {
  const [a, b] = c.capete, raza = c.raza ?? 0.07, statii = [];
  for (let i = 0; i <= 90; i++) statii.push(a + raza + ((b - a - 2 * raza) * i) / 90);
  for (const { x, r } of c.roti ?? []) for (const s of [-1, 1]) statii.push(x + s * r, x + s * (r + 0.0015), x + s * r * 0.985, x + s * r * 0.94);
  statii.sort((p, q) => p - q);
  // La capete, secțiunile se strâng rotunjit, apoi se închid spre mijlocul marginii de jos.
  const inele = statii.map((x) => ({ x, la: x, strange: 0, k: 1 }));
  for (const [capat, sens] of [[a, -1], [b, 1]]) {
    const la = capat - sens * raza, noi = [];
    for (let i = 1; i <= 6; i++) { const u = (i * Math.PI) / 12; noi.push({ x: la + sens * raza * Math.sin(u), la, strange: raza * (1 - Math.cos(u)), k: 1 }); }
    for (let i = 1; i <= 8; i++) noi.push({ x: capat, la, strange: raza, k: 1 - i / 8 });
    if (sens > 0) inele.push(...noi); else inele.unshift(...noi.reverse());
  }
  const puncte = [], burta = [], nr = 2 * (LATURA + SUS) + 1;
  for (const { x, la, strange, k } of inele) {
    const w = c.latime(la), prag = c.prag(la), umar = c.umar(la), varf = c.varf(la);
    let jos = prag;
    for (const r of c.roti ?? []) if (Math.abs(la - r.x) <= r.r + 1e-9) jos = Math.max(jos, r.y + Math.sqrt(Math.max(0, r.r ** 2 - (la - r.x) ** 2)));
    const jumatate = [];
    for (let i = 0; i < LATURA; i++) { const y = Math.max(jos, prag + ((umar - prag) * i) / LATURA); jumatate.push([w * c.strans(y, la), y]); }
    const zu = w * c.strans(umar, la), e = 2 / (c.colt ?? 2.6);
    for (let i = 0; i <= SUS; i++) {
      const t = (i * Math.PI) / 2 / SUS, y = umar + (varf - umar) * Math.sin(t) ** e, z = i === SUS ? 0 : (w * c.strans(y, la) * Math.cos(t) ** e);
      jumatate.push([Math.min(z, zu), y + (c.coama?.(la, z) ?? 0)]);
    }
    const mijloc = (prag + varf) / 2, inalt = (varf - prag) / 2;
    const pune = (z, y) => { const y1 = mijloc + (y - mijloc) * (1 - strange / inalt), p = [x, prag + strange + (y1 - prag - strange) * k, z * (1 - strange / w) * k]; return c.muta ? c.muta(...p) : p; };
    for (const [z, y] of jumatate) puncte.push(pune(z, y));
    for (let i = jumatate.length - 2; i >= 0; i--) puncte.push(pune(-jumatate[i][0], jumatate[i][1]));
    burta.push(pune(jumatate[0][0], jumatate[0][1]), pune(-jumatate[0][0], jumatate[0][1]));
  }
  const fete = plasa(inele.length, nr, true);
  return { vopsea: { puncte, fete }, burta: { puncte: burta, fete: plasa(inele.length, 2, false) } };
}

// Triunghiurile unei plase de n × m puncte.
export function plasa(n, m, invers) {
  const f = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) {
    const p = i * m + j, q = p + m;
    if (invers) f.push(p, q, p + 1, p + 1, q, q + 1); else f.push(p, p + 1, q, p + 1, q + 1, q);
  }
  return f;
}

// O bucată așezată pe suprafață (far, geam, îmbinare). Privim dinspre `dir` ('+x', '-x', '+z', '-z', '+y');
// f(u, v), cu u și v de la 0 la 1, dă locul văzut din direcția aceea: (z, y), (x, y) sau (x, z). `peste` = cât iese.
export function asaza({ puncte, fete }, dir, f, nu, nv, peste = 0.006) {
  const s = dir[0] === '-' ? -1 : 1, ax = 'xyz'.indexOf(dir[1]), [p, q] = ax === 0 ? [2, 1] : ax === 1 ? [0, 2] : [0, 1];
  const cerute = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) cerute.push(f(i / nu, j / nv));
  const min = [0, 1].map((k) => Math.min(...cerute.map((c) => c[k]))), max = [0, 1].map((k) => Math.max(...cerute.map((c) => c[k])));
  const aproape = [];
  for (let i = 0; i < fete.length; i += 3) {
    const t = [puncte[fete[i]], puncte[fete[i + 1]], puncte[fete[i + 2]]];
    if ([[p, 0], [q, 1]].some(([a, k]) => Math.max(t[0][a], t[1][a], t[2][a]) < min[k] || Math.min(t[0][a], t[1][a], t[2][a]) > max[k])) continue;
    const arie = (t[1][p] - t[0][p]) * (t[2][q] - t[0][q]) - (t[2][p] - t[0][p]) * (t[1][q] - t[0][q]);
    if (Math.abs(arie) > 1e-12) aproape.push({ t, arie });
  }
  const iesite = cerute.map(([a, b]) => {
    let bun = null;
    for (const { t: [A, B, C], arie } of aproape) {
      const v = ((a - A[p]) * (C[q] - A[q]) - (C[p] - A[p]) * (b - A[q])) / arie, w = ((B[p] - A[p]) * (b - A[q]) - (a - A[p]) * (B[q] - A[q])) / arie;
      if (v < -1e-6 || w < -1e-6 || v + w > 1 + 1e-6) continue;
      const h = A[ax] + v * (B[ax] - A[ax]) + w * (C[ax] - A[ax]);
      if (!bun || h * s > bun.h * s) bun = { h, A, B, C };
    }
    if (!bun) throw new Error(`În afara caroseriei: ${dir} ${a.toFixed(2)}, ${b.toFixed(2)}`);
    const { A, B, C } = bun, e1 = B.map((x, k) => x - A[k]), e2 = C.map((x, k) => x - A[k]);
    let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const l = Math.hypot(...n) * (Math.sign(n[ax]) === s ? 1 : -1), o = [0, 0, 0];
    n = n.map((x) => x / l);
    o[p] = a; o[q] = b; o[ax] = bun.h;
    return o.map((x, k) => x + n[k] * peste);
  });
  // Fața triunghiurilor trebuie să privească spre `dir`.
  let suma = 0;
  const f0 = plasa(nu + 1, nv + 1, false);
  for (let i = 0; i < f0.length; i += 3) { const [A, B, C] = [0, 1, 2].map((k) => iesite[f0[i + k]]); suma += (B[p] - A[p]) * (C[q] - A[q]) - (C[p] - A[p]) * (B[q] - A[q]); }
  const drept = (ax === 2 ? suma : -suma) * s > 0;
  return { puncte: iesite, fete: drept ? f0 : plasa(nu + 1, nv + 1, true) };
}

// Forme pentru `asaza`.
export const patru = (A, B, C, D) => (u, v) => [0, 1].map((k) => (A[k] * (1 - u) + B[k] * u) * (1 - v) + (D[k] * (1 - u) + C[k] * u) * v); // A–B jos, D–C sus
export const intre = (x0, x1, jos, sus) => (u, v) => { const x = x0 + (x1 - x0) * u; return [x, jos(x) + (Math.max(jos(x), sus(x)) - jos(x)) * v]; };
export const oval = (a, b, ra, rb) => (u, v) => [a + ra * v * Math.cos(u * 2 * Math.PI), b + rb * v * Math.sin(u * 2 * Math.PI)];
export const cerc = (a, b, ra, rb, gros) => (u, v) => { const k = 1 - v * gros; return [a + ra * k * Math.cos(u * 2 * Math.PI), b + rb * k * Math.sin(u * 2 * Math.PI)]; };
// Linie subțire prin puncte.
export const linie = (p, gros) => (u, v) => {
  const n = p.length - 1, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i, A = p[i], B = p[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = (v - 0.5) * gros;
  return [A[0] + (B[0] - A[0]) * t - ((B[1] - A[1]) / l) * d, A[1] + (B[1] - A[1]) * t + ((B[0] - A[0]) / l) * d];
};
