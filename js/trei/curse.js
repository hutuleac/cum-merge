// Rundele din „Curse”: una e cu frânare, restul sunt curse.
import { RUNDE } from '../curse.js';
import * as cursa from './cursa.js';
import * as frana from './frana.js';

export const porneste = (svg, panza, ajutoare) => (RUNDE[ajutoare.runda].id === 'frana' ? frana : cursa).porneste(svg, panza, ajutoare);
