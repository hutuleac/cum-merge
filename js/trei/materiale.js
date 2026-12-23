// Detaliul suprafețelor: o textură cenușie care doar închide sau deschide culoarea materialului.
// Se așază după poziția din spațiu, privită din trei părți, deci nu cere coordonate pe nicio formă.
import * as T from '../../lib/three.min.js';

const FEL = ['pamant', 'iarba', 'beton', 'tencuiala'], tex = Object.fromEntries(FEL.map((f) => [f, { value: null }]));
export async function incarcaTexturile() {
  const l = new T.TextureLoader();
  await Promise.all(FEL.map(async (f) => { tex[f].value ??= Object.assign(await l.loadAsync(`texturi/${f}.jpg`), { wrapS: 1000, wrapT: 1000, anisotropy: 4 }); }));
}
const MIJLOC = '0.627'; // cenușiul din textură care nu schimbă nimic
const VARF = '#include <common>\nvarying vec3 vLoc; varying vec3 vFata;', ASAZA = '#include <begin_vertex>\nvLoc = position; vFata = normal;';
const DIN_TREI = `float din3(sampler2D t, float s) { vec3 w = pow(abs(normalize(vFata)), vec3(4.)); w /= w.x + w.y + w.z; return texture2D(t, vLoc.zy * s).r * w.x + texture2D(t, vLoc.xz * s).r * w.y + texture2D(t, vLoc.xy * s).r * w.z; }`;

function pe(m, cheie, uniforme, cap, culoare, varf = '') {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforme);
    s.vertexShader = s.vertexShader.replace('#include <common>', `${VARF}\nuniform float uTimp;`).replace('#include <begin_vertex>', `${ASAZA}\n${varf}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLoc; varying vec3 vFata;\n${cap}`).replace('#include <color_fragment>', `#include <color_fragment>\n${culoare}`);
  };
  m.customProgramCacheKey = () => cheie;
  // Copia unui material ține minte și detaliul.
  m.clone = () => pe(new T.MeshStandardMaterial().copy(m), cheie, uniforme, cap, culoare, varf);
  return m;
}
export const ceas = { value: 0 };
// Culorile din fișierele utilajelor sunt spălăcite; le aducem mai pline.
export function maiViu(m) {
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = max(vec3(0.), mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, 1.55)) * .94;'); };
  m.customProgramCacheKey = () => 'viu';
}
export const detaliu = (m, fel, scara, tare) => pe(m, 'detaliu', { uTimp: ceas, tDet: tex[fel], uScara: { value: scara }, uTare: { value: tare } }, `uniform sampler2D tDet; uniform float uScara, uTare;\n${DIN_TREI}`, `diffuseColor.rgb *= max(0.2, 1. + (din3(tDet, uScara) / ${MIJLOC} - 1.) * uTare);`);

// Plasa de fațadă: carouri albastre peste un strat subțire de adeziv.
export const carouri = (color) => pe(new T.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0 }), 'carouri', { uTimp: ceas, tDet: tex.tencuiala }, `uniform sampler2D tDet;\n${DIN_TREI}`,
  `vec2 q = abs(fract(vLoc.xy * 4.5) - .5); vec2 w = fwidth(vLoc.xy * 4.5); float l = max(smoothstep(.43 - w.x, .43 + w.x, q.x), smoothstep(.43 - w.y, .43 + w.y, q.y)); diffuseColor.rgb = mix(diffuseColor.rgb * (din3(tDet, 1.2) / ${MIJLOC}), vec3(.06, .22, .6), l * .8);`);

// Frunzișul: mai închis jos, cu pete ca de frunze, și se leagănă încet în vânt.
export const frunzis = (color) => pe(new T.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0 }), 'frunzis', { uTimp: ceas, tDet: tex.iarba }, `uniform sampler2D tDet;\n${DIN_TREI}`,
  `diffuseColor.rgb *= (0.45 + 0.75 * (din3(tDet, 0.33) / ${MIJLOC})) * mix(0.62, 1.12, clamp(vFata.y * 0.5 + 0.5, 0., 1.));`,
  `float leg = max(0., position.y - .15); transformed.x += sin(uTimp * 1.3 + position.x * .35 + position.z * .2) * leg * .018; transformed.z += cos(uTimp * 1.05 + position.x * .3) * leg * .01;`);

// Terenul: pământ în jurul șantierului, iarbă în rest, cu margine neregulată. `iarba` (0…1) o aduce până la casă; `casa` (0…1) e umbra de la baza ei.
export const camp = { iarba: { value: 0 }, casa: { value: 0 } };
export const terenul = () => pe(new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0 }), 'teren', { uTimp: ceas, tP: tex.pamant, tI: tex.iarba, uIarba: camp.iarba, uCasa: camp.casa },
  `uniform sampler2D tP, tI; uniform float uIarba, uCasa;
float cutia(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }`,
  `vec2 p = vLoc.xz; float jos = texture2D(tP, p * .11).r, mare = texture2D(tI, p * .035).r, mic = texture2D(tI, p * .42).r, val = sin(p.x * .7 + p.y * .4) * .5 + sin(p.y * .9 - p.x * .3) * .5;
float d = cutia(p, vec2(12.2, 9.2), 3.) + (mare - .6) * 5. + val * .8 + (mic - .6) * 2.2;
float pam = texture2D(tP, p * .55).r / ${MIJLOC};
vec3 sol = mix(vec3(.225, .118, .058), vec3(.33, .19, .1), smoothstep(.5, .78, mare)) * (.4 + .6 * pam * pam) * mix(.75, 1.2, jos);
// Urmele camioanelor, pe unde vin cu betonul.
for (int i = 0; i < 2; i++) { float z = i == 0 ? -6.1 : -1.2, u = abs(abs(p.y - z) - .82); float b = smoothstep(.34, .2, u) * (i == 0 ? 1. : smoothstep(5., 7., p.x)); sol *= 1. - b * (.14 + .1 * step(.5, fract(p.x * 2.6 + u))); }
vec3 verde = mix(vec3(.105, .225, .038), vec3(.19, .31, .06), smoothstep(.45, .8, mare + val * .08)) * (.3 + .7 * mic / ${MIJLOC} * texture2D(tI, p * 1.1).r / ${MIJLOC});
float raza = uIarba * 15.;
float g = max(smoothstep(-.35, .35, d), smoothstep(-.4, .4, raza - 15. - d + (mic - .6) * 2.));
vec3 c = mix(sol, verde, clamp(g, 0., 1.));
c *= 1. - uCasa * .34 * (1. - smoothstep(-.2, 2.2, cutia(p, vec2(3.65, 2.65), .1)));
diffuseColor.rgb = c;`);
