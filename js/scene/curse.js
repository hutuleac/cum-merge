// „Curse”, în 3D: ghicești cine ajunge prima și dai startul.
import { scena3d } from '../scena3d.js';
import { RUNDE, GARAJ, cuTractare } from '../curse.js';

// Ce modele cere fiecare rundă, cu toate cursele din ea.
const cere = (r) => (r.id === 'frana' || r.id === 'nea' ? ['berlina'] : r.id === 'liber' ? GARAJ[0] : r.id === 'ajutor' ? ['politie', 'pompieri', 'g80']
  : [...new Set((r.etape ?? [r]).flatMap((q) => [...q.masini, ...(cuTractare(q) ? ['tractare'] : [])]))]);

export default scena3d({
  id: 'curse',
  runde: RUNDE.length,
  replici: ['curse-alege', 'curse-semafor', 'curse-ghicit', 'curse-ajunge', 'curse-otel', 'curse-iar',
    'curse-maxim', 'curse-sport', 'curse-frana-incet', 'curse-frana', 'curse-frana-da', 'curse-frana-nu', 'curse-frana-patru', 'curse-zapada', 'curse-iarna', 'curse-aluneca',
    'curse-remorca', 'curse-greu', 'curse-deal', 'curse-trage', 'curse-avans', 'curse-impreuna', 'curse-avans-nu', 'curse-drum', 'curse-drum-foc', 'curse-foc', 'curse-foc-da', 'curse-garaj', 'curse-tractare',
    'curse-noroi', 'curse-nea-uscat', 'curse-nea', 'curse-nea-da', 'curse-nea-nu', 'curse-remorci', 'curse-patru-roti', 'curse-scurt', 'curse-lung', 'curse-avans-doi',
    'curse-cine-stinge', 'curse-cine-prinde', 'curse-prinsa', 'curse-vine-ajutor', 'curse-deal-nins', 'curse-ce-roti', 'curse-turneu', 'curse-finala', 'curse-cupa'],
  incarca: () => import('../trei/curse.js'),
  // Doar mașinile rundei; în garaj, prima pagină.
  modele: (runda) => import('../trei/masini.js').then((m) => m.incarcaMasinile(cere(RUNDE[runda]))),
});
