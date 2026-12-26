// „Blocul meu”: joc liber, fără runde. Etaje colorate, puse cu macaraua, lumini, lift și lucruri în curte sau pe acoperiș.
import { scena3d } from '../scena3d.js';
import { CEL_MULT } from '../blocul.js';

export default scena3d({
  id: 'blocul',
  runde: 1,
  replici: ['blocul-cere', 'blocul-plin', ...Array.from({ length: CEL_MULT }, (_, i) => `nr-${i + 1}`)],
  incarca: () => import('../trei/blocul.js'),
  modele: () => import('../trei/materiale.js').then((m) => m.incarcaTexturile()),
});
