// Casa locuită, la începutul rundelor de după mutare: iarbă, fără scule, culoarea aleasă la vopsit.
import { S, camp } from './santier.js';
import { culoareaCasei } from './casa-haina.js';

export function locuita({ facut }) {
  const vopsea = S.tencuiala.clone();
  vopsea.color.set(culoareaCasei());
  facut.haina[2].fete.forEach((f) => { f.material = vopsea; });
  camp.iarba.value = 1;
  facut.recuzita.visible = false;
}
