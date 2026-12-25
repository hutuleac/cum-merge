// „Cum merge motorul?”: treisprezece runde în 3D, cu motorul turbo secționat; a noua, cu dealul, e desenată.
import { scena3d } from '../scena3d.js';
import * as deal from '../motor-deal.js';

const RUNDE = 14, DEALUL = 8;
const trei = scena3d({
  id: 'motor', runde: RUNDE, replici: ['motor-start', 'motor-pornit', 'motor-pedala', 'motor-turat', 'motor-roata', 'motor-frana', 'motor-oprit', 'motor-aer', 'motor-filtrat', 'motor-rezervor', 'motor-urca',
    'motor-turbina', 'motor-gaze', 'motor-turbo', 'motor-trage', 'motor-strange', 'motor-arde', 'motor-scoate', 'motor-patru', 'motor-lipseste', 'motor-reparat',
    'motor-scanteie', 'motor-ordine', 'motor-fierbe', 'motor-ventilator', 'motor-racit', 'motor-uscat', 'motor-uns', 'motor-urcus', 'motor-iepure', 'motor-trepte', 'motor-bolnav', 'motor-sanatos'],
  incarca: () => import('../trei/motor.js'),
  modele: () => import('../trei/lume.js').then((m) => m.incarcaAtelierul()),
});
const desenat = { porneste(svg, cu) { this.pas = deal.porneste(svg, cu); }, opreste: deal.opreste };
let activ = trei;

export default {
  id: 'motor',
  runde: RUNDE,
  replici: [...trei.replici, ...deal.REPLICI],
  porneste(svg, cu) {
    activ = cu.runda === DEALUL ? desenat : trei;
    activ.porneste(svg, cu);
  },
  opreste() { activ.opreste(); },
  pas() { activ.pas?.(); },
  // Pentru probe automate.
  stare: () => activ.stare?.(),
  desenate: () => activ.desenate?.(),
};
