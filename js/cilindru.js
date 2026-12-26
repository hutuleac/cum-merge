// Motorul cu un cilindru, fără DOM. Unghiul manivelei e în grade; 0 = pistonul sus.
const RAD = Math.PI / 180;

// Cât de sus față de axul manivelei e bolțul pistonului, la manivela r și biela l.
export const inaltimePiston = (unghi, r, l) => r * Math.cos(unghi * RAD) + Math.sqrt(l * l - (r * Math.sin(unghi * RAD)) ** 2);

// Patru timpi în două ture: 0 trage aer și benzină, 1 strânge, 2 scânteie, 3 scoate fumul.
export const timp = (unghi) => Math.floor((((unghi % 720) + 720) % 720) / 180);

// Invers: unghiul la care pistonul e la înălțimea `h`, în timpul `t` (0…3). La timpii pari coboară, la ceilalți urcă.
export function unghiPiston(h, t, r, l) {
  let a = 0, b = 180;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (inaltimePiston(m, r, l) > h) a = m; else b = m; }
  return t * 180 + (t % 2 ? 180 - a : a);
}

// Cât s-a rotit degetul între două unghiuri, pe drumul scurt.
export const rotit = (de, la) => ((((la - de + 180) % 360) + 360) % 360) - 180;

export const unghiDeget = (p, c) => Math.atan2(p.x - c.x, c.y - p.y) / RAD;

// Mai mulți cilindri pe același arbore. Fiecare e în urmă față de primul, ca scânteile să vină pe rând:
// la patru cilindri în ordinea 1-3-4-2, ca la mașinile adevărate.
// La boxerul cu șase, ordinea e 1-6-2-4-3-5, ca la Porsche 911: cilindrii 1–3 sunt pe stânga, 4–6 pe dreapta, iar 1 stă față în față cu 4.
// `linie6`: șase în linie, 1-5-3-6-2-4, ca la BMW. `v8`: 1-5-4-2-6-3-7-8, cilindrii 1–4 pe un rând, 5–8 pe celălalt.
export const DECALAJE = { 4: [0, -540, -180, -360], 6: [0, -240, -480, -360, -600, -120], linie6: [0, -480, -240, -600, -120, -360], v8: [0, -270, -450, -180, -90, -360, -540, -630] };

// Dealul: lin jos și sus, abrupt la mijloc. O roată dințată mică la motor trage mai tare, dar merge mai încet.
export const DEAL = { x0: 330, x1: 850, urca: 170 };
export const forta = (r) => 9 / r;
const panta = (f) => { const t = (Math.PI * DEAL.urca * Math.sin(Math.PI * f)) / (2 * (DEAL.x1 - DEAL.x0)); return t / Math.hypot(1, t); };
// Cât din deal urcă, 0…1: până unde greutatea trage înapoi mai tare decât motorul înainte.
export function catUrca(r) {
  for (let f = 0; f <= 0.5; f += 0.005) if (panta(f) > forta(r)) return f;
  return 1;
}
