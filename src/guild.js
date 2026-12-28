// The virtual guild is shared by the static playground and local protocol server.
export const GUILD = '1100000000000000000',
  BOT = '1100000000000000001',
  MOD = '1100000000000000002';
const ALL = '1125899906842623',
  BASIC = String(64n | 1024n | 2048n | 16384n | 32768n | 65536n | 1048576n | 2097152n | 2147483648n);
const idAt = (i) => String(1100000000000010000n + BigInt(i));
const seedNames = [
  'Mina',
  'Leo',
  'Sam',
  'Nora',
  'Rami',
  'Yara',
  'Alex',
  'Sami',
  'Kai',
  'Luna',
  'Noah',
  'Jade'
];
const now = () => new Date().toISOString();
const clean = (v, max = 50) =>
  String(v ?? '')
    .trim()
    .slice(0, max);
const role = (id, name, permissions, color, position) => ({
  id,
  name,
  permissions,
  color,
  colors: { primary_color: color, secondary_color: null, tertiary_color: null },
  position,
  hoist: !!position,
  managed: false,
  mentionable: true,
  flags: 0
});
const user = (id, username, bot = false) => ({
  id,
  username,
  bot,
  avatar: null,
  discriminator: '0',
  global_name: null,
  public_flags: 0
});
export function guildModel(
  { name = 'Orbit Lounge', count = 8, botName = 'ReelBot', guildId = GUILD, botId = BOT } = {},
  dispatch = () => {}
) {
  const gid = guildId || GUILD,
    bid = botId || BOT;
  for (const id of [gid, bid])
    if (
      !/^\d{17,19}$/.test(id) ||
      id === MOD ||
      (BigInt(id) >= BigInt(idAt(0)) && BigInt(id) <= BigInt(idAt(2005)))
    )
      throw Error('Invalid or reserved server / bot ID');
  if (gid === bid) throw Error('IDs must differ');
  let last = 0n;
  function snow() {
    const base = (BigInt(Date.now()) - 1420070400000n) << 22n;
    last = base > last ? base : last + 1n;
    return String(last);
  }
  const bot = user(bid, clean(botName) || 'ReelBot', true);
  const state = {
    id: gid,
    bot,
    name: clean(name) || 'Orbit Lounge',
    owner_id: idAt(2),
    channels: [],
    members: [],
    bans: [],
    roles: [role(gid, '@everyone', BASIC, 0, 0), role(MOD, 'Moderators', ALL, 0x50cba0, 1)],
    messages: [],
    commands: [],
    modals: {},
    logs: [],
    voice_states: [],
    revision: 0
  };
  function emit(type, data) {
    state.revision++;
    dispatch(type, data);
  }
  function log(text) {
    state.logs.push(clean(text, 1000));
    if (state.logs.length > 150) state.logs.shift();
    state.revision++;
  }
  function getMember(id) {
    return state.members.find((m) => m.user.id === id);
  }
  function getChannel(id) {
    return state.channels.find((c) => c.id === id);
  }
  function must(v, msg = 'Not found') {
    if (!v) throw Error(msg);
    return v;
  }
  function makeMember(u, roles = []) {
    return {
      user: u,
      roles,
      joined_at: now(),
      nick: null,
      deaf: false,
      mute: false,
      flags: 0,
      pending: false,
      communication_disabled_until: null
    };
  }
  const n = Math.min(1000, Math.max(1, Math.floor(Number(count) || 8)));
  for (let i = 0; i < n; i++)
    state.members.push(
      makeMember(user(idAt(i), seedNames[i] || 'Member ' + (i + 1)), i === 2 ? [MOD] : [])
    );
  if (n < 3) state.owner_id = idAt(0);
  state.members.push(makeMember(bot, [MOD]));
  function addMember(username, id = snow()) {
    must(state.members.length <= 1000, 'Limit of 1,000 members');
    must(!getMember(id) && !state.bans.some((b) => b.user.id === id), 'Member exists or is banned');
    const name = clean(username, 32) || 'Member ' + state.members.length;
    must(
      !state.members.some((m) => m.user.username.toLowerCase() === name.toLowerCase()),
      'Username already exists'
    );
    const member = makeMember(user(id, name));
    state.members.splice(state.members.length - 1, 0, member);
    emit('GUILD_MEMBER_ADD', { guild_id: gid, ...member });
    return member;
  }
  function remove(id, ban = false, reason = null) {
    const m = must(getMember(id), 'Unknown member');
    must(id !== state.owner_id && id !== bid, 'The owner and runner cannot be removed');
    if (state.voice_states.some((v) => v.user_id === id)) voice(id, null);
    state.members.splice(state.members.indexOf(m), 1);
    if (ban) {
      state.bans.push({ user: m.user, reason });
      emit('GUILD_BAN_ADD', { guild_id: gid, user: m.user });
    }
    delete state.modals[id];
    emit('GUILD_MEMBER_REMOVE', { guild_id: gid, user: m.user });
    log((ban ? 'Banned ' : 'Removed ') + m.user.username);
  }
  function unban(id) {
    const b = must(state.bans.find((b) => b.user.id === id));
    state.bans.splice(state.bans.indexOf(b), 1);
    emit('GUILD_BAN_REMOVE', { guild_id: gid, user: b.user });
  }
  function editMember(id, body) {
    const m = must(getMember(id));
    if (Array.isArray(body.roles))
      m.roles = [
        ...new Set(body.roles.filter((r) => state.roles.some((o) => o.id === r && r !== gid)))
      ];
    for (const k of ['nick', 'communication_disabled_until', 'mute', 'deaf'])
      if (k in body) m[k] = body[k];
    emit('GUILD_MEMBER_UPDATE', { guild_id: gid, ...m });
    return m;
  }
  function voice(id, channel_id) {
    const member = must(getMember(id));
    if (channel_id) must([2, 13].includes(getChannel(channel_id)?.type), 'Select a voice channel');
    const v = {
      guild_id: gid,
      channel_id,
      user_id: id,
      session_id: 'voice-' + id,
      member,
      deaf: false,
      mute: false,
      self_deaf: false,
      self_mute: false,
      self_video: false,
      suppress: false,
      request_to_speak_timestamp: null
    };
    state.voice_states = state.voice_states.filter((v) => v.user_id !== id);
    if (channel_id) state.voice_states.push(v);
    emit('VOICE_STATE_UPDATE', v);
  }
  function addRole(body) {
    const r = role(
      snow(),
      clean(body.name) || 'new role',
      String(body.permissions || 0),
      Number(body.colors?.primary_color ?? body.color) || 0,
      state.roles.length
    );
    state.roles.push(r);
    emit('GUILD_ROLE_CREATE', { guild_id: gid, role: r });
    return r;
  }
  function addChannel(body, silent = false) {
    const type = Number(body.type ?? 0);
    must([0, 2, 4, 5, 13, 15].includes(type), 'Channel type not supported');
    const c = {
      id: silent ? idAt(2000 + state.channels.length) : snow(),
      guild_id: gid,
      name: clean(body.name, 100) || 'new-channel',
      type,
      position: state.channels.length,
      parent_id: body.parent_id ?? null,
      topic: body.topic ?? null,
      nsfw: false,
      permission_overwrites: body.permission_overwrites || [],
      rate_limit_per_user: 0,
      last_message_id: null,
      bitrate: 64000,
      user_limit: 0,
      flags: 0
    };
    state.channels.push(c);
    if (!silent) emit('CHANNEL_CREATE', c);
    return c;
  }
  for (const name of ['general', 'bot-testing', 'support', 'announcements'])
    addChannel({ name }, true);
  for (const name of ['Lounge', 'Gaming']) addChannel({ name, type: 2 }, true);
  function dropChannel(id) {
    const c = must(getChannel(id));
    state.channels.splice(state.channels.indexOf(c), 1);
    for (const sub of state.channels) if (sub.parent_id === id) sub.parent_id = null;
    for (const v of state.voice_states.filter((v) => v.channel_id === id)) voice(v.user_id, null);
    state.messages = state.messages.filter((m) => m.channel_id !== id);
    emit('CHANNEL_DELETE', c);
    return c;
  }
  function permissions(id, c) {
    return permissionsFor(state, id, c);
  }
  function guild() {
    return {
      id: gid,
      name: state.name,
      owner_id: state.owner_id,
      icon: null,
      banner: null,
      splash: null,
      description: null,
      afk_channel_id: null,
      afk_timeout: 300,
      features: [],
      roles: state.roles,
      emojis: [],
      stickers: [],
      member_count: state.members.length,
      members: state.members,
      channels: state.channels.filter((c) => c.type !== 1),
      threads: [],
      voice_states: state.voice_states,
      presences: [],
      unavailable: false,
      joined_at: now(),
      large: false,
      verification_level: 0,
      explicit_content_filter: 0,
      default_message_notifications: 0,
      mfa_level: 0,
      premium_tier: 0,
      preferred_locale: 'en-US',
      system_channel_id: null,
      system_channel_flags: 0,
      nsfw_level: 0,
      max_members: 1001,
      stage_instances: [],
      guild_scheduled_events: []
    };
  }
  function message(cid, uid, body = {}, silent = false) {
    const c = must(getChannel(cid), 'Unknown channel'),
      member = must(getMember(uid), 'Unknown member');
    const content = String(body.content ?? '').slice(0, 4000);
    const mentions = [...new Set([...content.matchAll(/<@!?(\d+)>/g)].map((m) => m[1]))]
      .map((id) => getMember(id))
      .filter(Boolean)
      .map((m) => ({ ...m.user, member: m }));
    const msg = {
      id: snow(),
      channel_id: cid,
      ...(c.type === 1 ? {} : { guild_id: gid, member: { ...member } }),
      author: member.user,
      content,
      timestamp: now(),
      edited_timestamp: null,
      tts: false,
      mention_everyone: false,
      mentions,
      mention_roles: [],
      attachments: [],
      embeds: body.embeds || [],
      pinned: false,
      type: 0,
      flags: body.flags || 0,
      components: body.components || [],
      message_reference: body.message_reference,
      privateTo: body.privateTo || null
    };
    if (body.message_reference?.message_id) {
      const ref = state.messages.find((x) => x.id === body.message_reference.message_id);
      if (ref) {
        msg.referenced_message = { ...ref, referenced_message: undefined };
        msg.type = 19;
      }
    }
    state.messages.push(msg);
    if (state.messages.length > 500) state.messages.shift();
    if (!silent && !msg.privateTo) {
      c.last_message_id = msg.id;
      emit('MESSAGE_CREATE', msg);
    } else state.revision++;
    return msg;
  }
  function updateMessage(m, body) {
    for (const key of ['content', 'embeds', 'components', 'flags'])
      if (key in body) m[key] = body[key];
    m.edited_timestamp = now();
    if (!m.privateTo) emit('MESSAGE_UPDATE', m);
    else state.revision++;
    return m;
  }
  function deleteMessage(m) {
    must(state.messages.includes(m), 'Unknown message');
    state.messages.splice(state.messages.indexOf(m), 1);
    emit('MESSAGE_DELETE', { id: m.id, guild_id: gid, channel_id: m.channel_id });
  }
  const interactions = new Map();
  function interact(uid, cid, type, data, msg) {
    const m = must(getMember(uid)),
      channel = must(getChannel(cid)),
      id = snow();
    const token = 'reel_' + id;
    const event = {
      id,
      application_id: bid,
      type,
      data,
      channel_id: cid,
      guild_id: gid,
      member: { ...m, permissions: String(permissions(uid, channel)) },
      channel,
      locale: 'en-US',
      guild_locale: 'en-US',
      version: 1,
      token,
      app_permissions: ALL,
      context: 0,
      authorizing_integration_owners: { 0: gid },
      entitlements: [],
      attachment_size_limit: 10485760,
      message: msg
    };
    interactions.set(token, { id, uid, cid, msg });
    if (interactions.size > 500) interactions.delete(interactions.keys().next().value);
    log('Interaction • ' + (data.name || data.custom_id));
    emit('INTERACTION_CREATE', event);
    return event;
  }
  function respond(ctx, type, body = {}) {
    if (type === 9) {
      state.modals[ctx.uid] = { ...body, channel_id: ctx.cid };
      state.revision++;
      return;
    }
    if (type === 6) {
      ctx.original = ctx.msg;
      return;
    }
    if (type === 5) {
      ctx.deferred = true;
      ctx.flags = body.flags;
      return;
    }
    if (type === 7 && ctx.msg) ctx.original = updateMessage(ctx.msg, body);
    else if (type === 4) {
      const flags = body.flags ?? ctx.flags ?? 0;
      ctx.original = message(ctx.cid, bid, {
        ...body,
        flags,
        privateTo: flags & 64 ? ctx.uid : null
      });
    } else throw Error('Unsupported callback type ' + type);
    return ctx.original;
  }
  function input(a, example = false) {
    const { kind, uid, cid, value } = a;
    if (kind === 'rename') {
      state.name = must(clean(value), 'Enter a name');
      emit('GUILD_UPDATE', guild());
      return;
    }
    if (kind === 'add') return addMember(value);
    if (kind === 'joinAgain') {
      const b = must(state.bans.find((b) => b.user.id === value));
      must(
        state.members.length <= 1000 &&
          !state.members.some(
            (m) => m.user.username.toLowerCase() === b.user.username.toLowerCase()
          ),
        'No space or name is taken'
      );
      unban(value);
      return addMember(b.user.username, value);
    }
    if (kind === 'unban') return unban(value);
    if (kind === 'ban' || kind === 'kick') return remove(value, kind === 'ban');
    if (kind === 'role') return editMember(value, { roles: a.roles });
    if (kind === 'newRole') return addRole({ name: value, color: 0x39a6ed });
    if (kind === 'voice') return voice(uid, value || null);
    if (kind === 'newChannel')
      return addChannel({ name: value, type: a.type, parent_id: a.parent || null });
    if (kind === 'deleteChannel') return dropChannel(cid);
    if (kind === 'dismiss') {
      delete state.modals[uid];
      state.revision++;
      return;
    }
    const c = must(getChannel(cid), 'Choose a text channel'),
      m = must(getMember(uid));
    must((permissions(uid, c) & 1024n) !== 0n, 'Missing ViewChannel');
    if (['edit', 'delete', 'react'].includes(kind)) {
      const msg = must(
        state.messages.find(
          (x) => x.id === a.mid && x.channel_id === cid && (!x.privateTo || x.privateTo === uid)
        ),
        'Message unavailable'
      );
      if (kind === 'react') {
        must(!msg.privateTo && permissions(uid, c) & 64n, 'Reactions unavailable');
        const name = must(clean(value, 32)),
          emoji = { name, id: null };
        msg.reactions ??= [];
        let r = msg.reactions.find((r) => r.emoji.name === name);
        if (!r) {
          r = { emoji, count: 0, me: false, users: [] };
          msg.reactions.push(r);
        }
        r.users ??= [];
        const already = r.users.includes(uid);
        if (already) r.users.splice(r.users.indexOf(uid), 1);
        else r.users.push(uid);
        r.count = r.users.length + Number(r.me);
        if (!r.count) msg.reactions.splice(msg.reactions.indexOf(r), 1);
        emit(already ? 'MESSAGE_REACTION_REMOVE' : 'MESSAGE_REACTION_ADD', {
          channel_id: cid,
          message_id: msg.id,
          user_id: uid,
          guild_id: gid,
          emoji,
          member: m
        });
        return;
      }
      if (kind === 'delete') {
        must(msg.author.id === uid || permissions(uid, c) & 8192n, 'Missing ManageMessages');
        return deleteMessage(msg);
      }
      must(msg.author.id === uid && permissions(uid, c) & 2048n, 'Edit your own messages only');
      return updateMessage(msg, { content: must(clean(value, 2000), 'Empty message') });
    }
    let event;
    if (kind === 'send') {
      const text = must(clean(value, 2000), 'Empty message');
      must((permissions(uid, c) & 2048n) !== 0n, 'Missing SendMessages');
      if (!text.startsWith('/')) {
        message(cid, uid, { content: text });
        if (example) demo(text, uid, cid);
        return;
      }
      const [name, ...args] = text.slice(1).split(/\s+/);
      const cmd = state.commands.find((cmd) => cmd.name === name);
      let spec = cmd?.options || [];
      const resolved = { users: {}, members: {}, channels: {}, roles: {} };
      const parse = (options) => {
        if ([1, 2].includes(options[0]?.type)) {
          const sub = must(
            options.find((s) => s.name === args[0]),
            'Choose a subcommand'
          );
          args.shift();
          return [{ type: sub.type, name: sub.name, options: parse(sub.options || []) }];
        }
        if (!options.length && args.length)
          return args.map((v, i) => ({ name: 'arg' + (i + 1), type: 3, value: v }));
        const values = [];
        for (const [i, o] of options.entries()) {
          if (!args.length) {
            must(!o.required, 'Missing ' + o.name);
            continue;
          }
          let v =
            o.type === 3 && i === options.length - 1 ? args.splice(0).join(' ') : args.shift();
          if (v.startsWith(o.name + ':')) v = v.slice(o.name.length + 1);
          if ([4, 10].includes(o.type)) {
            v = Number(v);
            must(Number.isFinite(v), 'Enter a number');
          }
          if (o.type === 5) v = v === 'true';
          if ([6, 9].includes(o.type)) {
            const obj = must(
              getMember(v.replace(/\D/g, '')) ||
                state.members.find(
                  (x) => x.user.username.toLowerCase() === v.replace(/^@/, '').toLowerCase()
                ),
              'Unknown user'
            );
            v = obj.user.id;
            resolved.users[v] = obj.user;
            resolved.members[v] = obj;
          }
          if (o.type === 7) {
            const ch = must(
              getChannel(v.replace(/\D/g, '')) ||
                state.channels.find((x) => x.name === v.replace(/^#/, '')),
              'Unknown channel'
            );
            v = ch.id;
            resolved.channels[v] = ch;
          }
          if (o.type === 8) {
            const r = must(
              state.roles.find((r) => r.id === v.replace(/\D/g, '') || r.name === v),
              'Unknown role'
            );
            v = r.id;
            resolved.roles[v] = r;
          }
          values.push({ name: o.name, type: o.type, value: v });
        }
        return values;
      };
      const options = parse(spec);
      message(cid, uid, { content: text, privateTo: uid }, true);
      if (example) return demo(text, uid, cid);
      event = interact(uid, cid, 2, { id: cmd?.id || snow(), name, type: 1, options, resolved });
    } else if (kind === 'click') {
      const msg = must(
        state.messages.find(
          (x) => x.id === a.mid && x.channel_id === cid && (!x.privateTo || x.privateTo === uid)
        ),
        'Message unavailable'
      );
      const component = must(
        msg.components
          .flatMap((r) => r.components || [])
          .find((b) => b.custom_id === value && !b.disabled),
        'Unknown component'
      );
      if (example) return demo(value, uid, cid);
      const resolved = { users: {}, members: {}, roles: {}, channels: {} };
      for (const id of a.values || []) {
        if ([5, 7].includes(component.type) && getMember(id)) {
          resolved.members[id] = getMember(id);
          resolved.users[id] = getMember(id).user;
        }
        if ([6, 7].includes(component.type) && state.roles.some((r) => r.id === id))
          resolved.roles[id] = state.roles.find((r) => r.id === id);
        if (component.type === 8) resolved.channels[id] = must(getChannel(id));
      }
      event = interact(
        uid,
        cid,
        3,
        { custom_id: value, component_type: component.type, values: a.values, resolved },
        msg
      );
    } else if (kind === 'submit') {
      const form = must(state.modals[uid]);
      delete state.modals[uid];
      const components = form.components.map((r) => {
        const f = r.components?.[0] || r.component;
        return {
          type: 1,
          components: [
            { type: 4, custom_id: f.custom_id, value: String(a.values[f.custom_id] ?? '') }
          ]
        };
      });
      event = interact(uid, form.channel_id, 5, { custom_id: form.custom_id, components });
    } else throw Error('Unknown event');
    return event;
  }
  const buttons = (custom_id, label, style = 2) => [
    { type: 1, components: [{ type: 2, style, custom_id, label }] }
  ];
  const tickets = new Map();
  function demo(text, uid, cid) {
    const m = getMember(uid);
    const say = (content, components = [], privateTo = null) =>
      message(cid, bid, { content, components, privateTo });
    if (text === '/ticket' || text === '!ticket')
      return say(
        'How can we help? Open a private support channel.',
        buttons('new-ticket', 'Open ticket', 3)
      );
    if (text === 'new-ticket') {
      const prev = state.channels.find((c) => tickets.get(c.id) === uid);
      if (prev) return say('You already have a ticket in #' + prev.name, [], uid);
      const ch = addChannel({
        name: 'ticket-' + m.user.username.toLowerCase().replace(/\s+/g, '-'),
        permission_overwrites: [
          { id: gid, type: 0, deny: '1024', allow: '0' },
          { id: uid, type: 1, allow: '1024', deny: '0' }
        ]
      });
      tickets.set(ch.id, uid);
      message(ch.id, bid, {
        content: 'Welcome, ' + m.user.username + '. Describe the problem here.',
        components: buttons('close-ticket', 'Close ticket', 4)
      });
      say('Ticket created in #' + ch.name, [], uid);
      return;
    }
    if (text === 'close-ticket' && tickets.has(cid)) {
      if (tickets.get(cid) !== uid && !(permissions(uid, getChannel(cid)) & 8n))
        return say('Permission denied.', [], uid);
      tickets.delete(cid);
      dropChannel(cid);
      return;
    }
    if (text === '/ping' || text === '!ping')
      return say('Pong! This reply came from the offline demo.');
    if (text.startsWith('/ban ')) {
      const target = state.members.find(
        (x) =>
          x.user.username.toLowerCase() === text.slice(5).replace(/^@/, '').toLowerCase() ||
          x.user.id === text.slice(5).replace(/\D/g, '')
      );
      if (!(permissions(uid, getChannel(cid)) & 4n))
        return say('Missing permission: BanMembers.', [], uid);
      if (!target || target.user.id === uid) return say('Choose a different member.', [], uid);
      remove(target.user.id, true);
      return say(target.user.username + ' was banned.');
    }
    if (text.startsWith('/')) say('Try /ticket, /ping or /ban @Leo as Sam.', [], uid);
  }
  return {
    state,
    guild,
    permissions,
    input,
    emit,
    interact,
    interactions,
    respond,
    addRole,
    voice,
    getMember,
    getChannel,
    editMember,
    addChannel,
    dropChannel,
    remove,
    unban,
    message,
    updateMessage,
    deleteMessage,
    log,
    snow,
    must
  };
}
export function permissionsFor(state, id, c) {
  const gid = state.id,
    bid = state.bot.id;
  if (c?.type === 1 && c.recipients?.[0]?.id !== id && id !== bid) return 0n;
  const m = state.members.find((m) => m.user.id === id);
  if (!m) return 0n;
  const roles = state.roles.filter((r) => r.id === gid || m.roles.includes(r.id));
  let p = roles.reduce((v, r) => v | BigInt(r.permissions), 0n);
  if (id === state.owner_id || id === bid || p & 8n) return BigInt(ALL);
  const ovs = c?.permission_overwrites || [];
  for (const group of [
    ovs.filter((o) => o.id === gid),
    ovs.filter((o) => m.roles.includes(o.id)),
    ovs.filter((o) => o.id === id)
  ]) {
    let allow = 0n,
      deny = 0n;
    for (const o of group) {
      allow |= BigInt(o.allow || 0);
      deny |= BigInt(o.deny || 0);
    }
    p = (p & ~deny) | allow;
  }
  if (Date.parse(m.communication_disabled_until) > Date.now()) p &= ~2048n;
  return p;
}

export function seedLobby(model) {
  const s = model.state;
  model.message(s.channels[0].id, s.bot.id, {
    content: "Welcome! You're in a virtual Discord server.",
    embeds: [
      {
        title: 'Support desk',
        description:
          'Open a private channel to talk with the support team. Switch members to test who can see your ticket.',
        color: 0x41a5ef,
        fields: [
          { name: 'Status', value: '🟢  Available', inline: true },
          { name: 'Team', value: 'Moderators', inline: true }
        ]
      }
    ],
    components: [
      {
        type: 1,
        components: [
          {
            type: 2,
            style: 1,
            custom_id: 'new-ticket',
            label: 'Open ticket',
            emoji: { name: '🎫' }
          }
        ]
      }
    ]
  });
}
