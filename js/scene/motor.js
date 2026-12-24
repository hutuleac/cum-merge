// „Cum merge motorul?”: primele runde sunt în 3D, cu motorul turbo secționat; restul sunt încă desenate.
import { scena3d } from '../scena3d.js';
import desen from '../motor-desen.js';

const IN_3D = 3;
const trei = scena3d({
  id: 'motor', runde: IN_3D, replici: ['motor-start', 'motor-pornit', 'motor-pedala', 'motor-turat', 'motor-roata', 'motor-frana', 'motor-oprit'],
  incarca: () => import('../trei/motor.js'),
  modele: () => import('../trei/motor.js').then((m) => m.incarcaAtelierul()),
});
let activ = desen;

export default {
  id: 'motor',
  runde: IN_3D + desen.runde,
  replici: [...trei.replici, ...desen.replici],
  porneste(svg, cu) {
    activ = cu.runda < IN_3D ? trei : desen;
    activ.porneste(svg, { ...cu, runda: activ === trei ? cu.runda : cu.runda - IN_3D });
  },
  opreste() { activ.opreste(); },
  pas() { activ.pas?.(); },
  // Pentru probe automate.
  stare: () => activ.stare?.(),
  desenate: () => activ.desenate?.(),
};
