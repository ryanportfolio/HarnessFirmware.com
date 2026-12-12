// Make a standalone review copy for offline playback and sandboxed HTML previews.
// Run from the repository root: node docs/review-film/pack.mjs .tmp/review.html
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const site = resolve(here, '../../site');
const read = path => readFileSync(path, 'utf8');
const target = process.argv[2];
if (!target) throw new Error('Supply an output HTML path');
const notices = [];
const fonts = read(resolve(site, 'fonts.css')).split('/* font-display:optional:')[0]
  .replaceAll('font-display:optional', 'font-display:block')
  .replace(/url\("(\/assets\/fonts\/([^/]+)\/[^"/]+\.woff2)"\)/g, (_, file, family) => {
    const license = family === 'lineal' ? 'LICENSE.txt' : 'OFL.txt';
    notices.push(read(resolve(site, 'assets/fonts', family, license)));
    return `url("data:font/woff2;base64,${readFileSync(site + file).toString('base64')}")`;
  });
if (notices.length !== 4) throw new Error('Check font sources in site/fonts.css');
const bundle = await build({
  entryPoints: [resolve(here, 'player.js')], bundle: true, write: false,
  format: 'iife', minify: true, target: 'es2020',
});
const html = read(resolve(here, 'index.html'))
  .replace('<link rel="stylesheet" href="../../site/fonts.css">', () => `<style>${fonts}</style>`)
  .replace('<script type="module" src="player.js"></script>', () => `<script>${bundle.outputFiles[0].text}</script>`)
  .replace('</body>', () => `<script type="text/plain" id="font-licenses">${notices.join('\n')}</script></body>`);
if (!html.includes(bundle.outputFiles[0].text) || !html.includes('data:font/woff2')) throw new Error('Unpacked dependencies');
writeFileSync(target, html);
