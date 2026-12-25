import { incarca, canta } from './sunet.js';
import { eAcasa } from './logica.js';
import { fisier } from './voci.js';

// Două voci generate (`voci.js`). Fișierele rămân pe calculatorul de lucru, pentru folosire personală;
// se aude acolo și pe o tabletă din aceeași rețea. Online, fișierele nu există, așa că nu le cerem.
// Probele automate nu vorbesc (`navigator.webdriver`).
const PORNITA = true;
export const ARE_VOCE = PORNITA && eAcasa(location.hostname) && !navigator.webdriver;

const fisiere = new Map();
let joc = null;
let acum = null, ultima = null, cerere = 0;

function ia(id) {
  const f = fisier(id, joc);
  if (!fisiere.has(f)) fisiere.set(f, incarca(f).catch(() => null));
  return fisiere.get(f);
}

// Doar replicile jocului ales: toate odată ar ocupa sute de MB pe tabletă.
export function pregateste(jocNou, iduri) {
  if (!ARE_VOCE || jocNou === joc) return;
  joc = jocNou;
  fisiere.clear();
  iduri.forEach(ia);
}

// O replică nouă o întrerupe pe cea veche. Butonul de repetare spune ultima cerință, nu ultima reacție.
export async function spune(id, cerinta = true) {
  if (cerinta) ultima = id;
  if (!ARE_VOCE) return;
  const a_mea = ++cerere;
  const buffer = await ia(id);
  if (a_mea !== cerere) return;
  try { acum?.stop(); } catch { /* deja oprită */ }
  acum = buffer && canta(buffer);
}

export function taci() {
  cerere++;
  try { acum?.stop(); } catch { /* deja oprită */ }
}
export const repeta = () => ultima && spune(ultima);
