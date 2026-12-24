// „Construim un bloc”, în 3D: o etapă de șantier în fiecare rundă.
import { scena3d } from '../scena3d.js';
import { ETAPE } from '../bloc.js';

export default scena3d({
  id: 'bloc',
  runde: ETAPE.length,
  replici: ['bloc-sapa', 'bloc-incarca', 'bloc-plin', 'bloc-fier', 'bloc-toarna', 'bloc-placa', 'bloc-tronson', 'bloc-greutate', 'bloc-drept',
    'bloc-etaj', 'bloc-curge', 'bloc-nuincape', 'bloc-tare', 'bloc-cofraj', 'bloc-podea', 'bloc-creste', 'bloc-maisus', 'bloc-cinci'],
  incarca: () => import('../trei/bloc.js'),
  modele: () => import('../trei/santier.js').then((m) => m.incarcaUtilajele()),
});
