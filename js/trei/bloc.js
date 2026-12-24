// „Construim un bloc”: fiecare rundă e o etapă, pe același șantier ca la casă.
import { santierul } from './etape.js';
import { blocPana } from './bloc-straturi.js';
import { groapaAdanca, fundatiaMare, macaraua } from './bloc-jos.js';
import { primulEtaj, etajele } from './bloc-etaje.js';
import { ADANC } from '../bloc.js';

export const porneste = santierul({ pasi: [groapaAdanca, fundatiaMare, macaraua, primulEtaj, etajele], gataPana: blocPana, adanc: ADANC });
