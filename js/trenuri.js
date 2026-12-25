// „Remorca”, rundele 9–16: camioane cu mai multe remorci. Fără DOM.
// Văzute de sus, cu fața spre dreapta; `x` e capătul din față al fiecărei bucăți, iar osiile ei se măsoară de la mijloc.
const CAMION = { 4: { lung: 330, osii: [82, -105] }, 6: { lung: 400, osii: [116, -26, -154] } };
const REMORCA = { 2: { lung: 200, osii: [0] }, 4: { lung: 270, osii: [66, -66] }, 6: { lung: 390, osii: [132, 0, -132] } };
export const OISTE = 40; // cât e între două bucăți legate
const ROSU = '#e2402f', ALBASTRU = '#2f7fc1', VERDE = '#2f9e58', PORTOCALIU = '#ef7d22', MOV = '#7b4fa3';

export const camion = (roti, culoare) => ({ id: 'camion', roti, culoare, marfa: 'cutie', ...CAMION[roti] });
// `lung`: o remorcă lungă, cu osii puține, ca să nu câștige mereu trenul mai lung.
export const remorca = (roti, marfa = '', lung = REMORCA[roti].lung) => ({ roti, marfa, ...REMORCA[roti], lung });
const osiileEi = (b, eCamion) => b.osii.map((o, i) => ({ x: b.x - b.lung / 2 + o, vireaza: eCamion && !i, gata: eCamion }));

// Bucățile, una după alta. `fata` e botul camionului; fără el, trenul stă la mijloc.
export function tren(cap, remorci, fata) {
  const bucati = [cap, ...remorci], lung = bucati.reduce((t, b) => t + b.lung, OISTE * remorci.length);
  let x = fata ?? lung / 2;
  const [c, ...r] = bucati.map((b) => { const pusa = { ...b, x }; x -= b.lung + OISTE; return pusa; });
  return {
    id: `tren-${bucati.map((b) => b.roti).join('-')}`, lung,
    camion: { ...c, x: c.x - c.lung / 2 }, remorci: r,
    osii: [...osiileEi(c, true), ...r.flatMap((b) => osiileEi(b, false))],
  };
}
export const rotile = (v) => v.osii.length * 2;
// Roțile, osie cu osie, de la camion spre coadă: așa se numără împreună.
export const pePerechi = (osii) => [...osii].sort((a, b) => b.x - a.x).flatMap((o) => [105, -105].map((y) => ({ x: o.x, y, vireaza: !!o.vireaza })));

// 9–10: două remorci fără roți. Le pui, apoi afli totalul.
const deUmplut = (...t) => ({ fel: 'umple', vehicule: t.map(([culoare, a, b, m1, m2]) => tren(camion(4, culoare), [remorca(a, m1), remorca(b, m2)])) });
// 11–12, 15–16: lipsește o remorcă (null); se știe totalul.
export const OPTIUNI = [2, 4, 6];
const deLegat = (tinta, ...t) => ({ fel: 'leaga', variante: t.map(([roti, culoare, ...remorci]) => ({ tinta, cap: camion(roti, culoare), remorci })) });
export const cunoscute = (v) => v.cap.roti + v.remorci.reduce((t, r) => t + (r?.roti ?? 0), 0);
// 13–14: două trenuri. `intai`: le vezi față în față înainte de „cu câte?”; altfel, abia după.
const comparat = (intai, ...t) => ({ fel: 'compara', intai, variante: t.map((v) => v.map(([roti, culoare, ...r]) => tren(camion(roti, culoare), r))) });

export const TRENURI = [
  deUmplut([ROSU, 4, 2, 'nisip', 'cutie'], [ALBASTRU, 2, 4, '', 'busteni'], [VERDE, 2, 4, 'cutie', 'tevi']),
  deUmplut([PORTOCALIU, 4, 4, 'tevi', 'nisip'], [MOV, 4, 4, 'busteni', ''], [ALBASTRU, 4, 4, 'nisip', 'cutie']),
  deLegat(8, [4, VERDE, null], [6, MOV, null]),
  deLegat(10, [4, ROSU, null], [6, ALBASTRU, null]),
  comparat(true,
    [[4, ROSU, remorca(2, 'busteni', 330), remorca(2, 'tevi', 330)], [4, ALBASTRU, remorca(6, 'nisip')]],
    [[4, VERDE, remorca(6, 'tevi')], [6, PORTOCALIU, remorca(6, 'busteni')]],
    [[4, MOV, remorca(4, 'nisip'), remorca(4, 'cutie')], [6, ROSU, remorca(4, 'tevi', 480)]]),
  comparat(false,
    [[4, VERDE, remorca(4, 'tevi', 400), remorca(2, 'nisip', 330)], [6, MOV, remorca(6, 'busteni')]],
    [[4, ALBASTRU, remorca(4, 'nisip'), remorca(4, '')], [4, PORTOCALIU, remorca(2, 'cutie'), remorca(2, 'nisip')]],
    [[6, ROSU, remorca(6, 'nisip')], [4, VERDE, remorca(2, 'tevi', 480)]]),
  deLegat(10, [4, ROSU, remorca(2, 'nisip'), null], [4, VERDE, remorca(4, 'tevi'), null], [6, MOV, remorca(2, 'cutie'), null]),
  // Aici lipsește cea din mijloc: întâi aduni capetele.
  deLegat(12, [4, ALBASTRU, null, remorca(4, 'busteni')], [4, PORTOCALIU, null, remorca(2, 'nisip')], [6, ROSU, null, remorca(2, 'tevi')]),
];
