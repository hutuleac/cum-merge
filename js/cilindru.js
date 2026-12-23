// Motorul cu un cilindru, fără DOM. Unghiul manivelei e în grade; 0 = pistonul sus.
const RAD = Math.PI / 180;

// Cât de sus față de axul manivelei e bolțul pistonului, la manivela r și biela l.
export const inaltimePiston = (unghi, r, l) => r * Math.cos(unghi * RAD) + Math.sqrt(l * l - (r * Math.sin(unghi * RAD)) ** 2);

// Patru timpi în două ture: 0 trage aer și benzină, 1 strânge, 2 scânteie, 3 scoate fumul.
export const timp = (unghi) => Math.floor((((unghi % 720) + 720) % 720) / 180);

// Cât s-a rotit degetul între două unghiuri, pe drumul scurt.
export const rotit = (de, la) => ((((la - de + 180) % 360) + 360) % 360) - 180;

export const unghiDeget = (p, c) => Math.atan2(p.x - c.x, c.y - p.y) / RAD;
