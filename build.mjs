import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
const result = await build({
  entryPoints: ['demo.tsx'], bundle: true, minify: true, write: false,
  jsx: 'automatic', target: 'es2022', legalComments: 'inline',
  define: {'process.env.NODE_ENV': '"production"'}
});
const notices = await readFile('THIRD_PARTY_NOTICES.txt', 'utf8');
const html = await readFile('demo.html', 'utf8');
await writeFile('index.html', html.replace('/*SCRIPT*/', () => '/*! ' + notices + ' */\n' + result.outputFiles[0].text));
