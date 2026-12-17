import { build } from 'esbuild';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const app = fileURLToPath(new URL('../', import.meta.url));
process.chdir(app);
const html = await readFile('../v2/index.html', 'utf8');
if (html.split('<script>').length !== 2) {
  throw new Error('Expected one inline app script in v2/index.html');
}
await mkdir('www', { recursive: true });
for (const file of ['icon.svg', 'icon-180.png', 'manifest.webmanifest']) {
  await copyFile('../v2/' + file, 'www/' + file);
}
// Use Node's module resolver so esbuild needn't enumerate parent directories
// above the checkout on restricted Windows machines.
const { outputFiles } = await build({
  stdin: { contents: await readFile('src/native.js', 'utf8'), sourcefile: 'src/native.js' },
  plugins: [{
    name: 'node-resolve',
    setup(build) {
      build.onResolve({ filter: /.*/ }, ({ path, importer, namespace }) => ({
        path: createRequire(namespace === 'dep' ? importer : import.meta.url).resolve(path),
        namespace: 'dep',
      }));
      build.onLoad({ filter: /.*/, namespace: 'dep' }, async ({ path }) => ({ contents: await readFile(path) }));
    },
  }],
  write: false,
  bundle: true,
  format: 'iife',
  target: 'ios16',
  minify: true,
});
await writeFile('www/native.js', outputFiles[0].contents);
await writeFile('www/index.html', html.replace('<script>', '<script src="native.js"></script>\n<script>'));
