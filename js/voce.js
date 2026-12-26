import { incarca, canta, deblocheaza } from './sunet.js';
import { incarcate } from './incarcate.js';
import { eAcasa } from './logica.js';
import { fisier } from './voci.js';

// Oprită: indicațiile vorbite erau prea multe și se repetau. Pentru pornit: `PORNITA = true`.
// Două voci generate (`voci.js`). Fișierele rămân pe calculatorul de lucru, pentru folosire personală;
// se aude acolo și pe o tabletă din aceeași rețea. Online, fișierele nu există, așa că nu le cerem.
// Probele automate nu vorbesc (`navigator.webdriver`).
const PORNITA = false;
export const ARE_VOCE = PORNITA && eAcasa(location.hostname) && !navigator.webdriver;

// O cerere rămasă în aer (calculator adormit, Wi-Fi slab) se oprește după 10 secunde, ca replica să se poată cere iar.
const fisiere = incarcate((f) => incarca(f, AbortSignal.timeout(10000)));
let joc = null;
let acum = null, ultima = null, cerere = 0;

const ia = (id) => fisiere.ia(fisier(id, joc));

// Doar replicile jocului ales: toate odată ar ocupa sute de MB pe tabletă.
export function pregateste(jocNou, iduri) {
  if (!ARE_VOCE || jocNou === joc) return;
  joc = jocNou;
  fisiere.goleste();
  iduri.forEach(ia);
}

// O replică nouă o întrerupe pe cea veche. Butonul de repetare spune ultima cerință, nu ultima reacție.
export async function spune(id, cerinta = true) {
  if (cerinta) ultima = id;
  if (!ARE_VOCE) return;
  const a_mea = ++cerere;
  const buffer = await ia(id);
  await deblocheaza().catch(() => {}); // sunetul poate porni abia la următoarea atingere
  if (a_mea !== cerere) return;
  try { acum?.stop(); } catch { /* deja oprită */ }
  acum = buffer && canta(buffer);
}

export function taci() {
  cerere++;
  try { acum?.stop(); } catch { /* deja oprită */ }
}
export const repeta = () => ultima && spune(ultima);
