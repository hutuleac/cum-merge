// Cum se mișcă lucrurile grele, fără DOM și fără three.js: pornesc încet, se opresc lin, se leagănă pe arcuri.

// Duce `o.x` la `tinta` fără să treacă de ea, cu viteză care crește și scade lin. `w` = cât de repede.
export function apropie(o, tinta, w, s) {
  const d = o.x - tinta, k = (o.v + w * d) * s, e = Math.exp(-w * s);
  o.v = (o.v - w * k) * e;
  o.x = tinta + (d + k) * e;
  return o.x;
}
// Arc cu amortizor: `w` = cât de tare, `z` = cât se stinge (sub 1 se mai leagănă). Pași mici, ca să nu sară la cadre rare.
export function arc(w, z) {
  return {
    x: 0, v: 0,
    pas(s, tinta = 0) {
      const n = Math.max(1, Math.ceil(s * 240)), h = s / n;
      for (let i = 0; i < n; i++) { this.v += (w * w * (tinta - this.x) - 2 * z * w * this.v) * h; this.x += this.v * h; }
      return this.x;
    },
  };
}
