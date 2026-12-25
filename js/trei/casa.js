// „Construim o casă”: fiecare rundă e o etapă. Șantierul se desenează terminat până la ea.
import { santierul } from './etape.js';
import { gataPana } from './casa-straturi.js';
import { groapa, fundatia } from './casa-jos.js';
import { podeaua } from './casa-placa.js';
import { zidurile } from './casa-ziduri.js';
import { stalpii } from './casa-stalpi.js';
import { etajul } from './casa-etaj.js';
import { acoperisul } from './casa-acoperis.js';
import { ferestrele } from './casa-ferestre.js';
import { apa } from './casa-apa.js';
import { curentul } from './casa-curentul.js';
import { hainaCasei } from './casa-haina.js';
import { mutarea } from './casa-mutarea.js';
import { panourile, seara, masinaElectrica } from './casa-energie.js';
import { ploaiaStransa, plantele, gardul } from './casa-curte.js';
import { caldura } from './casa-caldura.js';
import { oZiAcasa } from './casa-zi.js';
import * as sunet from '../sunet.js';

const PASI = [groapa, fundatia, podeaua, zidurile, stalpii, etajul, acoperisul, ferestrele, apa, curentul, hainaCasei, mutarea, panourile, seara, ploaiaStransa, caldura, plantele, gardul, masinaElectrica, oZiAcasa];

export const porneste = santierul({
  pasi: PASI, gataPana, zid: (runda) => runda > 3,
  // De la mutare, curtea din față are alei și plante: fără pietre și smocuri prin ele.
  liber: (runda) => (runda > 10 ? (z, x) => z < 3 || z > 11 || x < -9 || x > 13 : undefined),
  plus(A) {
    const { facut } = A;
    // Fața casei se deschide sau se închide, ca la o casă de păpuși.
    A.fata = (k, durata = 1.4) => { const u = { k: facut.stat ?? 0 }; facut.stat = k; if (k) facut.inauntru?.(true); sunet.scartie(); gsap.to(u, { k, duration: durata, ease: 'power2.inOut', onUpdate: () => facut.deschide(u.k), onComplete() { if (!k) facut.inauntru?.(false); } }); };
  },
});
