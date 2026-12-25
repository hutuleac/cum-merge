// „Construim un bloc”, în 3D: o etapă de șantier în fiecare rundă.
import { scena3d } from '../scena3d.js';
import { ETAPE } from '../bloc.js';

export default scena3d({
  id: 'bloc',
  runde: ETAPE.length,
  replici: ['bloc-sapa', 'bloc-incarca', 'bloc-plin', 'bloc-fier', 'bloc-toarna', 'bloc-placa', 'bloc-tronson', 'bloc-greutate', 'bloc-drept',
    'bloc-etaj', 'bloc-curge', 'bloc-nuincape', 'bloc-tare', 'bloc-cofraj', 'bloc-podea', 'bloc-creste', 'bloc-maisus', 'bloc-cinci',
    'bloc-zid', 'bloc-altetaj', 'bloc-ziduri', 'bloc-contra', 'bloc-cade', 'bloc-zboara', 'bloc-lift', 'bloc-merge',
    'bloc-teava', 'bloc-scurta', 'bloc-apa', 'bloc-lumina', 'bloc-lumini', 'bloc-fatada', 'bloc-altaculoare', 'bloc-frumos', 'bloc-vecin', 'bloc-nuacasa', 'bloc-acasa', 'bloc-mutat',
    'bloc-treapta', 'bloc-altatreapta', 'bloc-scara', 'bloc-altascara', 'bloc-balustrada', 'bloc-stramb', 'bloc-sus',
    'bloc-panou', 'bloc-soare', 'bloc-umbra', 'bloc-seara', 'bloc-joaca', 'bloc-picioare', 'bloc-pom', 'bloc-altpom', 'bloc-curte',
    'bloc-etajul', 'bloc-altetajul', 'bloc-vizita', 'bloc-numara', 'bloc-prieteni',
    'bloc-nor', 'bloc-acasa-lumina', 'bloc-gol', 'bloc-economie', 'bloc-pe-drum', 'bloc-alt-sens', 'bloc-dusi', 'bloc-incape', 'bloc-prea-greu', 'bloc-carat', 'bloc-nisip', 'bloc-frige', 'bloc-loc', 'bloc-loveste', 'bloc-gard', 'bloc-minge', 'bloc-alee', 'bloc-parc', 'bloc-pana', 'bloc-mai-intai', 'bloc-revenit', 'bloc-banca', 'bloc-zi'],
  incarca: () => import('../trei/bloc.js'),
  modele: () => import('../trei/santier.js').then((m) => m.incarcaUtilajele()),
});
