// „Curse”, în 3D: ghicești cine ajunge prima și dai startul.
import { scena3d } from '../scena3d.js';
import { RUNDE } from '../curse.js';

export default scena3d({
  id: 'curse',
  runde: RUNDE.length,
  replici: ['curse-alege', 'curse-semafor', 'curse-ghicit', 'curse-ajunge', 'curse-otel', 'curse-iar',
    'curse-maxim', 'curse-sport', 'curse-frana-incet', 'curse-frana', 'curse-frana-da', 'curse-frana-nu', 'curse-frana-patru', 'curse-zapada', 'curse-iarna', 'curse-aluneca',
    'curse-remorca', 'curse-greu', 'curse-deal', 'curse-trage', 'curse-avans', 'curse-impreuna', 'curse-avans-nu', 'curse-drum'],
  incarca: () => import('../trei/curse.js'),
});
