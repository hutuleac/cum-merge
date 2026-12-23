// „Desfă motorul”, în 3D.
import { scena3d } from '../scena3d.js';

export default scena3d({
  id: 'desfa',
  runde: 1,
  replici: ['desfa-alege', 'desfa-cauta', 'desfa-piesa', 'desfa-nu', 'desfa-merge', 'desfa-gata-sport', 'desfa-gata-berlina', 'desfa-gata-otel'],
  incarca: () => import('../trei/joc.js'),
});
