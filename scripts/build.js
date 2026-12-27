import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const load = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const inline = load('src/engine.js').replace(/^export /gm, '') + '\n' + load('studio/app.js');
const page = load('studio/index.html')
  .replace('/*STYLE*/', () => load('studio/style.css'))
  .replace('/*SCRIPT*/', () => "'use strict';\n" + inline);
mkdirSync(new URL('../docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('../docs/index.html', import.meta.url), page);
