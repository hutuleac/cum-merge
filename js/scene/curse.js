// „Curse”, în 3D: ghicești cine ajunge prima și dai startul.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../curse.js';

export default scena3d({
  id: 'curse',
  runde: RUNDE.length,
  replici: ['curse-alege', 'curse-semafor', 'curse-ghicit', 'curse-ajunge', 'curse-otel', 'curse-iar'],
  incarca: () => import('../trei/cursa.js'),
});
