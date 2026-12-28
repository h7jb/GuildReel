import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const load = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const { version } = JSON.parse(load('package.json'));
const inline =
  load('src/engine.js').replace(/^export /gm, '') +
  '\n' +
  load('studio/app.js').replace('/*VERSION*/', version);
const page = load('studio/index.html')
  .replace('/*STYLE*/', () => load('studio/style.css'))
  .replace('/*SCRIPT*/', () => "'use strict';\n" + inline);
mkdirSync(new URL('../docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('../docs/reels.html', import.meta.url), page);
const simulator = [
  load('src/guild.js').replace(/^export /gm, ''),
  load('src/inbox.js')
    .replace(/^import .*;$/gm, '')
    .replace(/^export /gm, ''),
  load('web/controls.js'),
  load('web/desktop.js'),
  load('web/appearance.js'),
  load('web/rich.js'),
  load('web/simulator.js')
].join('\n');
writeFileSync(
  new URL('../docs/index.html', import.meta.url),
  load('web/simulator.html')
    .replace('/*CSS*/', () => load('web/simulator.css') + '\n' + load('web/desktop.css'))
    .replace('/*SOURCE*/', () => "'use strict';\n" + simulator)
);
