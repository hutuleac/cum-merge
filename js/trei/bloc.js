// „Construim un bloc”: fiecare rundă e o etapă, pe același șantier ca la casă.
import { santierul } from './etape.js';
import { blocPana } from './bloc-straturi.js';
import { groapaAdanca, fundatiaMare, macaraua } from './bloc-jos.js';
import { primulEtaj, etajele } from './bloc-etaje.js';
import { peretii } from './bloc-ziduri.js';
import { liftul, vecinii } from './bloc-lift.js';
import { apaSiLumina } from './bloc-coloana.js';
import { fatadele } from './bloc-fatada.js';
import { scarile } from './bloc-trepte.js';
import { soarele } from './bloc-soare.js';
import { curteaNoua } from './bloc-curte.js';
import { locatarii } from './bloc-locatari.js';
import { norii, pana } from './bloc-energie.js';
import { chemarile, drumurile } from './bloc-chemari.js';
import { parcNou, peLangaStrada } from './bloc-parc.js';
import { oZi } from './bloc-zi.js';
import { ADANC } from '../bloc.js';

export const porneste = santierul({ pasi: [groapaAdanca, fundatiaMare, macaraua, primulEtaj, etajele, peretii, liftul, apaSiLumina, fatadele, vecinii, scarile, soarele, curteaNoua, locatarii, norii, chemarile, drumurile, parcNou, pana, oZi], gataPana: blocPana, adanc: ADANC, liber: (runda) => (runda > 16 ? peLangaStrada : undefined) });
