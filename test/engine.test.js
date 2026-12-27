import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createSession, replay, validateReel, limit } from '../src/engine.js';
import exampleHandler from '../examples/handler.mjs';
const load = (scene) =>
  JSON.parse(readFileSync(new URL('../examples/' + scene + '.json', import.meta.url)));
for (const name of ['support', 'moderation', 'welcome']) {
  test('replay fixture — ' + name, async () => {
    assert.equal(
      (await replay(load(name))).every((row) => row.pass),
      true
    );
  });
}
test('owner can close after another user is denied', async () => {
  const s = createSession('support');
  await s.send('open');
  assert.ok((await s.send('submit', 1, 'stolen')).expect.ephemeral);
  await s.send('submit', 0, 'hello');
  assert.ok((await s.send('close', 1)).expect.ephemeral);
  assert.equal((await s.send('close', 0)).expect.content, 'Ticket closed by Mina.');
  assert.ok((await s.send('close', 0)).expect.ephemeral);
});
test('only one ticket can be active in the test channel', async () => {
  const s = createSession('support');
  await s.send('open');
  await s.send('open', 1);
  await s.send('submit', 1, 'issue');
  assert.ok((await s.send('submit', 0, 'another')).expect.ephemeral);
});
test('confirmation belongs to the original moderator and is single-use', async () => {
  const s = createSession('moderation');
  await s.send('purge', 2, '9');
  assert.ok((await s.send('confirm', 1)).expect.ephemeral);
  assert.equal((await s.send('confirm', 2)).expect.ephemeral, false);
  assert.ok((await s.send('confirm', 2)).expect.ephemeral);
});
test('join and leave clear verification', async () => {
  const s = createSession('welcome');
  await s.send('join');
  await s.send('verify');
  assert.ok((await s.send('verify')).expect.ephemeral);
  await s.send('leave');
  await s.send('join');
  assert.equal((await s.send('verify')).expect.ephemeral, false);
});
test('custom handler receives interaction methods', async () => {
  assert.ok((await replay(load('support'), exampleHandler)).every((r) => r.pass));
});
test('changed behavior is reported even for an ephemeral response', async () => {
  const data = load('support');
  data.steps[3].expect.ephemeral = false;
  const results = await replay(data);
  assert.deepEqual(
    results.map((r) => r.pass),
    [true, true, true, false, true]
  );
});
test('rejects corrupt scenarios, actors, oversized reels and bad numbers', async () => {
  for (const bad of [
    null,
    {},
    { scenario: 'constructor', version: 1, steps: [] },
    { ...load('support'), steps: Array(limit + 1).fill({}) }
  ])
    assert.throws(() => validateReel(bad));
  const session = createSession('moderation');
  for (const num of ['0', '101', '9.5', '-1', '1e2'])
    await assert.rejects(session.send('purge', 2, num));
  await assert.rejects(session.send('confirm', 3));
  await assert.rejects(session.send('verify'));
  assert.equal(session.snapshot().steps.length, 0);
});
test('missing and duplicate responses fail', async () => {
  await assert.rejects(createSession('support', () => {}).send('ticket'), /No response/);
  await assert.rejects(
    createSession('support', (i) => {
      i.reply('a');
      i.reply('b');
    }).send('ticket'),
    /acknowledged/
  );
});
test('snapshots cannot mutate session history', async () => {
  const s = createSession('support');
  await s.send('ticket');
  s.snapshot().steps[0].expect.buttons.pop();
  assert.deepEqual(s.snapshot().steps[0].expect.buttons, ['open']);
});
test('runner works without an install', () => {
  const run = spawnSync(
    process.execPath,
    ['bin/guildreel.js', 'examples/support.json', 'examples/handler.mjs'],
    { encoding: 'utf8' }
  );
  assert.equal(run.status, 0);
  assert.match(run.stdout, /5\/5 matched/);
});

test('a full recording rejects the next step without changing history', async () => {
  const session = createSession('support');
  for (let index = 0; index < limit; index++) await session.send('ticket');
  const before = session.snapshot();
  await assert.rejects(session.send('ticket'), /Reel full/);
  assert.deepEqual(session.snapshot(), before);
});

test('one command at a time preserves replay order', async () => {
  const session = createSession('support');
  const first = session.send('ticket');
  await assert.rejects(session.send('open'), /previous interaction/);
  await first;
  assert.equal(session.snapshot().steps.length, 1);
});
