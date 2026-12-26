// „Ferma noastră”, în 3D: o treabă de la fermă în fiecare rundă.
import { scena3d } from '../scena3d.js';
import { ETAPE } from '../ferma.js';

export default scena3d({
  id: 'ferma',
  runde: ETAPE.length,
  replici: ['ferma-bravo', 'ferma-grajd', 'ferma-cade', 'ferma-usa', 'ferma-nu-incape', 'ferma-siloz', 'ferma-aluneca', 'ferma-gard', 'ferma-fuge', 'ferma-lunga', 'ferma-husa', 'ferma-intuneric', 'ferma-inghet',
    'ferma-unealta', 'ferma-nu-ara', 'ferma-condu', 'ferma-samanta', 'ferma-alta', 'ferma-apa', 'ferma-uscat', 'ferma-copt', 'ferma-verde', 'ferma-combina', 'ferma-boabe', 'ferma-ude',
    'ferma-hrana', 'ferma-nu-mananca', 'ferma-galeata', 'ferma-varsata', 'ferma-mulge', 'ferma-oua', 'ferma-pui', 'nr-1', 'nr-2', 'nr-3', 'nr-4', 'ferma-piata', 'ferma-nu-cere', 'ferma-seara', 'ferma-nu-casa', 'ferma-libera'],
  incarca: () => import('../trei/ferma.js'),
  modele: () => import('../trei/materiale.js').then((m) => m.incarcaTexturile()),
});
