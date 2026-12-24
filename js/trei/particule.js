// Ce zboară pe șantier: bulgări, stropi, praf, scântei și șuvoiul de beton. Fiecare fel e un singur desen pentru placa video.
import * as T from '../../lib/three.min.js';

const NEVAZUT = new T.Matrix4().makeScale(0, 0, 0), SUS = new T.Vector3(0, 1, 0);
const intamplare = (k) => (Math.random() - 0.5) * k;

// Praful: puncte moi, care cresc și se sting.
// `fum`: rotocoale neregulate, ca fumul din țeavă, în loc de puncte netede.
export function creeazaPraful(scena, cate = 160, { fum = false } = {}) {
  const g = new T.BufferGeometry(), loc = new Float32Array(cate * 3), cul = new Float32Array(cate * 4), mar = new Float32Array(cate), lista = Array.from({ length: cate }, () => ({ t: 1, d: 1, v: new T.Vector3(), a: 0, m: 0 })), c = new T.Color();
  g.setAttribute('position', new T.BufferAttribute(loc, 3)); g.setAttribute('cul', new T.BufferAttribute(cul, 4)); g.setAttribute('mar', new T.BufferAttribute(mar, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 800 } },
    vertexShader: 'attribute vec4 cul; attribute float mar; uniform float h; varying vec4 vC; varying float vS; void main(){ vS = float(gl_VertexID) * 7.31; vC = cul; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = mar * h * projectionMatrix[1][1] / -p.z; }',
    fragmentShader: `${fum ? '#define FUM' : ''}
varying vec4 vC; varying float vS;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float nor(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC.rgb, vC.a * pow(max(0., 1. - d), 1.4));
#ifdef FUM
vec2 q = gl_PointCoord * 3.2 + vS; float z = nor(q) * .62 + nor(q * 2.3) * .38; gl_FragColor = vec4(vC.rgb * (.62 + .6 * z), vC.a * smoothstep(1., .25, d) * smoothstep(.22, .72, z));
#endif
#include <colorspace_fragment>
}` });
  // `Points` nu cere alt material decât cel de mai sus.
  const o = new T.Points(g, m);
  o.frustumCulled = false; o.renderOrder = 3;
  scena.add(o);
  let rand = 0, vii = 0;
  return {
    pune(de, { cat = 10, raza = 0.6, marime = 0.9, culoare = '#a88968', tare = 0.5, sus = 0.7, durata = 1, iute = 1, spre = null } = {}) {
      c.set(culoare);
      for (let i = 0; i < cat; i++) {
        const k = rand++ % cate, p = lista[k], u = Math.random() * 6.28, d = Math.sqrt(Math.random()) * raza;
        p.t = 0; p.d = durata * (0.7 + Math.random() * 0.6); p.a = tare; p.m = marime * (0.6 + Math.random() * 0.7);
        p.v.set(Math.cos(u) * iute, sus * (0.4 + Math.random()), Math.sin(u) * iute);
        if (spre) p.v.add(spre); // suflat într-o parte, ca fumul din țeavă
        loc.set([de.x + Math.cos(u) * d, de.y + Math.random() * 0.12, de.z + Math.sin(u) * d], k * 3);
        cul.set([c.r, c.g, c.b, 0], k * 4);
      }
      vii = 1.5 * durata;
    },
    cadru(s) {
      if (vii <= 0) return;
      vii -= s;
      m.uniforms.h.value = innerHeight * Math.min(devicePixelRatio, 2) * 0.5;
      lista.forEach((p, k) => {
        if (p.t >= 1) { cul[k * 4 + 3] = 0; return; }
        p.t = Math.min(1, p.t + s / p.d);
        const f = Math.exp((fum ? -1.1 : -3) * s);
        p.v.multiplyScalar(f);
        for (let i = 0; i < 3; i++) loc[k * 3 + i] += p.v.getComponent(i) * s;
        mar[k] = p.m * (fum ? 0.22 + 0.95 * p.t : 0.35 + 0.65 * Math.sqrt(p.t));
        cul[k * 4 + 3] = p.a * Math.min(1, p.t * (fum ? 40 : 8)) * (1 - p.t);
      });
      for (const a of ['position', 'cul', 'mar']) g.attributes[a].needsUpdate = true;
    },
  };
}

export function creeazaBucati(scena, cate = 60, umbra = true, apa = null) {
  const tare = new T.InstancedMesh(new T.IcosahedronGeometry(0.13, 0), new T.MeshStandardMaterial({ color: '#fff', roughness: 0.95, metalness: 0 }), cate), moale = new T.InstancedMesh(new T.SphereGeometry(0.085, 8, 6), apa ?? new T.MeshStandardMaterial({ color: '#7cc8f6', roughness: 0.08, metalness: 0, transparent: true, opacity: 0.85 }), cate);
  for (const o of [tare, moale]) { o.frustumCulled = false; o.castShadow = umbra; for (let i = 0; i < cate; i++) o.setMatrixAt(i, NEVAZUT); scena.add(o); }
  moale.castShadow = false;
  tare.setColorAt(0, new T.Color('#fff'));
  const praf = creeazaPraful(scena), zboruri = [[], []], m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), din = new T.Vector3(), dir = new T.Vector3(), s = new T.Vector3(), e = new T.Euler();
  let rand = 0;
  return {
    // Una zboară de la `de` la `la`, în arc de înălțime `arc`. Apa se lungește după viteză.
    arunca(mat, de, la, { arc = 0.4, durata = 0.5, marime = 1, risipa = 0.5 } = {}) {
      const lichid = mat.transparent ? 1 : 0, o = lichid ? moale : tare, i = rand++ % cate, u = { t: 0 }, r = marime * (0.7 + Math.random() * 0.6), rot = Math.random() * 6;
      const x0 = de.x, y0 = de.y, z0 = de.z, x = la.x + intamplare(risipa), y = la.y, z = la.z + intamplare(risipa);
      zboruri[lichid][i]?.kill();
      if (!lichid) { o.setColorAt(i, mat.color); o.instanceColor.needsUpdate = true; }
      const la_ = (t, v) => v.set(x0 + (x - x0) * t, y0 + (y - y0) * t * t + arc * 4 * t * (1 - t), z0 + (z - z0) * t);
      zboruri[lichid][i] = gsap.to(u, {
        t: 1, duration: durata, ease: 'none',
        onUpdate() {
          la_(u.t, p);
          if (lichid) { la_(Math.max(0, u.t - 0.04), din); dir.copy(p).sub(din); const v = dir.length() / (0.04 * durata); q.setFromUnitVectors(SUS, v > 0.01 ? dir.normalize() : SUS); s.set(r * 0.8, r * (1 + Math.min(3.4, v * 0.28)), r * 0.8); } else { q.setFromEuler(e.set(rot + u.t * 7, rot, u.t * 5)); s.set(r, r * 0.8, r * 1.1); }
          o.setMatrixAt(i, m.compose(p, q, s)); o.instanceMatrix.needsUpdate = true;
        },
        onComplete() { o.setMatrixAt(i, NEVAZUT); o.instanceMatrix.needsUpdate = true; },
      });
    },
    praf: (de, plus) => praf.pune(de, plus),
    scantei: (de, plus) => praf.pune(de, { cat: 22, raza: 0.3, marime: 0.32, culoare: '#ffd24a', tare: 1, sus: 2.6, iute: 3, durata: 0.8, ...plus }),
    cadru: praf.cadru,
  };
}

// Un șuvoi care curge de la `sus` în jos până la `jos`, tremurat ca betonul moale. Vârful coboară când pornește.
export function suvoi(mat, raza = 0.15) {
  const n = 16, g = new T.CylinderGeometry(raza, raza * 0.8, 1, 10, n, true).translate(0, -0.5, 0), p = g.attributes.position, baza = p.array.slice(), o = new T.Mesh(g, mat);
  o.castShadow = true; o.visible = false; o.frustumCulled = false;
  let lung = 0;
  return Object.assign(o, {
    curge(sus, jos, tare, s, timp) {
      const h = sus.y - jos;
      lung = tare > 0 ? Math.min(h, lung + s * 9) : 0;
      o.visible = lung > 0.02;
      if (!o.visible) return;
      o.position.copy(sus);
      for (let i = 0; i < p.count; i++) { const y = baza[i * 3 + 1], f = 1 + 0.2 * Math.sin(y * 13 + timp * 21) + 0.13 * Math.sin(y * 29 + timp * 34), larg = y < -0.94 && lung >= h - 0.01 ? 2 : 1; p.setXYZ(i, baza[i * 3] * f * larg + 0.035 * Math.sin(y * 8 + timp * 15) * -y, y * lung, baza[i * 3 + 2] * f * larg); }
      p.needsUpdate = true;
    },
  });
}
