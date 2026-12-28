import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guildModel, participants, componentChildren, seedLobby } from '../src/guild.js';
import { inboxFor, mailbox, mutedFor, notificationLevel } from '../src/inbox.js';
import { protocol } from '../runtime/protocol.js';

function setup() {
  const events = [];
  const model = guildModel({}, (name, data) => events.push({ name, data }));
  const s = model.state;
  const [a, b, admin, d] = s.members.map((m) => m.user.id);
  return { s, model, a, b, admin, d, events, cid: s.channels[0].id };
}

test('browser bundle compiles and ships the desktop controls', () => {
  const code = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8')
    .split('<script>')[1]
    .split('</script>')[0];
  assert.doesNotThrow(() => new Function(code));
  for (const name of ['inboxFor', 'homePanels', 'applyTheme', 'embedView'])
    assert.ok(code.includes('function ' + name + '('));
});

test('member DMs are independent of bot DMs and hidden even from guild owners', () => {
  const { model, a, b, admin, s, events } = setup();
  const dm = model.input({ kind: 'dm', uid: a, peers: [b] });
  assert.equal(model.input({ kind: 'dm', uid: b, peers: [a] }).id, dm.id);
  const bot = model.direct(a);
  assert.notEqual(dm.id, bot.id);
  assert.equal(model.input({ kind: 'dm', uid: a }).id, bot.id);
  assert.equal(model.permissions(admin, dm), 0n);
  assert.equal(model.permissions(s.bot.id, dm), 0n);
  const base = { cid: dm.id, uid: a };
  assert.throws(
    () => model.input({ ...base, uid: admin, kind: 'send', value: 'hidden' }),
    /ViewChannel/
  );
  model.input({ ...base, kind: 'send', value: '/ticket' }, true);
  assert.equal(s.messages.length, 1);
  const mid = s.messages[0].id;
  assert.equal(s.messages[0].guild_id, undefined);
  model.input({ ...base, kind: 'react', value: '👋', mid });
  model.input({ ...base, kind: 'pin', mid });
  model.input({ ...base, kind: 'edit', mid, value: 'hello' });
  assert.equal(inboxFor(s, b, mailbox()).directCount, 1);
  assert.equal(inboxFor(s, admin, mailbox()).messages.length, 0);
  model.input({ ...base, kind: 'delete', mid });
  assert.deepEqual(events, []);
  assert.deepEqual(s.audit, []);
  model.input({ uid: a, cid: bot.id, kind: 'send', value: 'hello' });
  assert.equal(events.at(-1).name, 'MESSAGE_CREATE');
  const event = model.input({ uid: a, cid: bot.id, kind: 'send', value: '/ping' });
  assert.equal(event.user.id, a);
  assert.equal(event.context, 1);
  assert.equal(event.guild_id, undefined);
});

test('group conversations validate members, deduplicate, and stay out of REST and the gateway guild', (t) => {
  const server = protocol({}, 'ws://localhost');
  t.after(() => server.close());
  const { model, rest } = server,
    s = model.state;
  const [a, b, d] = s.members.map((m) => m.user.id);
  const make = (peers, uid = a) => model.input({ kind: 'dm', uid, peers });
  for (const peers of [[a], [b, b], [], [b, s.bot.id], ['unknown'], Array(10).fill(b)])
    assert.throws(() => make(peers));
  const c = make([b, d]);
  assert.equal(c.type, 3);
  assert.equal(make([a, b], d).id, c.id);
  assert.deepEqual(participants(c, s.bot.id), [a, b, d]);
  const msg = model.message(c.id, b, { content: 'group only' });
  const dm = model.direct(a);
  assert.deepEqual(rest('GET', 'users/@me/channels'), [dm]);
  assert.throws(() => rest('GET', 'channels/' + c.id + '/messages'), /Unknown channel/);
  const { token } = model.interact(a, dm.id, 2, { name: 'hello' });
  assert.throws(() => rest('GET', 'webhooks/' + s.bot.id + '/' + token + '/messages/' + msg.id));
  assert.ok(!model.guild().channels.includes(c));
  assert.ok(!rest('GET', 'guilds/' + s.id + '/channels').includes(c));
});

test('inbox filters hidden channels and private replies, respects read cursors and preserves bookmarks', () => {
  const { s, model, a, b, cid } = setup();
  seedLobby(model);
  const box = mailbox(s.messages.at(-1).id);
  model.message(cid, b, { content: 'private', privateTo: b });
  model.message(cid, a, { content: 'mine' });
  const ping = model.message(cid, b, { content: '<@!' + a + '>' });
  assert.equal(inboxFor(s, a, box).mentionCount, 1);
  assert.equal(inboxFor(s, a, box).messages.find((x) => x.m === ping).alert, true);
  box.saved.add(ping.id);
  box.read.set(cid, ping.id);
  const after = inboxFor(s, a, box);
  assert.equal(after.counts.size, 0);
  assert.ok(after.messages.find((x) => x.m === ping).saved);
  assert.equal(
    inboxFor(s, b, mailbox()).messages.some((x) => x.saved),
    false
  );
  model.editChannel(cid, { permission_overwrites: [{ id: a, type: 1, deny: '1024' }] });
  assert.equal(inboxFor(s, a, box).messages.length, 0);
});

test('mentions respect suppression, inline code, silent notifications, edits, and allowed mentions', () => {
  const { s, model, a, admin, cid } = setup();
  const box = mailbox(),
    role = model.addRole({ name: 'Team' });
  model.input({ kind: 'assignRole', value: a, role: role.id, add: true });
  const send = (content, opts = {}) => model.message(cid, admin, { content, ...opts });
  send('@everyone');
  send('<@&' + role.id + '>');
  send('\x60<@' + a + '>\x60');
  send('<@' + a + '>', { allowed_mentions: { parse: [] } });
  const ping = send('<@' + a + '>', { flags: 4096 });
  assert.equal(inboxFor(s, a, box).mentionCount, 3);
  box.suppressRoles = box.suppressEveryone = true;
  const filtered = inboxFor(s, a, box);
  assert.equal(filtered.mentionCount, 1);
  assert.ok(!filtered.messages.some((x) => x.alert));
  model.updateMessage(ping, { content: 'hello' });
  assert.equal(inboxFor(s, a, box).mentionCount, 0);
});

test('channel overrides, expiring category mutes and server mutes leave DMs independent', () => {
  const { model, s, a, b } = setup();
  const box = mailbox(),
    category = model.addChannel({ type: 4, name: 'Support' });
  const c = model.addChannel({ name: 'chat', parent_id: category.id });
  const dm = model.direct(a);
  model.message(c.id, b, { content: 'hello' });
  model.message(dm.id, s.bot.id, { content: 'DM' });
  box.levels.set(category.id, 'all');
  assert.equal(notificationLevel(box, c), 'all');
  assert.equal(inboxFor(s, a, box).messages.filter((x) => x.alert).length, 2);
  box.levels.set(c.id, 'nothing');
  assert.equal(inboxFor(s, a, box).messages.filter((x) => x.alert).length, 1);
  box.muted.set(category.id, 100);
  assert.ok(mutedFor(box, c, 99));
  assert.ok(!mutedFor(box, c, 100));
  box.muted.set(s.id, Infinity);
  assert.ok(!mutedFor(box, dm));
  assert.equal(inboxFor(s, a, box).counts.size, 1);
});

test('support setup is repeatable, private logs and tickets are visible to assigned staff', () => {
  const { model, a, b, d, s } = setup();
  const desk = model.input({ kind: 'support' }, true);
  assert.equal(model.input({ kind: 'support' }, true), desk);
  assert.throws(
    () => model.input({ kind: 'send', uid: a, cid: desk.id, value: 'abc' }),
    /SendMessages/
  );
  const team = s.roles.find((r) => r.supportTeam),
    logs = s.channels.find((c) => c.supportLog);
  model.input({ kind: 'assignRole', value: b, role: team.id, add: true });
  model.input(
    { kind: 'click', value: 'new-ticket', uid: a, cid: desk.id, mid: desk.last_message_id },
    true
  );
  const ticket = s.channels.find((c) => c.name === 'ticket-mina');
  assert.equal(ticket.parent_id, desk.parent_id);
  assert.ok(model.permissions(a, ticket) & 1024n);
  assert.ok(!(model.permissions(a, logs) & 1024n));
  for (const c of [logs, ticket]) {
    assert.ok(model.permissions(b, c) & 1024n);
    assert.ok(!(model.permissions(d, c) & 1024n));
  }
  model.input(
    { kind: 'click', uid: b, value: 'close-ticket', cid: ticket.id, mid: ticket.last_message_id },
    true
  );
  assert.equal(model.getChannel(ticket.id), undefined);
  assert.equal(s.messages.filter((m) => m.channel_id === logs.id).length, 2);
});

test('embed builder validates size and audience, and section accessories accept interactions', () => {
  const { model, s, a, b, cid } = setup();
  const submit = (value, room = cid) => model.input({ uid: a, cid: room, kind: 'embed', value });
  const embed = {
    title: 'العنوان',
    color: 0,
    fields: [{ name: 'Role', value: 'Team', inline: true }]
  };
  const posted = submit(embed);
  assert.deepEqual(posted.embeds, [embed]);
  assert.equal(posted.author.id, s.bot.id);
  assert.throws(() => submit({}));
  assert.throws(() => submit({ ...embed, description: 'x'.repeat(4097) }));
  assert.throws(() => submit({ ...embed, fields: Array(26).fill(embed.fields[0]) }));
  assert.throws(() => submit(embed, model.input({ kind: 'dm', uid: a, peers: [b] }).id));
  const accessory = { type: 2, custom_id: 'test', label: 'Open', style: 1 };
  const components = [
    { type: 17, components: [{ type: 9, components: [{ type: 10, content: 'Text' }], accessory }] }
  ];
  assert.ok(componentChildren(components).includes(accessory));
  const mid = model.message(cid, s.bot.id, { components }).id;
  assert.equal(
    model.input({ kind: 'click', uid: a, cid, mid, value: 'test' }).data.custom_id,
    'test'
  );
});
