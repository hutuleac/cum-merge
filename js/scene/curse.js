// „Curse”, în 3D: ghicești cine ajunge prima și dai startul.
import { scena3d } from '../scena3d.js';
import { RUNDE, GARAJ } from '../curse.js';

export default scena3d({
  id: 'curse',
  runde: RUNDE.length,
  replici: ['curse-alege', 'curse-semafor', 'curse-ghicit', 'curse-ajunge', 'curse-otel', 'curse-iar',
    'curse-maxim', 'curse-sport', 'curse-frana-incet', 'curse-frana', 'curse-frana-da', 'curse-frana-nu', 'curse-frana-patru', 'curse-zapada', 'curse-iarna', 'curse-aluneca',
    'curse-remorca', 'curse-greu', 'curse-deal', 'curse-trage', 'curse-avans', 'curse-impreuna', 'curse-avans-nu', 'curse-drum', 'curse-drum-foc', 'curse-foc', 'curse-foc-da', 'curse-garaj', 'curse-tractare'],
  incarca: () => import('../trei/curse.js'),
  // Doar mașinile rundei; în garaj, prima pagină.
  modele: (runda) => import('../trei/masini.js').then((m) => m.incarcaMasinile(RUNDE[runda].id === 'frana' ? ['berlina'] : RUNDE[runda].id === 'liber' ? GARAJ[0] : RUNDE[runda].masini)),
});
