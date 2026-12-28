// Pass directories containing one installed SDK and a copy of transport-bot.cjs.
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { studio } from '../runtime/server.js';

async function probe(dir) {
  const host = await studio();
  let snapshot;
  async function call(name, body = {}) {
    const response = await fetch(host.origin + '/' + name, {
      method: 'POST',
      headers: { 'x-guildreel': host.key },
      body: JSON.stringify(body)
    });
    snapshot = await response.json();
    if (!response.ok) throw Error(snapshot.message);
    return snapshot.data;
  }
  try {
    await call('start', {
      trusted: true,
      dir: resolve(dir),
      entry: process.env.PROBE_ENTRY || 'transport-bot.cjs'
    });
    let sent = false;
    for (let i = 0; i < 300; i++) {
      const s = await call('snapshot');
      if (snapshot.status === 'exited') break;
      if (!sent && s.logs.includes('Client ready')) {
        await call('input', {
          epoch: snapshot.epoch,
          action: {
            kind: 'send',
            uid: s.members[0].user.id,
            cid: s.channels[0].id,
            value: '!ping'
          }
        });
        sent = true;
      }
      if (s.messages.some((m) => m.author.bot && m.content === 'pong')) {
        console.log(
          'OK',
          process.version,
          dir,
          s.logs.find((l) => l.startsWith('Using '))
        );
        return;
      }
      await delay(100);
    }
    throw Error('No pong');
  } catch (error) {
    console.error(dir, error.message, snapshot?.data?.logs);
    process.exitCode = 1;
  } finally {
    host.close();
  }
}
const folders = process.argv.slice(2);
if (!folders.length) throw Error('Pass at least one SDK fixture directory');
for (const folder of folders) await probe(folder);
