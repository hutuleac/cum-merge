import { incarca, canta } from './sunet.js';
import { eAcasa } from './logica.js';

// Vocea generată rămâne pe calculatorul de lucru până la clarificarea licenței;
// se aude acolo și pe o tabletă din aceeași rețea. Online, fișierele nu există, așa că nu le cerem.
// Oprită din 24 decembrie 2026: suna prea robotic. Pentru altă voce: fișiere noi în audio/ și `true` aici.
const PORNITA = false;
export const ARE_VOCE = PORNITA && eAcasa(location.hostname);

const fisiere = new Map();
let acum = null, ultima = null, cerere = 0;

function ia(id) {
  if (!fisiere.has(id)) fisiere.set(id, incarca(`audio/${id}.m4a`).catch(() => null));
  return fisiere.get(id);
}

export function pregateste(iduri) {
  if (ARE_VOCE) iduri.forEach(ia);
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
