// „Desfă motorul”, în 3D.
import { scena3d } from '../scena3d.js';
import { RUNDE, PIULITE } from '../trei/date.js';

export default scena3d({
  id: 'desfa',
  runde: RUNDE.length,
  replici: ['desfa-alege', 'desfa-cauta', 'desfa-inca', 'desfa-piesa', 'desfa-nu', 'desfa-capac', 'desfa-suruburi', 'desfa-ridica', 'desfa-inchide', 'desfa-strange', 'desfa-scoate', 'desfa-veche', 'desfa-demontat', 'desfa-aduna', 'desfa-ordine',
    ...Array.from({ length: PIULITE }, (_, i) => `nr-${i + 1}`), 'desfa-invarte', 'desfa-scanteie', 'desfa-curent', 'desfa-care-piston', 'desfa-care-bobina', 'desfa-asta-merge', 'desfa-unde-motor', 'desfa-nu-aici', 'desfa-merge', 'desfa-gata-sport', 'desfa-gata-berlina', 'desfa-gata-otel',
    'desfa-umbra', 'desfa-piulite', 'desfa-cric', 'desfa-roata-jos', 'desfa-roata-noua', 'desfa-cruce', 'desfa-cruce-nu', 'desfa-etrier-suruburi', 'desfa-etrier', 'desfa-placute', 'desfa-placuta', 'desfa-etrier-pune', 'desfa-etrier-strange', 'desfa-pedala', 'desfa-electrica', 'desfa-benzina', 'desfa-sus', 'desfa-masa', 'desfa-baterie-suruburi', 'desfa-plina', 'desfa-baterie-strange', 'desfa-care-bujie', 'desfa-care-dinti', 'desfa-tot', 'desfa-tinuta', 'desfa-intreg'],
  incarca: () => import('../trei/joc.js'),
  modele: () => Promise.all([import('../trei/masini.js').then((m) => m.incarcaMasinile()), import('../trei/lume.js').then((m) => m.incarcaAtelierul())]),
});
