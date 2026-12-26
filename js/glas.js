// Fiecare vehicul sună ca el: claxonul și plecarea se cer de aici, după felul lui, nu se aleg în scenă.
import * as sunet from './sunet.js';

export const GLASURI = {
  masina: { claxon: sunet.claxon, pleaca: sunet.vruum },
  greu: { claxon: sunet.claxonMare, pleaca: sunet.camion },
  tren: { claxon: sunet.tren, pleaca: sunet.pufait },
  vapor: { claxon: sunet.vapor, pleaca: sunet.vapor },
};
const GREI = /^(camion|autobuz|platforma|remorca|pompieri|tractor|combina|monstru)/;
export const felul = (vehicul) => (/^vapor/.test(vehicul) ? 'vapor' : /^(tren|locomotiva|sina)/.test(vehicul) ? 'tren' : GREI.test(vehicul) ? 'greu' : 'masina');
export const glas = (vehicul) => GLASURI[felul(vehicul)];
