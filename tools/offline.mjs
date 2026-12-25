// Scrie în sw.js lista fișierelor de salvat și versiunea lor: node tools/offline.mjs
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SINGURE = ['index.html', 'stil.css', 'manifest.webmanifest'];
const DOSARE = {
  icons: /\.png$/, js: /\.js$/, lib: /\.js$/, modele: /\.(glb|webp)$/, poze: /\.webp$/,
  texturi: /\.(jpg|hdr)$/, sunete: /\.(m4a|wav)$/,
};
// din audio/ doar lista replicilor: înregistrările nu sunt în repo
const APARTE = ['audio/replici.json'];

export function socoteste(radacina) {
  const dosar = fileURLToPath(radacina);
  const gasite = Object.entries(DOSARE).flatMap(([d, fel]) =>
    readdirSync(`${dosar}/${d}`, { recursive: true }).filter((f) => fel.test(f)).map((f) => `${d}/${f}`));
  const fisiere = [...SINGURE, ...APARTE, ...gasite].sort();
  const h = createHash('sha256');
  for (const f of fisiere) h.update(f).update(readFileSync(`${dosar}/${f}`));
  return { versiune: h.digest('hex').slice(0, 12), fisiere: ['./', ...fisiere] };
}

export const scrie = (sw, { versiune, fisiere }) => sw
  .replace(/const VERSIUNE = '.*';/, `const VERSIUNE = '${versiune}';`)
  .replace(/const FISIERE = \[[\s\S]*?\];/, `const FISIERE = [\n${fisiere.map((f) => `  '${f}',\n`).join('')}];`);

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const radacina = new URL('..', import.meta.url), sw = new URL('sw.js', radacina);
  writeFileSync(sw, scrie(readFileSync(sw, 'utf8'), socoteste(radacina)));
}
