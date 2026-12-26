// „Ferma noastră”: fiecare rundă e o treabă de la fermă. Ce s-a făcut înainte e deja la locul lui.
import { santierul } from './etape.js';
import { fermaPana } from './ferma-straturi.js';
import { r1, r2, r3, r4 } from './ferma-construit.js';
import { r5, r6, r7, r8 } from './ferma-camp.js';
import { r9, r10, r11, r12, r13 } from './ferma-ingrijit.js';
import { r14 } from './ferma-libera.js';

export const porneste = santierul({ pasi: [r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12, r13, r14], gataPana: fermaPana, curat: true, liber: () => (z, x) => z < -9.6 || z > 12.5 || Math.abs(x) > 11 });
