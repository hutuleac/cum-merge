// „Cum merge motorul?”: opt runde în 3D, cu motorul turbo secționat; ultima, cu dealul, e desenată.
import { scena3d } from '../scena3d.js';
import * as deal from '../motor-deal.js';

const IN_3D = 8;
const trei = scena3d({
  id: 'motor', runde: IN_3D, replici: ['motor-start', 'motor-pornit', 'motor-pedala', 'motor-turat', 'motor-roata', 'motor-frana', 'motor-oprit', 'motor-aer', 'motor-filtrat', 'motor-rezervor', 'motor-urca',
    'motor-turbina', 'motor-gaze', 'motor-turbo', 'motor-trage', 'motor-strange', 'motor-arde', 'motor-scoate', 'motor-patru', 'motor-lipseste', 'motor-reparat'],
  incarca: () => import('../trei/motor.js'),
  modele: () => import('../trei/motor.js').then((m) => m.incarcaAtelierul()),
});
const desenat = { porneste(svg, cu) { this.pas = deal.porneste(svg, cu); }, opreste: deal.opreste };
let activ = trei;

export default {
  id: 'motor',
  runde: IN_3D + 1,
  replici: [...trei.replici, ...deal.REPLICI],
  porneste(svg, cu) {
    activ = cu.runda < IN_3D ? trei : desenat;
    activ.porneste(svg, cu);
  },
  opreste() { activ.opreste(); },
  pas() { activ.pas?.(); },
  // Pentru probe automate.
  stare: () => activ.stare?.(),
  desenate: () => activ.desenate?.(),
};
