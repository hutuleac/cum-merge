// Ce alege copilul de plăcere: orice variantă e bună, iar ce a ales rămâne, în toate jocurile în care se vede.
// Culorile ajung în desene prin variabile CSS (`--masina`), iar pălăria și abțibildul prin atribute pe <html>.
const CHEIE = 'cum-merge-alegeri';

// [culoarea, lucirea, linia ușii]
export const VOPSELE = [['#e2402f', '#ff9d8f', '#8f2318'], ['#ffc42e', '#fff0b8', '#a87808'], ['#3fa860', '#a4e0b5', '#1f6d3c'], ['#2f63c1', '#7fa8ea', '#1d4488'], ['#8a5bb0', '#cfaee6', '#573077'], ['#f08cc0', '#ffd3e8', '#a84a7c']];
const culori = (id, variabile) => VOPSELE.map((c) => ({ id: c[0], culoare: c[0], variabile: Object.fromEntries(variabile.map((v, i) => [`--${id}${v}`, c[i]])) }));
export const FELURI = {
  masina: culori('masina', ['', '-lucire', '-usa']),
  camion: culori('camion', ['']),
  autobuz: VOPSELE.map(([c, , inchis]) => ({ id: c, culoare: c, variabile: { '--autobuz': c, '--autobuz-inchis': inchis } })),
  tren: culori('tren', ['']),
  lift: culori('lift', ['']),
  garaj: culori('garaj', ['']),
  // La casă și la bloc: culoarea ajunge pe materiale, în `js/trei/alese.js`.
  acoperis: culori('acoperis', []), usa: culori('usa', []), flori: culori('flori', []), gard: culori('gard', []), joaca: culori('joaca', []),
  palarie: ['sapca', 'coroana', 'casca', 'caciula', 'joben', 'floare'].map((id) => ({ id })),
  abtibild: ['stea', 'inima', 'fulger', 'floare', 'curcubeu', 'flacara'].map((id) => ({ id })),
  coada: ['steag', 'zmeu', 'panglici', 'clopot', 'felinar', 'fanion'].map((id) => ({ id })),
};
export const REPLICI_ALES = Object.keys(FELURI).map((f) => `ales-${f}`);

// Ce se alege în fiecare joc, pe rând, din trei în trei runde. La cele văzute de sus hotărăște vehiculul (`felulDeSus`).
const JOCURI = {
  roti: ['masina', 'palarie', 'abtibild'], defect: ['palarie', 'abtibild', 'masina'], rampa: ['garaj'], statia: ['autobuz', 'palarie'],
  lift: ['lift'], convoi: ['coada'], drum: ['sus'], cate: ['sus'], scade: ['sus'], remorca: ['sus'], perechi: ['sus'],
};
export function ceSeAlege(joc, runda) {
  const l = JOCURI[joc];
  return l && runda % 3 === 1 ? l[((runda - 1) / 3) % l.length] : null;
}
// Platformele n-au ce vopsi: le ia un cap tractor.
export const felulDeSus = (vehicul) => (/^masina/.test(vehicul) ? 'masina' : /^camion/.test(vehicul) ? 'camion' : /^autobuz/.test(vehicul) ? 'autobuz' : /^(tren|locomotiva)/.test(vehicul) ? 'tren' : null);

export function alese(unde = globalThis.localStorage) { try { return JSON.parse(unde.getItem(CHEIE)) ?? {}; } catch { return {}; } }
export function tine(fel, id, unde = globalThis.localStorage) { try { unde.setItem(CHEIE, JSON.stringify({ ...alese(unde), [fel]: id })); } catch { /* fără memorie, ține cât e deschis jocul */ } }

export function imbraca(fel, id, radacina = document.documentElement) {
  const v = FELURI[fel]?.find((o) => o.id === id);
  if (!v) return;
  if (v.variabile) for (const [nume, c] of Object.entries(v.variabile)) radacina.style.setProperty(nume, c);
  else radacina.dataset[fel] = id;
}
export const imbracaTot = () => { for (const [fel, id] of Object.entries(alese())) imbraca(fel, id); };
export function sterge(radacina = document.documentElement) {
  try { localStorage.removeItem(CHEIE); localStorage.removeItem('casa-culoare'); } catch { /* nimic de șters */ }
  for (const [fel, l] of Object.entries(FELURI)) { delete radacina.dataset[fel]; for (const nume of Object.keys(l[0].variabile ?? {})) radacina.style.removeProperty(nume); }
}
