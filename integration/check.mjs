import { permissionsFor } from '../src/guild.js';
import { studio } from '../runtime/server.js';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const host = await studio();
let s;
async function call(route, payload = {}) {
  const res = await fetch(host.origin + '/' + route, {
    method: 'POST',
    headers: { 'x-guildreel': host.key },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.message);
  s = data.data;
  return data;
}
async function waitFor(check, label) {
  for (let i = 0; i < 120; i++) {
    const data = await call('snapshot');
    if (check(data)) {
      console.log('OK', label);
      return;
    }
    if (data.status === 'exited') break;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw Error(label + ' failed');
}
try {
  for (const folder of process.argv.slice(2)) {
    const { epoch } = await call('start', { trusted: true, dir: resolve(folder) });
    const send = (value, actor = 0, extra = {}) =>
      call('input', {
        epoch,
        action: {
          kind: 'send',
          uid: s.members[actor].user.id,
          cid: s.channels[0].id,
          value,
          ...extra
        }
      });
    const reply = (text) =>
      waitFor(() => s.messages.some((m) => m.author.bot && m.content.includes(text)), text);
    await waitFor(() => s.logs.some((l) => l.includes('Ready:')), 'Gateway ready');
    const js = s.logs.some((l) => l.includes('discord.js'));
    await send('!ping');
    await reply('Pong from');
    await send('!create');
    await waitFor(() => s.channels.some((c) => c.name === 'created-by-bot'), 'channel creation');
    if (js || s.logs.some((l) => l.includes('Using discord.py '))) {
      await send('/ticket');
      await reply('Support desk');
      const mid = s.messages.at(-1).id;
      await send('open', 0, { kind: 'click', mid });
      await reply('Opened #ticket-mina');
      const ticket = s.channels.find((c) => c.name === 'ticket-mina');
      assert.equal(ticket.permission_overwrites.length, 2);
      for (const [index, expected] of [true, false, true].entries()) {
        assert.equal(
          Boolean(permissionsFor(s, s.members[index].user.id, ticket) & 1024n),
          expected
        );
      }
      console.log('OK ticket visibility: owner, other member, moderator');
      if (js) {
        await send('!file');
        await waitFor(
          () => s.messages.some((m) => m.attachments?.[0]?.filename === 'demo.txt'),
          'bot attachment'
        );
        const attachment = s.messages.find((m) => m.attachments.length).attachments[0];
        assert.equal(new URL(attachment.url).origin, host.origin);
        assert.equal(await (await fetch(attachment.url)).text(), 'GuildReel attachment');
        await send('close', 0, {
          kind: 'click',
          mid: s.messages.find((m) => m.channel_id === ticket.id).id,
          cid: ticket.id
        });
        await waitFor(() => !s.channels.some((c) => c.id === ticket.id), 'ticket close');
        await send('/form');
        await waitFor(() => s.modals[s.members[0].user.id], 'show modal');
        await send('', 0, { kind: 'submit', values: { subject: 'hello' } });
        await reply('Subject: hello');
        await send('!role');
        await reply('Verified');
        assert.ok(s.members[0].roles.length);
      }
    }
    await send('!ban <@' + s.members[1].user.id + '>', 2);
    await reply('Banned Leo');
    assert.equal(s.bans.length, 1);
    await call('stop');
  }
} catch (e) {
  console.error(
    s?.logs?.slice(-28),
    s?.messages?.map((m) => m.content)
  );
  throw e;
} finally {
  host.close();
}
