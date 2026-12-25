// Ce se calculează în rundele 10–14 din „Cum merge motorul?”, fără DOM: scânteia, răcirea, uleiul și cutia de viteze.
import { DECALAJE } from './cilindru.js';

// ---- scânteia ----
// Vine puțin înainte ca pistonul să ajungă sus, ca arderea să-l prindă la timp: avansul, în grade.
export const AVANS = 24;
// La oprirea `k` (din 180 în 180 de grade) două pistoane sunt sus: unul a strâns amestecul, celălalt a scos gazele.
export const oprire = (k) => 180 * k - AVANS;
const cuFaza = (k, faza) => DECALAJE[4].findIndex((d) => (((180 * k + d) % 720) + 720) % 720 === faza);
export const laOprire = (k) => ({ plin: cuFaza(k, 360), gol: cuFaza(k, 0) });

// ---- răcirea ----
// Căldura trece din motor în apă, din apă în radiator și din radiator în aer. Temperaturile sunt în °C.
export const AFARA = 20, FIERBE = 105, BINE = 92;
export function creeazaRacirea(motor = 95, radiator = 40) {
  const r = {
    motor, radiator,
    // `apa` și `vant`: 0…1, cât curge apa și cât suflă ventilatorul; `munca`: 1 la ralanti, mai mult cu pedala, 0 oprit.
    pas(s, { apa = 0, vant = 0, munca = 1 } = {}) {
      const parti = Math.max(1, Math.ceil(s * 120)), h = s / parti;
      for (let i = 0; i < parti; i++) {
        const trece = apa * (r.motor - r.radiator);
        r.motor += (19.8 * munca - trece - 0.18 * (r.motor - AFARA)) * h;
        r.radiator += (trece - (0.036 + 0.1 * vant) * (r.radiator - AFARA)) * h;
      }
      return r;
    },
  };
  return r;
}

// ---- uleiul ----
// Pompa e învârtită de motor. Fără ulei nu are ce să împingă: piesele freacă, se încing și motorul se blochează.
export function creeazaUngerea(ulei = 0) {
  const g = {
    ulei, presiune: 0, cald: 0,
    pas(s, n) {
      const vrea = g.ulei > 0.15 ? Math.min(1, n / 700) : 0, uscat = (1 - g.presiune) ** 2;
      g.presiune += (vrea - g.presiune) * Math.min(1, s * 1.4);
      g.cald = Math.max(0, Math.min(1, g.cald + s * (0.27 * (n / 850) * uscat - (0.05 + 0.5 * g.presiune) * g.cald)));
      return g;
    },
    // Cât trag înapoi piesele uscate, în rotații pe minut pe secundă.
    get frecare() { return 2600 * g.cald ** 2; },
    get blocat() { return g.cald >= 1; },
  };
  return g;
}

// ---- cutia de viteze ----
// Dinții roții de pe axul motorului și ai celei de pe axul roții. Suma e mereu 46: cele două axe stau la aceeași distanță.
export const TREPTE = [[13, 33], [20, 26], [28, 18]];
export const raport = (t) => TREPTE[t][1] / TREPTE[t][0];
export const MERS = 2500; // turația pe care o ține motorul, în orice treaptă
const AMBREIAJ = 4600, DEAL = 6200;
// Cât apasă pedala ca să țină turația.
export const pedalaPentru = (n) => Math.max(0, Math.min(1, 0.22 + (MERS - n) / 400));
export function creeazaCutia(motor) {
  const c = {
    v: 0, treapta: null, deal: 0,
    pas(s, gaz) {
      const parti = Math.max(1, Math.ceil(s * 120)), h = s / parti;
      for (let i = 0; i < parti; i++) {
        const k = c.treapta === null ? 0 : raport(c.treapta);
        // Ambreiajul leagă motorul de cutie; peste o anumită forță patinează.
        const trage = k && motor.stare === 'pornit' ? Math.max(-AMBREIAJ, Math.min(AMBREIAJ, 16 * (motor.n - c.v * k))) : 0;
        motor.pas(h, gaz, trage);
        const greu = DEAL * c.deal + (c.v > 0 ? 350 : 0) + 0.15 * c.v;
        c.v = Math.max(-160, c.v + (trage * k - greu) * 0.35 * h);
        // Fără motor, frâna ține roata pe loc.
        if (!k || motor.stare !== 'pornit') c.v *= Math.exp(-5 * h);
        // Prea greu pentru treapta asta: motorul se îneacă.
        if (k && motor.stare === 'pornit' && motor.n < 380) motor.opreste();
      }
      return c;
    },
  };
  return c;
}
// Iepurele aleargă la fel de fiecare dată: mai repede decât a doua treaptă, mai încet decât a treia.
export const IEPURE = 2500;
