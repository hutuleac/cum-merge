// Rundele din „Curse”: două sunt cu frânare, una cu ajutoare, restul sunt curse.
import { RUNDE } from '../curse.js';
import * as cursa from './cursa.js';
import * as frana from './frana.js';
import * as nea from './nea.js';
import * as ajutor from './ajutor.js';

const ALTFEL = { frana, nea, ajutor };

export const porneste = (svg, panza, ajutoare) => (ALTFEL[RUNDE[ajutoare.runda].id] ?? cursa).porneste(svg, panza, ajutoare);
