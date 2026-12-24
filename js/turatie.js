// Motorul turbo cu patru cilindri, fără DOM și fără three.js: demaror, ralanti, pedală, limitator, turbină.
export const RALANTI = 850, LIMITA = 6500; // rotații pe minut
const DEMAROR = 230, TUSE = 0.75, PRINDE = 1.35, RENUNTA = 2.2; // secunde de la START

// Măsurile din scenă: manivela, biela, capul pistonului, scaunul și grosimea supapei.
export const M4 = { r: 0.2, l: 0.62, cap: 0.14, scaun: 1.03, disc: 0.018, pas: 0.66, raza: 0.25 };

// Cama: un cerc de bază și un vârf rotunjit; `ridicare` = cât împinge o supapă plată, la unghiul (rad) față de vârf.
export const CAMA = { baza: 0.07, varf: 0.03, brat: 0.115 };
export const ridicare = (a) => Math.max(0, CAMA.brat * Math.cos(a) + CAMA.varf - CAMA.baza);
// Axul cu came face o tură la două ale arborelui. Admisia e deschisă cel mai mult la 110° după punctul de sus, evacuarea la 110° înainte.
const VARF = { trage: 110, scoate: 610 };
export const unghiCama = (u, fel) => (((u - VARF[fel]) / 2) * Math.PI) / 180;

// La 6500 rot/min arborele ar face 650° pe cadru. Pe ecran merge mai încet, dar tot mai repede odată cu turația.
export const peEcran = (n) => 2400 * Math.pow(Math.max(0, n) / LIMITA, 0.6);

export function creeazaMotorul() {
  let t = 0, clapeta = 0, taiat = false;
  const m = {
    stare: 'oprit', n: 0, turbo: 0, gaze: 0, plin: 0, taie: false,
    lipsa: null, // 'aer', 'benzina' sau 'scanteie': fără oricare din ele nu arde nimic
    start() { if (m.stare === 'oprit') { m.stare = 'demaror'; t = 0; } },
    opreste() { m.stare = 'oprit'; },
    // Direct la ralanti, când runda începe cu motorul pornit.
    laRalanti() { m.stare = 'pornit'; m.n = RALANTI; },
    // `gaz` = pedala, 0…1; `sarcina` = cât îl trage înapoi roata, în rotații pe minut pe secundă.
    pas(s, gaz = 0, sarcina = 0) {
      const parti = Math.max(1, Math.ceil(s * 120));
      for (let i = 0; i < parti; i++) mic(s / parti, gaz, sarcina);
      return m;
    },
  };
  function mic(h, gaz, sarcina) {
    t += h;
    clapeta += (gaz - clapeta) * Math.min(1, h / 0.07);
    const frecare = m.n > 0 ? 500 + 0.35 * m.n : 0;
    if (m.stare === 'pornit' && m.lipsa) {
      m.plin = 0;
      m.n = Math.max(0, m.n - (frecare + 200) * h);
      if (m.n < 300) m.stare = 'oprit';
    } else if (m.stare === 'pornit') {
      // Peste limită, calculatorul taie benzina până scade puțin.
      if (m.n > LIMITA) taiat = true; else if (m.n < LIMITA - 220) taiat = false;
      // Cât aer lasă clapeta; la turație mare, același aer se împarte la mai multe curse.
      const ralanti = Math.max(0, Math.min(0.07, 0.019 + (RALANTI - m.n) * 0.0003)), aer = ralanti + 0.6 * Math.pow(clapeta, 1.5);
      m.plin = Math.min(1, aer / Math.max(0.05, m.n / LIMITA));
      m.n += (taiat ? 0 : 5200 * m.plin * (0.85 + 0.35 * m.turbo)) * h - (frecare + sarcina) * h;
    } else if (m.stare === 'demaror') {
      m.plin = 0;
      // Fiecare compresie îl îngreunează puțin.
      const tinta = DEMAROR * (1 + 0.22 * Math.sin(t * 21));
      m.n += (tinta - m.n) * Math.min(1, h * 7);
      if (t > TUSE && t - h <= TUSE && !m.lipsa) { m.n = 520; m.plin = 0.5; }
      if (m.lipsa) { if (t > RENUNTA) m.stare = 'oprit'; } else if (t > PRINDE) { m.stare = 'pornit'; m.n = 1500; }
    } else { m.plin = 0; m.n = Math.max(0, m.n - (frecare + 200) * h); }
    m.taie = taiat && m.stare === 'pornit';
    const curg = m.plin * (m.n / LIMITA) * (m.taie ? 0.3 : 1);
    m.gaze += (curg - m.gaze) * Math.min(1, h / 0.12);
    // Turbina e grea față de gazele care o împing: pornește și se oprește mai târziu decât motorul.
    const tinta = Math.min(1, m.gaze * 2.2);
    m.turbo += (tinta - m.turbo) * Math.min(1, h * 0.6);
  }
  return m;
}

// Roata legată de motor printr-o cutie automată: motorul o trage după el, dar o lasă să stea când frânezi.
// `v` = turația roții, în aceleași unități cu a motorului; `cald` = discul, 0…1.
export function creeazaRoata(motor) {
  const r = {
    v: 0, cald: 0,
    pas(s, gaz = 0, frana = 0) {
      // Ca la mașinile de azi: când calci frâna, accelerația nu mai contează.
      if (frana > 0.1) gaz = 0;
      const parti = Math.max(1, Math.ceil(s * 120)), h = s / parti;
      for (let i = 0; i < parti; i++) {
        const trage = motor.stare === 'pornit' ? 1.5 * Math.max(0, motor.n - r.v) * (motor.n / LIMITA) ** 1.5 : 0;
        motor.pas(h, gaz, trage * 0.45);
        const freaca = 3200 * frana * h, inainte = r.v;
        r.v = Math.max(0, r.v + (trage - 60 - 0.05 * r.v) * h - freaca);
        // Frâna schimbă mișcarea în căldură: câtă viteză ia, atât se încălzește discul.
        const luat = frana > 0 ? Math.min(freaca, inainte) * (inainte / LIMITA) : 0;
        r.cald = Math.min(1, Math.max(0, r.cald + luat / 1900 - 0.12 * r.cald * h));
      }
      return r;
    },
  };
  return r;
}
