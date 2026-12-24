// „Construim un bloc”: fiecare rundă e o etapă, pe același șantier ca la casă.
import { santierul } from './etape.js';
import { blocPana } from './bloc-straturi.js';
import { groapaAdanca, fundatiaMare, macaraua } from './bloc-jos.js';
import { primulEtaj, etajele } from './bloc-etaje.js';
import { peretii } from './bloc-ziduri.js';
import { liftul, vecinii } from './bloc-lift.js';
import { apaSiLumina } from './bloc-coloana.js';
import { fatadele } from './bloc-fatada.js';
import { ADANC } from '../bloc.js';

export const porneste = santierul({ pasi: [groapaAdanca, fundatiaMare, macaraua, primulEtaj, etajele, peretii, liftul, apaSiLumina, fatadele, vecinii], gataPana: blocPana, adanc: ADANC });
