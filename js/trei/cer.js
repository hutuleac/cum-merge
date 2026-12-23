// Cerul de afară: culorile zilei, soarele, norii, dealurile. `vreme(id)` trece lin de la o stare la alta.
import * as T from '../../lib/three.min.js';

const C = (c) => new T.Color(c);
// sus / jos: cerul la zenit și la orizont; mediu: cât luminează cerul din toate părțile.
const VREME = {
  zi: { sus: '#3f94d8', jos: '#cfe8f3', soare: '#ffe3b5', tare: 3.1, mediu: 0.72, umbra: '#7d8f5a', plin: 0.35, nori: '#ffffff' },
  ploaie: { sus: '#5c7183', jos: '#a3b3bb', soare: '#dbe6ee', tare: 1.1, mediu: 0.55, umbra: '#56604f', plin: 0.4, nori: '#8d99a3' },
  frig: { sus: '#7fa3c4', jos: '#dde7ee', soare: '#e8efff', tare: 1.9, mediu: 0.6, umbra: '#8a93a0', plin: 0.4, nori: '#eef3f7' },
  amurg: { sus: '#2c3f78', jos: '#f0a070', soare: '#ff9a58', tare: 1.3, mediu: 0.3, umbra: '#4a4258', plin: 0.3, nori: '#e9a9a0' },
  noapte: { sus: '#0d1738', jos: '#33497a', soare: '#8fa9e8', tare: 0.55, mediu: 0.16, umbra: '#1d2438', plin: 0.22, nori: '#47557f' },
};
const CULORI = ['sus', 'jos', 'soare', 'umbra', 'nori'], NUMERE = ['tare', 'mediu', 'plin'];

const VARF = 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FRAG = `uniform vec3 sus, jos; varying vec3 vD;
void main(){ float h = normalize(vD).y; vec3 c = mix(jos, sus, pow(clamp(h * 1.5, 0., 1.), .62)); c = mix(c, jos * .8, smoothstep(0., -.25, h)); gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
}`;
const bolta = (u, raza) => new T.Mesh(new T.SphereGeometry(raza, 32, 20), new T.ShaderMaterial({ uniforms: u, vertexShader: VARF, fragmentShader: FRAG, side: 1, depthWrite: false, toneMapped: false }));

// Ce oglindesc și cât primesc umbrele: cer deschis sus, iarbă jos.
export function mediuAfara(randare) {
  const s = new T.Scene(), p = new T.PMREMGenerator(randare);
  s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: 1, vertexShader: VARF, fragmentShader: 'varying vec3 vD; void main(){ float h = normalize(vD).y; gl_FragColor = vec4(h > 0. ? mix(vec3(.95,1.,1.02), vec3(.34,.6,.95), pow(h,.6)) : mix(vec3(.5,.5,.38), vec3(.22,.24,.13), min(1., -h * 3.)), 1.); }' })));
  const t = p.fromScene(s, 0.02).texture;
  p.dispose();
  return t;
}

export function creeazaCerul({ scena, soare, plin }) {
  const acum = {}, u = { sus: { value: C('#fff') }, jos: { value: C('#fff') } }, cer = bolta(u, 170), nori = new T.MeshStandardMaterial({ color: '#fff', roughness: 1, metalness: 0, emissive: '#fff', emissiveIntensity: 0.25, fog: false }), grup = new T.Group();
  cer.renderOrder = -2;
  scena.fog = new T.Fog('#fff', 38, 170);
  let s = 11;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647, bile = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), nori, 45), m = new T.Matrix4(), q = new T.Quaternion();
  for (let i = 0; i < 9; i++) { const x = -78 + i * 19 + r() * 7, y = 19 + r() * 13, z = -82 - r() * 26; for (let k = 0; k < 5; k++) { const e = 2.1 + r() * 2.2 - Math.abs(k - 2) * 0.7; m.compose(new T.Vector3(x + (k - 2) * 3, y + e * 0.35, z + r() * 2), q, new T.Vector3(e * 1.35, e * 0.8, e)); bile.setMatrixAt(i * 5 + k, m); } }
  bile.frustumCulled = false;
  grup.add(bile);
  scena.add(cer, grup);

  function pune() {
    u.sus.value.copy(acum.sus); u.jos.value.copy(acum.jos);
    scena.fog.color.copy(acum.jos);
    nori.color.copy(acum.nori); nori.emissive.copy(acum.nori);
    soare.color.copy(acum.soare); soare.intensity = acum.tare;
    plin.groundColor.copy(acum.umbra); plin.color.copy(acum.jos); plin.intensity = acum.plin;
    scena.environmentIntensity = acum.mediu;
  }
  function vreme(id, durata = 0) {
    const v = VREME[id], din = { ...acum }, k = { t: 0 };
    CULORI.forEach((c) => { din[c] = acum[c]?.clone(); });
    const la = (t) => { CULORI.forEach((c) => { acum[c] = din[c] ? din[c].clone().lerp(C(v[c]), t) : C(v[c]); }); NUMERE.forEach((c) => { acum[c] = din[c] === undefined ? v[c] : din[c] + (v[c] - din[c]) * t; }); pune(); };
    if (!durata) la(1); else gsap.to(k, { t: 1, duration: durata, ease: 'sine.inOut', onUpdate: () => la(k.t) });
  }
  vreme('zi');
  return { vreme, cadru(timp) { grup.position.x = ((timp * 0.35 + 60) % 120) - 60; } };
}
