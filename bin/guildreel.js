#!/usr/bin/env node
import { readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { replay, actors } from '../src/engine.js';

const [file, handlerFile] = process.argv.slice(2);
try {
  if (!file) throw Error('Usage: guildreel <reel.json> [trusted-handler.mjs]');
  if ((await stat(file)).size > 262144) throw Error('File exceeds 256 KiB');
  const data = JSON.parse(await readFile(file, 'utf8'));
  // Only a separate CLI argument can specify executable code. Reels are data.
  const handler = handlerFile
    ? (await import(pathToFileURL(resolve(handlerFile)).href)).default
    : undefined;
  if (handlerFile && typeof handler !== 'function')
    throw Error('Expected a default function export');
  const checks = await replay(data, handler);
  for (const [n, { action, pass, actual, expected }] of checks.entries()) {
    console.log(pass ? 'PASS' : 'FAIL', n + 1, actors[action.actor].name, action.kind);
    if (!pass) {
      console.error(JSON.stringify({ expected, actual }, null, 2));
      process.exitCode = 1;
    }
  }
  console.log(checks.filter((c) => c.pass).length + '/' + checks.length + ' matched');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
