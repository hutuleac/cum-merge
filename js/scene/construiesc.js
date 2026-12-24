// „Atelierul meu”: copilul alege forme plate, le face corpuri și construiește din ele ce vrea. Fără runde, ca „Traseul meu”.
import { scena3d } from '../scena3d.js';

export default scena3d({
  id: 'construiesc',
  runde: 1,
  replici: ['construiesc-cere', 'forme-trage', 'forme-pliaza', 'forme-invarte'],
  incarca: () => import('../trei/construiesc.js'),
  modele: () => import('../trei/materiale.js').then((m) => m.incarcaTexturile()),
});
