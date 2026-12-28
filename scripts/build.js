import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const load = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const inline = load('src/engine.js').replace(/^export /gm, '') + '\n' + load('studio/app.js');
const page = load('studio/index.html')
  .replace('/*STYLE*/', () => load('studio/style.css'))
  .replace('/*SCRIPT*/', () => "'use strict';\n" + inline);
mkdirSync(new URL('../docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('../docs/reels.html', import.meta.url), page);
const simulator = load('src/guild.js').replace(/^export /gm, '') + '\n' + load('web/simulator.js');
writeFileSync(
  new URL('../docs/index.html', import.meta.url),
  load('web/simulator.html')
    .replace('/*CSS*/', () => load('web/simulator.css'))
    .replace('/*SOURCE*/', () => "'use strict';\n" + simulator)
);
