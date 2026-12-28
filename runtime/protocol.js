import { WebSocketServer } from 'ws';
import { guildModel } from '../src/guild.js';

// API v6/v7 clients expect integer permission fields and string overwrite types.
// Adapt only on the wire. The model always keeps decimal strings and numeric types.
export function serialize(data, version) {
  if (!version || version >= 8) return JSON.stringify(data);
  return JSON.stringify(data, (key, value) => {
    if (['permissions', 'deny', 'allow'].includes(key) && /^\d+$/.test(value))
      return Number(BigInt(value) & 0x7fffffffn);
    if (key === 'permission_overwrites' && Array.isArray(value))
      return value.map((o) => ({ ...o, type: o.type === 1 ? 'member' : 'role' }));
    return value;
  });
}

export function protocol(config, gateway, changed = () => {}) {
  const sockets = new Map();
  const server = new WebSocketServer({ noServer: true, maxPayload: 2 ** 20 });
  const model = guildModel(config, (t, d) => {
    for (const session of sockets.values()) session.event(t, d);
  });
  const { state: s, getMember, getChannel, must, emit, snow, log } = model;
  const gid = s.id,
    bid = s.bot.id;
  const app = () => ({
    id: bid,
    name: s.bot.username,
    description: 'Local test bot',
    icon: null,
    flags: 0,
    bot_public: true,
    bot_require_code_grant: false,
    owner: getMember(s.owner_id).user,
    verify_key: '0'.repeat(64),
    bot: s.bot
  });
  server.on('connection', (sock, req) => {
    const version = Number(new URL(req.url, 'http://localhost').searchParams.get('v')) || 10;
    let sequence = 0;
    const send = (p) => {
      if (sock.readyState === 1) sock.send(serialize({ t: null, s: null, ...p }, version));
    };
    const event = (t, d) => send({ op: 0, s: ++sequence, t, d });
    sock.on('error', () => sock.terminate());
    sock.on('close', () => {
      sockets.delete(sock);
      changed(sockets.size > 0);
    });
    send({ op: 10, d: { heartbeat_interval: 25000 } });
    sock.on('message', (raw) => {
      try {
        const { op, d } = JSON.parse(raw);
        if (op === 1) return send({ op: 11, d: null });
        if (op === 2 || op === 6) {
          sockets.set(sock, { event });
          if (d.presence) {
            s.presence = d.presence.status;
            s.activities = d.presence.activities;
          }
          event('READY', {
            v: version,
            session_id: snow(),
            user: s.bot,
            private_channels: [],
            relationships: [],
            presences: [],
            guilds: [{ id: gid, unavailable: true }],
            resume_gateway_url: gateway,
            application: { id: bid, flags: 0 },
            shard: [0, 1]
          });
          event('GUILD_CREATE', model.guild());
          log('Gateway ready • ' + s.bot.username);
          changed(true);
        } else if (op === 8) {
          const matches = s.members
            .filter((m) =>
              d.user_ids
                ? d.user_ids.includes(m.user.id)
                : m.user.username.toLowerCase().startsWith((d.query || '').toLowerCase())
            )
            .slice(0, d.limit || s.members.length);
          const count = Math.max(1, Math.ceil(matches.length / 1000));
          for (let i = 0; i < count; i++)
            event('GUILD_MEMBERS_CHUNK', {
              guild_id: gid,
              chunk_index: i,
              chunk_count: count,
              members: matches.slice(i * 1000, (i + 1) * 1000),
              nonce: d.nonce
            });
        } else if (op === 3) {
          s.presence = d.status;
          s.activities = d.activities;
          s.revision++;
        } else if (op === 4) {
          model.voice(bid, d.channel_id, d);
          log('Voice state only. Audio transport is unavailable.');
        }
      } catch (err) {
        log('Gateway: ' + err.message);
      }
    });
  });
  function rest(method, path, body = {}, query = new URLSearchParams()) {
    const [root, id, resource, key, sub, extra] = path.split('/').map(decodeURIComponent);
    const get = method === 'GET',
      post = method === 'POST',
      del = method === 'DELETE',
      put = method === 'PUT';
    if (get && root === 'soundboard-default-sounds') return [];
    if (root === 'gateway')
      return {
        url: gateway,
        shards: 1,
        session_start_limit: {
          total: 1000,
          remaining: 1000,
          reset_after: 60000,
          max_concurrency: 1
        }
      };
    if (root === 'users') {
      if (resource === 'guilds')
        return [{ id: gid, name: s.name, icon: null, permissions: '8', owner: false }];
      if (resource === 'channels' && get)
        return s.channels.filter((c) => c.type === 1 && !c.localParticipants);
      if (resource === 'channels' && post) {
        return model.direct(body.recipient_id);
      }
      const u = must(getMember(id === '@me' ? bid : id), 'Unknown user').user;
      if (!get && u === s.bot && body.username) {
        u.username = body.username;
        emit('USER_UPDATE', u);
      }
      return u;
    }
    if (root === 'oauth2' || (root === 'applications' && !resource)) return app();
    if (root === 'applications' && path.split('/').includes('commands')) {
      const index = path.split('/').indexOf('commands'),
        cmdId = path.split('/')[index + 1];
      const guild = index === 4;
      const scope = (x) => Boolean(x.guild_id) === guild;
      const format = (x) => ({
        ...x,
        type: x.type || 1,
        description: x.description || '',
        id: x.id || snow(),
        version: snow(),
        application_id: bid,
        ...(guild ? { guild_id: gid } : {})
      });
      if (get)
        return cmdId ? must(s.commands.find((c) => c.id === cmdId)) : s.commands.filter(scope);
      if (del) {
        s.commands = s.commands.filter((c) => c.id !== cmdId);
        s.revision++;
        return;
      }
      if (put) {
        const batch = body.map(format);
        s.commands = [...s.commands.filter((c) => !scope(c)), ...batch];
        s.revision++;
        return batch;
      }
      const cmd = format({ ...body, id: cmdId });
      s.commands = s.commands.filter((c) => !scope(c) || (c.name !== cmd.name && c.id !== cmdId));
      s.commands.push(cmd);
      s.revision++;
      return cmd;
    }
    if (root === 'guilds') {
      must(id === gid, 'Unknown guild. Use the ID in Server settings.');
      if (!resource) {
        if (body.name) model.input({ kind: 'rename', value: body.name });
        return model.guild();
      }
      if (resource === 'channels') {
        if (get) return s.channels.filter((c) => c.guild_id === gid);
        if (post) return model.addChannel(body);
        for (const move of body) {
          model.editChannel(move.id, move);
        }
        return;
      }
      if (resource === 'members') {
        if (key === 'search')
          return s.members
            .filter((m) =>
              m.user.username.toLowerCase().includes((query.get('query') || '').toLowerCase())
            )
            .slice(0, Number(query.get('limit')) || 100);
        if (!key)
          return s.members
            .filter((m) => BigInt(m.user.id) > BigInt(query.get('after') || 0))
            .slice(0, Number(query.get('limit')) || 1000);
        const uid = key === '@me' ? bid : key,
          m = must(getMember(uid), 'Unknown member');
        if (get) return m;
        if (sub === 'roles') {
          model.editMember(uid, {
            roles: del ? m.roles.filter((r) => r !== extra) : [...m.roles, extra]
          });
          return;
        }
        if (del) return model.remove(uid);
        const updated = model.editMember(uid, body);
        const connection = s.voice_states.find((v) => v.user_id === uid);
        if ('channel_id' in body) model.voice(uid, body.channel_id, connection);
        else if (connection && ('mute' in body || 'deaf' in body))
          model.voice(uid, connection.channel_id, connection);
        return updated;
      }
      if (resource === 'bans') {
        if (get) return key ? must(s.bans.find((b) => b.user.id === key)) : s.bans;
        if (del) return model.unban(key);
        if (put) return model.remove(key, true, body.reason);
      }
      if (resource === 'roles') {
        if (get) return key ? must(s.roles.find((r) => r.id === key)) : s.roles;
        if (post) return model.addRole(body);
        if (!key) return model.moveRoles(body);
        if (del) return model.deleteRole(key);
        return model.editRole(key, body);
      }
      if (resource === 'audit-logs' && get) {
        const entries = s.audit.filter(
          (e) =>
            (!query.has('user_id') || e.user_id === query.get('user_id')) &&
            (!query.has('action_type') || e.action_type === Number(query.get('action_type'))) &&
            (!query.has('before') || BigInt(e.id) < BigInt(query.get('before'))) &&
            (!query.has('after') || BigInt(e.id) > BigInt(query.get('after')))
        );
        return {
          audit_log_entries: entries.slice(0, Number(query.get('limit')) || 50),
          users: s.members.map((m) => m.user),
          webhooks: [],
          integrations: [],
          threads: [],
          application_commands: [],
          auto_moderation_rules: [],
          guild_scheduled_events: []
        };
      }
      if (
        get &&
        ['emojis', 'stickers', 'invites', 'webhooks', 'scheduled-events'].includes(resource)
      )
        return [];
    }
    if (root === 'channels') {
      const c = getChannel(id);
      must(c && !c.localParticipants, 'Unknown channel. Copy the simulated channel ID.');
      if (!resource) {
        if (del) return model.dropChannel(id);
        if (!get) return model.editChannel(id, body);
        return c;
      }
      if (resource === 'typing') return;
      if (resource === 'permissions') {
        const overwrites = c.permission_overwrites.filter((o) => o.id !== key);
        if (!del) overwrites.push({ ...body, id: key });
        model.editChannel(id, { permission_overwrites: overwrites });
        return;
      }
      if (resource === 'pins' || (resource === 'messages' && key === 'pins')) {
        const list = s.messages.filter((m) => m.channel_id === id && !m.privateTo);
        if (get) {
          const pins = list
            .filter((m) => m.pinned)
            .sort((a, b) => Date.parse(b.pinned_at) - Date.parse(a.pinned_at));
          if (resource === 'pins') return pins;
          return {
            items: pins.map((message) => ({ message, pinned_at: message.pinned_at })),
            has_more: false
          };
        }
        return model.pin(
          must(
            list.find((m) => m.id === (sub || key)),
            'Unknown message'
          ),
          !del
        );
      }
      if (resource === 'messages') {
        const messages = s.messages.filter((m) => m.channel_id === id && !m.privateTo);
        if (!key) {
          if (post) return model.message(id, bid, body);
          const before = query.get('before'),
            after = query.get('after');
          return messages
            .reverse()
            .filter(
              (m) =>
                (!before || BigInt(m.id) < BigInt(before)) &&
                (!after || BigInt(m.id) > BigInt(after))
            )
            .slice(0, Number(query.get('limit')) || 50);
        }
        if (key === 'bulk-delete') {
          for (const m of messages) if (body.messages.includes(m.id)) model.deleteMessage(m);
          return;
        }
        const m = must(
          messages.find((m) => m.id === key),
          'Unknown message'
        );
        if (sub === 'reactions') {
          const name = extra || '';
          m.reactions ??= [];
          const reaction = m.reactions.find((r) => r.emoji.name === name);
          if (get)
            return (reaction?.users || [])
              .map((id) => getMember(id)?.user)
              .filter(Boolean)
              .concat(reaction?.me ? [s.bot] : []);
          if (reaction) {
            reaction.me = !del;
            reaction.count = (reaction.users || []).length + Number(reaction.me);
            if (!reaction.count) m.reactions.splice(m.reactions.indexOf(reaction), 1);
          } else if (!del)
            m.reactions.push({ emoji: { id: null, name }, count: 1, me: true, users: [] });
          emit(del ? 'MESSAGE_REACTION_REMOVE' : 'MESSAGE_REACTION_ADD', {
            channel_id: id,
            message_id: m.id,
            user_id: bid,
            guild_id: gid,
            emoji: { name, id: null },
            member: getMember(bid)
          });
          return;
        }
        if (get) return m;
        if (del) return model.deleteMessage(m);
        return model.updateMessage(m, body);
      }
    }
    if (root === 'interactions' && key === 'callback') {
      const ctx = must(model.interactions.get(resource), 'Expired interaction');
      must(id === ctx.id && !ctx.ack, 'Already acknowledged');
      const msg = model.respond(ctx, body.type, body.data);
      ctx.ack = true;
      if (['true', '1'].includes(query.get('with_response')))
        return {
          interaction: {
            id,
            type: 2,
            response_message_id: msg?.id,
            response_message_ephemeral: !!msg?.privateTo,
            response_message_loading: body.type === 5
          },
          resource: msg ? { type: body.type, message: msg } : undefined
        };
      return;
    }
    if (root === 'webhooks') {
      const ctx = must(model.interactions.get(resource), 'Unknown webhook');
      if (post)
        return model.message(ctx.cid, bid, {
          ...body,
          privateTo: body.flags & 64 ? ctx.uid : null
        });
      if (sub === '@original' && ctx.deferred && !ctx.original && !del && !get)
        return model.respond(ctx, 4, body);
      const msg = must(
        sub === '@original'
          ? ctx.original
          : s.messages.find(
              (m) =>
                m.id === sub &&
                m.channel_id === ctx.cid &&
                m.author.id === bid &&
                (!m.privateTo || m.privateTo === ctx.uid)
            )
      );
      if (get) return msg;
      if (del) return model.deleteMessage(msg);
      return model.updateMessage(msg, body);
    }
    throw Error('Unsupported ' + method + ' /' + root + '/' + (resource || ''));
  }
  return {
    model,
    server,
    rest,
    close() {
      for (const sock of server.clients) sock.terminate();
      server.close();
    }
  };
}
