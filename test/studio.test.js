import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { guildModel, MOD, APP_ROLE } from '../src/guild.js';
import { protocol, serialize } from '../runtime/protocol.js';
import { decode, project, studio } from '../runtime/server.js';

test('legacy REST and Gateway keep numeric bitfields without losing modern permissions', () => {
  const data = {
    roles: [{ permissions: '9007199254740991' }],
    permission_overwrites: [
      { id: MOD, type: 0, allow: '1024', deny: '0' },
      { id: '11', type: 1, allow: '0', deny: '2048' }
    ]
  };
  for (const version of [6, 7]) {
    const wire = JSON.parse(serialize(data, version));
    assert.equal(wire.roles[0].permissions, 2147483647);
    assert.deepEqual(
      wire.permission_overwrites.map((o) => o.type),
      ['role', 'member']
    );
    assert.equal(wire.permission_overwrites[1].deny, 2048);
  }
  assert.deepEqual(JSON.parse(serialize(data, 10)), data);
  assert.equal(data.roles[0].permissions, '9007199254740991');
});
test('numeric snowflakes stay exact while quoted content, decimals and exponent notation are untouched', () => {
  const input =
    '{"text":"a \\"1100000000000010001\\"","id":1100000000000010001,"n":1.005,"e":1e16,"safe":9007199254740991}';
  assert.deepEqual(decode(input), { ...JSON.parse(input), id: '1100000000000010001' });
});
test('entry discovery recognizes quoted ESM starts without executing a script', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'guildreel-start-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  writeFileSync(
    join(dir, 'package.json'),
    JSON.stringify({ scripts: { start: 'node --enable-source-maps "bot main.mjs"' } })
  );
  writeFileSync(join(dir, 'bot main.mjs'), '');
  writeFileSync(join(dir, 'index.js'), '');
  assert.match(project(dir).file, /bot main\.mjs$/);
  assert.match(project(dir, 'index.js').file, /index\.js$/);
});
test('operator edits and REST use the same role hierarchy, events, audit and channel access', (t) => {
  const api = protocol({}, 'ws://127.0.0.1');
  t.after(() => api.close());
  const { model, rest } = api,
    s = model.state;
  const [mina, leo] = s.members.map((m) => m.user.id);
  const path = 'guilds/' + s.id;
  const role = model.input({
    kind: 'newRole',
    value: 'Designers',
    fields: { color: 123, hoist: true, mentionable: true }
  });
  assert.equal(role.hoist, true);
  assert.equal(role.colors.primary_color, 123);
  assert.equal(role.mentionable, true);
  const channel = model.input({
    kind: 'newChannel',
    value: 'studio',
    fields: {
      permission_overwrites: [
        { id: s.id, type: 'role', deny: '1024' },
        { id: role.id, type: 0, allow: '1024' }
      ]
    }
  });
  assert.equal(model.permissions(mina, channel) & 1024n, 0n);
  model.input({ kind: 'assignRole', role: role.id, value: mina, add: true });
  assert.ok(model.permissions(mina, channel) & 1024n);
  assert.equal(model.permissions(leo, channel) & 1024n, 0n);
  assert.ok(rest('GET', path + '/members/' + mina).roles.includes(role.id));
  rest('PATCH', path + '/roles/' + role.id, { colors: { primary_color: 999 } });
  assert.equal(role.color, 999);
  rest('PATCH', path + '/roles', [{ id: role.id, position: 2 }]);
  assert.equal(role.position, 2);
  assert.deepEqual(s.roles.map((r) => r.position).sort(), [0, 1, 2, 3]);
  assert.throws(() => model.input({ kind: 'assignRole', role: APP_ROLE, value: leo, add: true }));
  assert.throws(() => model.editRole(s.id, { permissions: 'bad' }));
  assert.throws(() => model.deleteRole(s.id));
  model.input({ kind: 'deleteRole', value: role.id });
  assert.ok(!model.getMember(mina).roles.includes(role.id));
  assert.ok(!channel.permission_overwrites.some((o) => o.id === role.id));
  const log = rest('GET', path + '/audit-logs', {}, new URLSearchParams('action_type=32'));
  assert.equal(log.audit_log_entries[0].user_id, s.owner_id);
});
test('category permissions sync until a child has its own rules, and slowmode controls sending', () => {
  const model = guildModel(),
    s = model.state,
    uid = s.members[0].user.id;
  const group = model.addChannel({
    type: 4,
    name: 'private',
    permission_overwrites: [{ id: s.id, deny: 1024 }]
  });
  const c = model.addChannel({ name: 'news', parent_id: group.id, rate_limit_per_user: 60 });
  const other = model.addChannel({ name: 'restricted', parent_id: group.id });
  model.editChannel(other.id, { permission_overwrites: [{ id: uid, deny: '1024' }] });
  model.editChannel(group.id, { permission_overwrites: [] });
  assert.equal(model.permissions(uid, other) & 1024n, 0n);
  model.input({ kind: 'send', cid: c.id, uid, value: 'test' });
  assert.throws(() => model.input({ kind: 'send', cid: c.id, uid, value: 'second' }), /Slowmode/);
  assert.throws(() =>
    model.editChannel(c.id, { name: 'broken', permission_overwrites: [{ id: uid, deny: 'bad' }] })
  );
  assert.equal(c.name, 'news');
});
test('profile, status, timeout and voice changes dispatch events and restore access', () => {
  const events = [];
  const model = guildModel({}, (name, data) => events.push([name, data]));
  const s = model.state,
    uid = s.members[0].user.id,
    cid = s.channels[0].id;
  model.input({
    kind: 'profile',
    value: uid,
    profile: { nick: 'Moon', status: 'idle', about: 'Hi', banner: '#112233' }
  });
  assert.equal(model.getMember(uid).nick, 'Moon');
  assert.equal(events.at(-1)[0], 'PRESENCE_UPDATE');
  assert.equal(events.at(-1)[1].status, 'idle');
  const voice = s.channels.find((c) => c.type === 2);
  model.input({ kind: 'voice', value: voice.id, uid, self_deaf: true });
  assert.equal(s.voice_states[0].self_mute, true);
  model.input({ kind: 'timeout', value: uid, minutes: 5 });
  assert.equal(s.voice_states.length, 0);
  assert.throws(() => model.voice(uid, voice.id), /Connect/);
  assert.throws(() => model.input({ kind: 'send', value: 'no', uid, cid }), /SendMessages/);
  model.input({ kind: 'timeout', value: uid, minutes: 0 });
  model.input({ kind: 'send', value: 'yes', uid, cid });
  assert.equal(s.messages.at(-1).content, 'yes');
});
test('pins and replies stay in their channel and never include private messages', (t) => {
  const api = protocol({}, 'ws://127.0.0.1');
  t.after(() => api.close());
  const { model, rest } = api,
    s = model.state,
    cid = s.channels[0].id,
    uid = s.members[0].user.id;
  const msg = model.message(cid, uid, { content: 'hello' });
  const secret = model.message(cid, s.bot.id, { content: 'hidden', privateTo: uid });
  const send = (reply) => model.input({ kind: 'send', value: 'reply', cid, uid, reply });
  assert.throws(() => send(secret.id));
  send(msg.id);
  assert.equal(s.messages.at(-1).referenced_message.id, msg.id);
  const path = 'channels/' + cid;
  assert.throws(() => model.input({ kind: 'pin', cid, uid, mid: msg.id }));
  model.input({ kind: 'pin', cid, uid: s.owner_id, mid: msg.id });
  assert.equal(rest('GET', path + '/messages/pins').items[0].message.id, msg.id);
  rest('DELETE', path + '/pins/' + msg.id);
  assert.deepEqual(rest('GET', path + '/pins'), []);
});
test('member attachments are session-local, downloadable and cleared on reset', async (t) => {
  const h = await studio();
  t.after(() => h.close());
  const post = async (path, body = '{}') =>
    fetch(h.origin + '/' + path, { method: 'POST', headers: { 'x-guildreel': h.key }, body });
  const { data, epoch } = await (await post('snapshot')).json();
  const fd = new FormData();
  fd.set(
    'payload_json',
    JSON.stringify({
      epoch,
      action: { kind: 'send', uid: data.members[0].user.id, cid: data.channels[0].id, value: '' }
    })
  );
  fd.set('files[0]', new Blob(['text'], { type: 'text/html' }), 'test.html');
  const response = await post('input', fd);
  assert.equal(response.status, 200);
  const file = (await response.json()).data.messages.at(-1).attachments[0];
  assert.equal(file.filename, 'test.html');
  const download = await fetch(file.url);
  assert.equal(download.headers.get('content-type'), 'application/octet-stream');
  assert.equal(await download.text(), 'text');
  await post('demo');
  assert.equal((await fetch(file.url)).status, 403);
});
