// „Mașina mea”: joc liber, fără runde. O mașină întreagă, cu motorul ei la vedere: pedale, trepte, faruri, ștergătoare, semnalizare, claxon, benzină.
import { scena3d } from '../scena3d.js';
import { MASINI } from '../masina.js';

export default scena3d({
  id: 'masina',
  runde: 1,
  replici: ['masina-cere', 'masina-mergi', 'masina-benzina', 'masina-vaca'],
  incarca: () => import('../trei/masina.js'),
  modele: () => import('../trei/masini.js').then((m) => m.incarcaMasinile(MASINI.map((d) => d.fel))),
});
