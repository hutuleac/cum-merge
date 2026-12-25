// „Roți duble”, rundele 9–16: perechi din roți libere, numărat câte două, osii duble, împărțit egal. Fără DOM.
import { amesteca } from './logica.js';
const ROSU = '#e2402f', ALBASTRU = '#2f7fc1', VERDE = '#2f9e58', PORTOCALIU = '#ef7d22', MOV = '#7b4fa3';
const dubla = (x) => ({ x, dubla: true }), simpla = (x) => ({ x }), fata = (x) => ({ x, vireaza: true });
const vehicul = (id, lung, osii, marfa, culoare) => ({ id, lung, osii, marfa, culoare });

// 9–10: un număr fără soț de roți.
export const catePerechi = (roti) => Math.floor(roti / 2);
// Unde merge a k-a roată: întâi se termină perechea începută.
export const locInPereche = (k) => ({ pereche: Math.floor(k / 2), jos: k % 2 === 1 });

// 11–12: osie cu osie; o osie simplă e o pereche (stânga și dreapta), una dublă are două perechi.
// `roti`: unde stau cele două roți, ca să le putem număra și una câte una.
export const perechile = (v) => [...v.osii].sort((a, b) => b.x - a.x).flatMap((o) => (o.dubla
  ? [130, -130].map((y) => ({ x: o.x, y, roti: [{ x: o.x, y: y - 25 }, { x: o.x, y: y + 25 }] }))
  : [{ x: o.x, y: 105, simpla: true, roti: [{ x: o.x, y: 105, vireaza: o.vireaza }, { x: o.x, y: -105, vireaza: o.vireaza }] }]));
// Ce număr vine: cel bun, cel de după (numărat câte unu) și încă unul apropiat. Niciodată peste 16.
export function urmatoarele(n, rnd = Math.random) {
  const altele = [n - 3, n + 1, n + 2].filter((x) => x <= 16);
  return amesteca([n, n - 1, altele[Math.floor(rnd() * altele.length)]], rnd);
}

// 13–14: toate osiile au câte două roți; se știe totalul (la prima, `intai` numărăm ce se vede), iar câteva mai primesc încă două.
export const OPTIUNI_DUBLE = [1, 2, 3];
export const cuDuble = (osii, d) => osii * 2 + d * 2;
// Dublele se pun din spate în față: cea din față, care virează, rămâne simplă cât se poate.
export const osiiDuble = (v, d) => [...v.osii].sort((a, b) => a.x - b.x).slice(0, d);

// 15–16: 12 roți sunt șase osii; pe fiecare camion încap patru, deci se poate împărți și strâmb.
export const OSII = 6, INCAP = 4;
// Întâi osia din față, apoi cele din spate: și cu două, și cu trei, camionul arată ca unul adevărat.
export const LOCURI = [235, -240, -110, 20];
export const egal = (pe) => pe.every((n) => n === pe[0]);

export const PERECHI = [
  { fel: 'grupeaza', variante: [7, 5] },
  { fel: 'grupeaza', variante: [9, 11] },
  { fel: 'doi', intreaba: [10, 14], variante: [
    vehicul('camion-doi-14', 960, [fata(365), dubla(-90), dubla(-230), dubla(-370)], 'nisip', ROSU),
    vehicul('camion-doi-14b', 960, [fata(365), dubla(-90), dubla(-230), dubla(-370)], 'busteni', VERDE),
    vehicul('platforma-doi-14', 1000, [simpla(20), dubla(-120), dubla(-260), dubla(-400)], 'racheta')] },
  { fel: 'doi', intreaba: [8, 12, 16], variante: [
    vehicul('platforma-doi-16', 1000, [dubla(20), dubla(-120), dubla(-260), dubla(-400)], 'tevi'),
    vehicul('camion-doi-16', 1000, [fata(385), fata(250), dubla(-110), dubla(-245), dubla(-380)], 'cutie', PORTOCALIU),
    vehicul('platforma-doi-16b', 1000, [dubla(20), dubla(-120), dubla(-260), dubla(-400)], 'masina')] },
  { fel: 'duble', intai: true, variante: [
    { total: 10, v: vehicul('camion-osii-3', 840, [fata(305), simpla(-170), simpla(-310)], 'busteni', ALBASTRU) },
    { total: 8, v: vehicul('camion-osii-3b', 840, [fata(305), simpla(-170), simpla(-310)], 'cutie', MOV) },
    { total: 12, v: vehicul('platforma-osii-3', 900, [simpla(-80), simpla(-220), simpla(-360)], 'lazi') }] },
  { fel: 'duble', variante: [
    { total: 12, v: vehicul('camion-osii-4', 960, [fata(365), simpla(-90), simpla(-230), simpla(-370)], 'malaxor', VERDE) },
    { total: 10, v: vehicul('platforma-osii-4', 1000, [simpla(20), simpla(-120), simpla(-260), simpla(-400)], 'excavator') },
    { total: 14, v: vehicul('camion-osii-4b', 960, [fata(365), simpla(-90), simpla(-230), simpla(-370)], 'tevi', ROSU) }] },
  { fel: 'imparte', camioane: 2, variante: [[ROSU, ALBASTRU, 'cutie'], [VERDE, PORTOCALIU, 'nisip'], [MOV, VERDE, 'busteni']] },
  { fel: 'imparte', camioane: 3, variante: [[PORTOCALIU, MOV, ALBASTRU, 'busteni'], [ROSU, VERDE, ALBASTRU, 'nisip'], [VERDE, PORTOCALIU, MOV, 'cutie']] },
];
