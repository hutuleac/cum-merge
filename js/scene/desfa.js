// „Desfă motorul”, în 3D.
import { scena3d } from '../scena3d.js';
import { RUNDE, SURUBURI } from '../trei/date.js';

export default scena3d({
  id: 'desfa',
  runde: RUNDE.length,
  replici: ['desfa-alege', 'desfa-cauta', 'desfa-inca', 'desfa-piesa', 'desfa-nu', 'desfa-capac', 'desfa-suruburi', 'desfa-ridica', 'desfa-inchide', 'desfa-strange', 'desfa-scoate', 'desfa-veche', 'desfa-demontat', 'desfa-aduna', 'desfa-ordine',
    ...Array.from({ length: SURUBURI }, (_, i) => `nr-${i + 1}`), 'desfa-invarte', 'desfa-scanteie', 'desfa-curent', 'desfa-care-piston', 'desfa-care-bobina', 'desfa-asta-merge', 'desfa-unde-motor', 'desfa-nu-aici', 'desfa-merge', 'desfa-gata-sport', 'desfa-gata-berlina', 'desfa-gata-otel'],
  incarca: () => import('../trei/joc.js'),
  modele: () => Promise.all([import('../trei/masini.js').then((m) => m.incarcaMasinile()), import('../trei/lume.js').then((m) => m.incarcaAtelierul())]),
});
