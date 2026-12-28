import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { guildModel, seedLobby, MOD, BOT, permissionsFor } from '../src/guild.js';
import { protocol } from '../runtime/protocol.js';
import { studio, project, decode } from '../runtime/server.js';

const fixture = () => {
  const events = [];
  const model = guildModel({}, (t, d) => events.push({ t, d }));
  const { state: s } = model;
  const [mina, leo, sam] = s.members.map((m) => m.user.id);
  const send = (kind, value, patch = {}) =>
    model.input({ kind, value, cid: s.channels[0].id, uid: mina, ...patch }, true);
  return { events, model, s, mina, leo, sam, send };
};

test('seed, counts and snowflakes are stable and IDs cannot collide', () => {
  const { s, model } = fixture();
  assert.equal(s.channels[0].id, guildModel().state.channels[0].id);
  assert.equal(guildModel({ count: 10000 }).state.members.length, 1001);
  assert.equal(guildModel({ count: 1 }).state.owner_id, s.members[0].user.id);
  assert.equal(new Set(Array.from({ length: 5000 }, model.snow)).size, 5000);
  assert.throws(() => guildModel({ guildId: BOT }));
  assert.throws(() => guildModel({ botId: MOD }));
});
test('numeric Python snowflakes survive JSON parsing exactly', () => {
  const data = decode('{"id":1100000000000010001,"type":0,"roles":[1100000000000010002]}');
  assert.deepEqual(data, { id: '1100000000000010001', type: 0, roles: ['1100000000000010002'] });
});
test('private ticket visibility, duplicate detection and moderator close', () => {
  const { s, model, mina, leo, sam, send } = fixture();
  seedLobby(model);
  const mid = s.messages[0].id;
  send('click', 'new-ticket', { mid });
  const ticket = s.channels.at(-1);
  assert.equal(ticket.name, 'ticket-mina');
  send('click', 'new-ticket', { mid });
  assert.equal(s.channels.length, 7);
  assert.equal(s.messages.at(-1).privateTo, mina);
  assert.equal(permissionsFor(s, leo, ticket) & 1024n, 0n);
  assert.throws(() => send('send', 'hello', { uid: leo, cid: ticket.id }), /ViewChannel/);
  send('click', 'close-ticket', {
    mid: s.messages.find((m) => m.channel_id === ticket.id).id,
    cid: ticket.id,
    uid: sam
  });
  assert.equal(model.getChannel(ticket.id), undefined);
});
test('moderation, rejoin, role assignment and protected members', () => {
  const { s, leo, sam, send, model, events } = fixture();
  send('send', '/ban @Leo');
  assert.match(s.messages.at(-1).content, /Missing/);
  send('send', '/ban @Leo', { uid: sam });
  assert.equal(s.bans[0].user.id, leo);
  assert.ok(!model.getMember(leo));
  send('joinAgain', leo);
  send('role', leo, { roles: [MOD] });
  assert.ok(model.permissions(leo) & 8n);
  send('kick', leo);
  assert.throws(() => send('ban', sam));
  assert.throws(() => send('kick', BOT));
  assert.ok(events.some((e) => e.t === 'GUILD_BAN_REMOVE'));
});
test('channel overwrites and timeout deny writes', () => {
  const { send, model, mina, s } = fixture();
  const c = s.channels[0];
  c.permission_overwrites = [
    { id: s.id, deny: '2048' },
    { id: mina, allow: '2048' }
  ];
  send('send', 'OK');
  model.editMember(mina, {
    communication_disabled_until: new Date(Date.now() + 60000).toISOString()
  });
  assert.throws(() => send('send', 'no'), /SendMessages/);
});
test('voice channel deletion disconnects members and emits both events', () => {
  const { s, send, events } = fixture();
  const cid = s.channels.find((c) => c.type === 2).id;
  send('voice', cid);
  send('deleteChannel', null, { cid });
  assert.equal(s.voice_states.length, 0);
  assert.deepEqual(
    events.map((x) => x.t),
    ['VOICE_STATE_UPDATE', 'VOICE_STATE_UPDATE', 'CHANNEL_DELETE']
  );
});
test('edit, reaction toggle and delete enforce member permissions', () => {
  const { s, leo, send, events } = fixture();
  send('send', 'test');
  const mid = s.messages[0].id;
  assert.throws(() => send('delete', null, { mid, uid: leo }));
  send('edit', 'corrected', { mid });
  assert.equal(s.messages[0].content, 'corrected');
  send('react', '👍', { mid, uid: leo });
  send('react', '👍', { mid, uid: leo });
  send('delete', null, { mid });
  assert.deepEqual(
    events.map((e) => e.t),
    [
      'MESSAGE_CREATE',
      'MESSAGE_UPDATE',
      'MESSAGE_REACTION_ADD',
      'MESSAGE_REACTION_REMOVE',
      'MESSAGE_DELETE'
    ]
  );
});
test('registered commands resolve members, integer options and ephemeral replies', () => {
  const { model, s, mina, leo } = fixture();
  const cid = s.channels[0].id;
  s.commands = [
    {
      name: 'warn',
      options: [
        { name: 'target', type: 6, required: true },
        { name: 'count', type: 4 }
      ]
    }
  ];
  const event = model.input({ kind: 'send', cid, uid: mina, value: '/warn @Leo 3' });
  assert.equal(event.data.resolved.users[leo].username, 'Leo');
  assert.equal(event.data.options[1].value, 3);
  const ctx = model.interactions.get(event.token);
  model.respond(ctx, 5, { flags: 64 });
  model.respond(ctx, 4, {
    content: 'Private',
    components: [{ type: 1, components: [{ custom_id: 'confirm', type: 2 }] }]
  });
  assert.equal(ctx.original.privateTo, mina);
  assert.throws(() =>
    model.input({ kind: 'click', cid, uid: leo, mid: ctx.original.id, value: 'confirm' })
  );
});
test('REST message lists exclude private replies and DMs stay out of guild channels', (t) => {
  const api = protocol({}, 'ws://127.0.0.1');
  t.after(() => api.close());
  const { model, rest } = api,
    s = model.state,
    uid = s.members[0].user.id,
    cid = s.channels[0].id;
  model.message(cid, BOT, { content: 'secret', privateTo: uid });
  assert.equal(rest('GET', 'channels/' + cid + '/messages').length, 0);
  const dm = rest('POST', 'users/@me/channels', { recipient_id: uid });
  assert.equal(model.permissions(s.owner_id, dm), 0n);
  assert.ok(!model.guild().channels.includes(dm));
  assert.throws(() => rest('POST', 'unimplemented'), /Unsupported/);
});
test('project discovery accepts both examples and rejects outside entry files', () => {
  assert.equal(project(resolve('samples/discordjs')).py, false);
  assert.equal(project(resolve('samples/discordpy')).py, true);
  assert.throws(() => project(resolve('samples/discordjs'), '../discordpy/bot.py'), /inside/);
  assert.throws(() => project('./'));
});
test('runner rejects missing key, other origins, untrusted execution and stale events', async (t) => {
  const host = await studio();
  t.after(() => host.close());
  const post = (path, body, headers = {}) =>
    fetch(host.origin + '/' + path, {
      method: 'POST',
      headers: { 'X-GuildReel': host.key, ...headers },
      body: JSON.stringify(body)
    });
  assert.equal((await post('snapshot', {}, { 'X-GuildReel': 'bad' })).status, 403);
  assert.equal((await post('snapshot', {}, { Origin: 'https://example.org' })).status, 403);
  assert.equal((await post('start', { dir: resolve('samples/discordjs') })).status, 400);
  const { data, epoch } = await (await post('snapshot', {})).json();
  assert.equal((await post('snapshot', { since: epoch + ':' + data.revision })).status, 204);
  await post('demo', { config: { count: 5 } });
  assert.equal((await post('input', { epoch, action: { kind: 'ban' } })).status, 400);
});
