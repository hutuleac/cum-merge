// „Construim o casă”, în 3D: o etapă de șantier în fiecare rundă.
import { scena3d } from '../scena3d.js';
import { ETAPE } from '../santier.js';

export default scena3d({
  id: 'casa',
  runde: ETAPE.length,
  replici: ['casa-sapa', 'casa-incarca', 'casa-plin', 'casa-fier', 'casa-lung', 'casa-toarna', 'casa-tare',
    'casa-strat', 'casa-moale', 'casa-piatra', 'casa-apa', 'casa-folie', 'casa-plasa', 'casa-straturi', 'casa-podea',
    'casa-goluri', 'casa-golnu', 'casa-caramida', 'casa-cade', 'casa-tine', 'casa-ridica', 'casa-grinda', 'casa-gata',
    'casa-scutura', 'casa-deschise', 'casa-colturi', 'casa-inel', 'casa-funda', 'casa-iar', 'casa-legata',
    'casa-sprijin', 'casa-scurt', 'casa-prealung', 'casa-sprijinit', 'casa-scara', 'casa-cap', 'casa-urcat', 'casa-etajul',
    'casa-rama', 'casa-patrat', 'casa-triunghi', 'casa-invelis', 'casa-tigle', 'casa-ploua', 'casa-acoperis',
    'casa-potriveste', 'casa-preamare', 'casa-preamic', 'casa-bate', 'casa-acasa',
    'casa-tevi', 'casa-stropi', 'casa-robinet', 'casa-dus', 'casa-scurgere', 'casa-inapoi', 'casa-curge', 'casa-opreste', 'casa-fir', 'casa-nufir', 'casa-intors', 'casa-porneste', 'casa-becuri', 'casa-frig', 'casa-iese', 'casa-aluneca', 'casa-vata', 'casa-tencuiala', 'casa-culoare', 'casa-vopseste', 'casa-colorata', 'casa-mobila', 'casa-altacamera', 'casa-seara', 'casa-desfa', 'casa-gradina',
    'casa-panou', 'casa-umbrit', 'casa-la-soare', 'casa-trei', 'casa-cuptor', 'casa-prea-mult', 'casa-ajunge', 'casa-butoi', 'casa-pe-langa', 'casa-umple', 'casa-uda', 'casa-goala', 'casa-udate',
    'casa-caldura', 'casa-rece', 'casa-cald', 'casa-planta', 'casa-ofilita', 'casa-creste', 'casa-gard', 'casa-nu-sta', 'casa-poarta', 'casa-masina', 'casa-fara-curent', 'casa-drum', 'casa-zi'],
  incarca: () => import('../trei/casa.js'),
  // La mutare vine și mașina familiei; dacă nu se încarcă, grădina crește fără ea.
  modele: (runda) => Promise.all([import('../trei/santier.js').then((m) => m.incarcaUtilajele()), runda === 11 && import('../trei/masini.js').then((m) => m.incarcaMasinile(['clasic'])).catch(() => {})]),
});
