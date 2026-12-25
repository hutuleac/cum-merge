// „Din plat în 3D”: o formă plată se trage, se pliază sau se învârte și devine un corp.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../forme.js';

export default scena3d({
  id: 'forme',
  runde: RUNDE.length,
  replici: ['forme-trage', 'forme-pliaza', 'forme-invarte', 'forme-ghiceste', 'forme-alege', 'forme-altceva', 'forme-gata'],
  incarca: () => import('../trei/forme.js'),
  modele: () => import('../trei/materiale.js').then((m) => m.incarcaTexturile()),
});
