// The virtual guild is shared by the static playground and local protocol server.
export const GUILD = '1100000000000000000',
  BOT = '1100000000000000001',
  MOD = '1100000000000000002',
  APP_ROLE = '1100000000000000003';
const ALL = '9007199254740991',
  BASIC = String(
    64n | 1024n | 2048n | 16384n | 32768n | 65536n | 1048576n | 2097152n | 2147483648n
  );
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
export const isDM = (c) => c?.type === 1 || c?.type === 3;
// Bot DMs keep Discord's single recipient. Local member conversations never go on the wire.
export function participants(c, botId) {
  if (!isDM(c)) return [];
  return c.localParticipants || [botId, c.recipients[0].id];
}
export function componentChildren(rows) {
  return rows.flatMap((r) => [
    ...(r.components ? componentChildren(r.components) : [r]),
    ...(r.accessory ? [r.accessory] : [])
  ]);
}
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
      id === APP_ROLE ||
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
    roles: [
      role(gid, '@everyone', BASIC, 0, 0),
      role(MOD, 'Moderators', ALL, 0x50cba0, 1),
      { ...role(APP_ROLE, bot.username, ALL, 0x93a5ff, 2), managed: true, tags: { bot_id: bid } }
    ],
    messages: [],
    commands: [],
    modals: {},
    profiles: {},
    audit: [],
    logs: [],
    voice_states: [],
    revision: 0
  };
  function emit(type, data) {
    state.revision++;
    if (data.localParticipants || getChannel(data.channel_id)?.localParticipants) return;
    dispatch(type, data);
  }
  function record(action, target, label, actor = bid, reason = null) {
    state.audit.unshift({
      id: snow(),
      action_type: action,
      target_id: target,
      user_id: actor,
      label,
      reason,
      changes: [],
      timestamp: now()
    });
    state.audit.length = Math.min(200, state.audit.length);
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
  state.members.push(makeMember(bot, [APP_ROLE]));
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
  function remove(id, ban = false, reason = null, actor = bid) {
    const m = must(getMember(id), 'Unknown member');
    must(id !== state.owner_id && id !== bid, 'The owner and runner cannot be removed');
    if (state.voice_states.some((v) => v.user_id === id)) voice(id, null);
    state.members.splice(state.members.indexOf(m), 1);
    if (ban) {
      state.bans.push({ user: m.user, reason });
      emit('GUILD_BAN_ADD', { guild_id: gid, user: m.user });
    }
    delete state.modals[id];
    delete state.profiles[id];
    record(ban ? 22 : 20, id, m.user.username, actor, reason);
    emit('GUILD_MEMBER_REMOVE', { guild_id: gid, user: m.user });
    log((ban ? 'Banned ' : 'Removed ') + m.user.username);
  }
  function unban(id, actor = bid) {
    const b = must(state.bans.find((b) => b.user.id === id));
    state.bans.splice(state.bans.indexOf(b), 1);
    record(23, id, b.user.username, actor);
    emit('GUILD_BAN_REMOVE', { guild_id: gid, user: b.user });
  }
  function editMember(id, body, actor = bid) {
    const m = must(getMember(id));
    if (Array.isArray(body.roles)) {
      const ids = [...new Set(body.roles)].filter((r) => r !== gid);
      must(
        ids.every((r) => state.roles.some((o) => o.id === r)),
        'Unknown role'
      );
      must(!ids.includes(APP_ROLE) || id === bid, 'Managed bot role');
      if (id === bid && !ids.includes(APP_ROLE)) ids.push(APP_ROLE);
      m.roles = ids;
    }
    for (const k of ['nick', 'communication_disabled_until', 'mute', 'deaf'])
      if (k in body) m[k] = body[k];
    record(body.roles ? 25 : 24, id, m.user.username, actor);
    emit('GUILD_MEMBER_UPDATE', { guild_id: gid, ...m });
    return m;
  }
  function voice(id, channel_id, options = {}) {
    const member = must(getMember(id));
    if (channel_id) {
      const c = getChannel(channel_id);
      must([2, 13].includes(c?.type), 'Select a voice channel');
      must((permissions(id, c) & 1049600n) === 1049600n, 'Missing Connect or ViewChannel');
    }
    const v = {
      guild_id: gid,
      channel_id,
      user_id: id,
      session_id: 'voice-' + id,
      member,
      deaf: member.deaf,
      mute: member.mute,
      self_deaf: !!options.self_deaf,
      self_mute: !!options.self_mute || !!options.self_deaf,
      self_video: false,
      suppress: false,
      request_to_speak_timestamp: null
    };
    state.voice_states = state.voice_states.filter((v) => v.user_id !== id);
    if (channel_id) state.voice_states.push(v);
    emit('VOICE_STATE_UPDATE', v);
  }
  function roleFields(r, body) {
    const next = {};
    if (body.permissions != null) {
      must(/^\d{1,20}$/.test(String(body.permissions)), 'Invalid permissions');
      next.permissions = String(body.permissions);
    }
    if (r.id !== gid) {
      if (body.name != null) next.name = must(clean(body.name, 100), 'Enter a role name');
      for (const k of ['hoist', 'mentionable']) if (k in body) next[k] = !!body[k];
      if (body.colors || body.color != null) {
        const color = Number(body.colors?.primary_color ?? body.color);
        must(Number.isInteger(color) && color >= 0 && color <= 0xffffff, 'Invalid role color');
        next.color = color;
        next.colors = { ...r.colors, ...body.colors, primary_color: color };
      }
    }
    Object.assign(r, next);
    return r;
  }
  function addRole(body, actor = bid) {
    must(state.roles.length < 250, 'Role limit reached');
    const r = roleFields(
      { ...role(snow(), 'new role', '0', 0, 1), hoist: false, mentionable: false },
      body
    );
    for (const other of state.roles)
      if (other.position > 0) {
        other.position++;
        emit('GUILD_ROLE_UPDATE', { guild_id: gid, role: other });
      }
    state.roles.push(r);
    record(30, r.id, r.name, actor);
    emit('GUILD_ROLE_CREATE', { guild_id: gid, role: r });
    return r;
  }
  function editRole(id, body, actor = bid) {
    const r = must(
      state.roles.find((r) => r.id === id),
      'Unknown role'
    );
    must(!r.managed, 'Managed bot role');
    roleFields(r, body);
    record(31, id, r.name, actor);
    emit('GUILD_ROLE_UPDATE', { guild_id: gid, role: r });
    return r;
  }
  function moveRoles(moves, actor = bid) {
    const ordered = [...state.roles].sort((a, b) => a.position - b.position);
    const targets = [...moves].sort((a, b) => a.position - b.position);
    for (const { id, position } of targets) {
      const index = ordered.findIndex((r) => r.id === id);
      if (id === gid && position === 0) continue;
      must(index > 0 && Number.isInteger(position), 'Invalid role position');
      const [r] = ordered.splice(index, 1);
      ordered.splice(Math.max(1, position), 0, r);
    }
    ordered.forEach((r, position) => {
      if (r.position === position) return;
      r.position = position;
      emit('GUILD_ROLE_UPDATE', { guild_id: gid, role: r });
    });
    if (moves.length) {
      record(31, moves[0].id, state.roles.find((r) => r.id === moves[0].id).name, actor);
      state.revision++;
    }
    return state.roles;
  }
  function deleteRole(id, actor = bid) {
    const r = must(
      state.roles.find((o) => o.id === id),
      'Unknown role'
    );
    must(id !== gid && id !== MOD && !r.managed, 'Protected role');
    state.roles.splice(state.roles.indexOf(r), 1);
    for (const o of state.roles)
      if (o.position > r.position) {
        o.position--;
        emit('GUILD_ROLE_UPDATE', { guild_id: gid, role: o });
      }
    for (const m of state.members)
      if (m.roles.includes(id)) {
        m.roles = m.roles.filter((rid) => rid !== id);
        emit('GUILD_MEMBER_UPDATE', { guild_id: gid, ...m });
      }
    for (const c of state.channels)
      if (c.permission_overwrites.some((o) => o.id === id)) {
        c.permission_overwrites = c.permission_overwrites.filter((o) => o.id !== id);
        emit('CHANNEL_UPDATE', c);
      }
    record(32, id, r.name, actor);
    emit('GUILD_ROLE_DELETE', { guild_id: gid, role_id: id });
  }
  function channelFields(c, body) {
    const next = {};
    if ('name' in body) next.name = must(clean(body.name, 100), 'Enter a channel name');
    if ('topic' in body) next.topic = clean(body.topic, 1024) || null;
    if ('parent_id' in body) {
      must(
        !body.parent_id || (c.type !== 4 && getChannel(body.parent_id)?.type === 4),
        'Unknown category'
      );
      next.parent_id = body.parent_id || null;
    }
    if ('permission_overwrites' in body) {
      next.permission_overwrites = body.permission_overwrites.map((o) => {
        const allow = String(o.allow || 0),
          deny = String(o.deny || 0);
        must(/^\d{1,20}$/.test(allow) && /^\d{1,20}$/.test(deny), 'Invalid channel permissions');
        return { id: String(o.id), type: [1, '1', 'member'].includes(o.type) ? 1 : 0, allow, deny };
      });
    }
    for (const k of ['nsfw', 'position', 'user_limit', 'bitrate']) if (k in body) next[k] = body[k];
    if ('rate_limit_per_user' in body) {
      const seconds = Number(body.rate_limit_per_user);
      must(Number.isInteger(seconds) && seconds >= 0 && seconds <= 21600, 'Invalid slowmode');
      next.rate_limit_per_user = seconds;
    }
    Object.assign(c, next);
    return c;
  }
  function editChannel(id, body, actor = bid) {
    const c = must(getChannel(id), 'Unknown channel');
    must(!isDM(c), 'Cannot edit a DM');
    const synced =
      c.type === 4 && body.permission_overwrites
        ? state.channels.filter(
            (k) =>
              k.parent_id === id &&
              JSON.stringify(k.permission_overwrites) === JSON.stringify(c.permission_overwrites)
          )
        : [];
    channelFields(c, body);
    record(11, id, c.name, actor);
    emit('CHANNEL_UPDATE', c);
    for (const child of synced) {
      child.permission_overwrites = structuredClone(c.permission_overwrites);
      emit('CHANNEL_UPDATE', child);
    }
    return c;
  }
  function addChannel(body, silent = false, actor = bid) {
    const type = { text: 0, voice: 2, category: 4, news: 5 }[body.type] ?? Number(body.type ?? 0);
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
      permission_overwrites: structuredClone(
        getChannel(body.parent_id)?.permission_overwrites || []
      ),
      rate_limit_per_user: 0,
      last_message_id: null,
      bitrate: 64000,
      user_limit: 0,
      flags: 0
    };
    channelFields(c, body);
    state.channels.push(c);
    if (!silent) {
      record(10, c.id, c.name, actor);
      emit('CHANNEL_CREATE', c);
    }
    return c;
  }
  for (const name of ['general', 'bot-testing', 'support', 'announcements'])
    addChannel({ name }, true);
  for (const name of ['Lounge', 'Gaming']) addChannel({ name, type: 2 }, true);
  function dropChannel(id, actor = bid) {
    const c = must(getChannel(id));
    state.channels.splice(state.channels.indexOf(c), 1);
    for (const sub of state.channels)
      if (sub.parent_id === id) {
        sub.parent_id = null;
        emit('CHANNEL_UPDATE', sub);
      }
    for (const v of state.voice_states.filter((v) => v.channel_id === id)) voice(v.user_id, null);
    state.messages = state.messages.filter((m) => m.channel_id !== id);
    if (!isDM(c)) record(12, id, c.name, actor);
    emit('CHANNEL_DELETE', c);
    return c;
  }
  function direct(id) {
    const recipient = must(getMember(id)).user;
    must(id !== bid, 'Choose a member');
    const existing = state.channels.find((c) => c.recipients?.[0].id === id);
    if (existing) return existing;
    const c = {
      type: 1,
      id: snow(),
      name: recipient.username,
      recipients: [recipient],
      permission_overwrites: [],
      last_message_id: null
    };
    state.channels.push(c);
    state.revision++;
    return c;
  }
  function conversation(uid, peers = [bid]) {
    must(getMember(uid) && uid !== bid, 'Choose a member');
    must(Array.isArray(peers) && peers.length && peers.length <= 9, 'Choose 1 to 9 members');
    if (peers.length === 1 && peers[0] === bid) return direct(uid);
    const ids = [uid, ...peers].sort();
    must(
      new Set(ids).size === ids.length && ids.every((id) => id !== bid && getMember(id)),
      'Invalid participants'
    );
    const existing = state.channels.find((c) => c.localParticipants?.join() === ids.join());
    if (existing) return existing;
    const c = {
      id: snow(),
      type: peers.length === 1 ? 1 : 3,
      localParticipants: ids,
      name: '',
      permission_overwrites: [],
      last_message_id: null
    };
    state.channels.push(c);
    state.revision++;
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
      channels: state.channels.filter((c) => !isDM(c)),
      threads: [],
      voice_states: state.voice_states,
      presences: state.members.filter((m) => !m.user.bot).map((m) => presence(m.user.id)),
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
  function presence(id) {
    const profile = state.profiles[id] || {};
    return {
      guild_id: gid,
      user: { id },
      status: profile.status || 'online',
      activities: profile.activity
        ? [{ type: 4, name: 'Custom Status', state: profile.activity }]
        : [],
      client_status: { desktop: profile.status || 'online' }
    };
  }
  function pin(msg, pinned, actor = bid) {
    must(!msg.privateTo, 'Private response');
    msg.pinned = pinned;
    msg.pinned_at = pinned ? now() : null;
    const c = must(getChannel(msg.channel_id));
    c.last_pin_timestamp =
      state.messages
        .filter((m) => m.channel_id === c.id && m.pinned)
        .map((m) => m.pinned_at)
        .sort()
        .at(-1) || null;
    if (!isDM(c)) record(pinned ? 74 : 75, msg.id, c.name, actor);
    emit('MESSAGE_UPDATE', msg);
    emit('CHANNEL_PINS_UPDATE', {
      guild_id: c.guild_id,
      channel_id: c.id,
      last_pin_timestamp: c.last_pin_timestamp
    });
  }
  function parseMentions(content, uid, c, allowed) {
    const text = content.replace(/\x60\x60\x60[\s\S]*?\x60\x60\x60|\x60[^\x60\n]*\x60/g, '');
    const accepts = (kind, id) =>
      !allowed || allowed.parse?.includes(kind) || (id && allowed[kind]?.includes(id));
    const ids = (pattern, kind) =>
      [...new Set([...text.matchAll(pattern)].map((m) => m[1]))].filter((id) => accepts(kind, id));
    const mentions = ids(/<@!?(\d+)>/g, 'users')
      .map((id) => getMember(id))
      .filter(Boolean)
      .map((m) => (isDM(c) ? m.user : { ...m.user, member: m }));
    const mention_roles = isDM(c) ? [] : ids(/<@&(\d+)>/g, 'roles');
    const mention_everyone =
      !isDM(c) &&
      !!accepts('everyone') &&
      /@(everyone|here)\b/.test(text) &&
      !!(permissions(uid, c) & 131072n);
    return { mentions, mention_roles, mention_everyone };
  }
  function message(cid, uid, body = {}, silent = false) {
    const c = must(getChannel(cid), 'Unknown channel'),
      member = must(getMember(uid), 'Unknown member');
    if (isDM(c)) must(permissions(uid, c) & 1024n, 'Unknown conversation');
    const content = String(body.content ?? '').slice(0, 4000);
    const msg = {
      id: snow(),
      channel_id: cid,
      ...(isDM(c) ? {} : { guild_id: gid, member: { ...member } }),
      author: member.user,
      content,
      timestamp: now(),
      edited_timestamp: null,
      tts: false,
      ...parseMentions(content, uid, c, body.allowed_mentions),
      attachments: body.attachments || [],
      embeds: body.embeds || (body.embed ? [body.embed] : []),
      pinned: false,
      type: 0,
      flags: body.flags || 0,
      components: body.components || [],
      message_reference: body.message_reference,
      privateTo: body.privateTo || null
    };
    if (body.message_reference?.message_id) {
      const ref = state.messages.find(
        (x) => x.id === body.message_reference.message_id && x.channel_id === cid && !x.privateTo
      );
      if (ref) {
        msg.referenced_message = { ...ref, referenced_message: undefined };
        msg.type = 19;
        if (body.allowed_mentions?.replied_user === false) msg.silentReply = true;
      }
    }
    state.messages.push(msg);
    if (state.messages.length > 500) state.messages.shift();
    if (!msg.privateTo) {
      c.last_message_id = msg.id;
    }
    if (!silent && !msg.privateTo) emit('MESSAGE_CREATE', msg);
    else state.revision++;
    return msg;
  }
  function updateMessage(m, body) {
    for (const key of ['content', 'embeds', 'components', 'flags', 'attachments'])
      if (key in body) m[key] = body[key];
    if ('content' in body) {
      m.content = String(m.content ?? '').slice(0, 4000);
      Object.assign(
        m,
        parseMentions(m.content, m.author.id, getChannel(m.channel_id), body.allowed_mentions)
      );
    }
    m.edited_timestamp = now();
    if (!m.privateTo) emit('MESSAGE_UPDATE', m);
    else state.revision++;
    return m;
  }
  function deleteMessage(m) {
    must(state.messages.includes(m), 'Unknown message');
    if (m.pinned) pin(m, false);
    state.messages.splice(state.messages.indexOf(m), 1);
    const c = getChannel(m.channel_id);
    if (c?.last_message_id === m.id)
      c.last_message_id =
        [...state.messages].reverse().find((x) => x.channel_id === c.id && !x.privateTo)?.id ||
        null;
    if (!m.privateTo)
      emit('MESSAGE_DELETE', { id: m.id, guild_id: m.guild_id, channel_id: m.channel_id });
    else state.revision++;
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
      ...(isDM(channel)
        ? { user: m.user }
        : {
            guild_id: gid,
            guild_locale: 'en-US',
            member: { ...m, permissions: String(permissions(uid, channel)) }
          }),
      channel,
      locale: 'en-US',
      version: 1,
      token,
      app_permissions: ALL,
      context: isDM(channel) ? 1 : 0,
      authorizing_integration_owners: { 0: isDM(channel) ? '0' : gid },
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
    const admin = state.owner_id;
    if (kind === 'unban') return unban(value, admin);
    if (kind === 'ban' || kind === 'kick')
      return remove(value, kind === 'ban', clean(a.reason, 512), admin);
    if (kind === 'profile') {
      const m = must(getMember(value));
      const p = a.profile;
      must(['online', 'idle', 'dnd', 'offline'].includes(p.status), 'Invalid status');
      must(/^#[0-9a-f]{6}$/i.test(p.banner), 'Invalid banner');
      must(
        !p.avatar ||
          (p.avatar.length <= 100000 &&
            /^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(p.avatar)),
        'Invalid avatar'
      );
      state.profiles[value] = {
        status: p.status,
        banner: p.banner,
        avatar: p.avatar || '',
        about: clean(p.about, 190),
        pronouns: clean(p.pronouns, 40),
        activity: clean(p.activity, 128)
      };
      if ((m.nick || '') !== clean(p.nick, 32))
        editMember(value, { nick: clean(p.nick, 32) || null }, admin);
      emit('PRESENCE_UPDATE', presence(value));
      return;
    }
    if (kind === 'timeout') {
      must(
        ![bid, admin].includes(value) && !(permissions(value) & 8n),
        'Cannot time out an administrator'
      );
      must(Number.isInteger(a.minutes) && a.minutes >= 0 && a.minutes <= 40320, 'Invalid duration');
      const until = a.minutes ? new Date(Date.now() + a.minutes * 60000).toISOString() : null;
      if (until && state.voice_states.some((v) => v.user_id === value)) voice(value, null);
      return editMember(value, { communication_disabled_until: until }, admin);
    }
    if (kind === 'role') return editMember(value, { roles: a.roles }, admin);
    if (kind === 'assignRole') {
      const m = must(getMember(value));
      const r = must(
        state.roles.find((r) => r.id === a.role && r.id !== gid && !r.managed),
        'Unknown role'
      );
      return editMember(
        value,
        { roles: a.add ? [...m.roles, r.id] : m.roles.filter((id) => id !== r.id) },
        admin
      );
    }
    if (kind === 'newRole') return addRole({ color: 0x5865f2, ...a.fields, name: value }, admin);
    if (kind === 'editRole') return editRole(value, a.fields, admin);
    if (kind === 'moveRole') return moveRoles([{ id: value, position: a.position }], admin);
    if (kind === 'deleteRole') return deleteRole(value, admin);
    if (kind === 'voice') return voice(uid, value || null, a);
    if (kind === 'dm') return conversation(uid, a.peers);
    if (kind === 'support' && example) return supportCenter();
    if (kind === 'newChannel')
      return addChannel(
        { ...a.fields, name: value, type: a.type, parent_id: a.parent || null },
        false,
        admin
      );
    if (kind === 'editChannel') return editChannel(cid, a.fields, admin);
    if (kind === 'deleteChannel') {
      must(!isDM(getChannel(cid)), 'Cannot delete a DM');
      return dropChannel(cid, admin);
    }
    if (kind === 'dismiss') {
      delete state.modals[uid];
      state.revision++;
      return;
    }
    const c = must(getChannel(cid), 'Choose a text channel'),
      m = must(getMember(uid));
    must((permissions(uid, c) & 1024n) !== 0n, 'Missing ViewChannel');
    if (['edit', 'delete', 'react', 'pin'].includes(kind)) {
      const msg = must(
        state.messages.find(
          (x) => x.id === a.mid && x.channel_id === cid && (!x.privateTo || x.privateTo === uid)
        ),
        'Message unavailable'
      );
      if (kind === 'pin') {
        must(permissions(uid, c) & (1n << 51n), 'Missing PinMessages');
        return pin(msg, !msg.pinned, uid);
      }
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
          emoji,
          ...(isDM(c) ? {} : { guild_id: gid, member: m })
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
    if (kind === 'embed') {
      must(
        !c.localParticipants && ![2, 4, 13].includes(c.type) && permissions(uid, c) & 2048n,
        'Unavailable in this channel'
      );
      const embed = value || {};
      must(
        embed.title || embed.description || embed.image || embed.fields?.length,
        'Add a title, description, image or field'
      );
      const fields = embed.fields || [];
      must(
        Array.isArray(fields) &&
          fields.length <= 25 &&
          fields.every((f) => f.name && f.value && f.name.length <= 256 && f.value.length <= 1024),
        'Invalid embed fields'
      );
      const lengths = [embed.title, embed.description, embed.author?.name, embed.footer?.text].map(
        (x) => String(x || '').length
      );
      must(
        lengths.every((n, i) => n <= [256, 4096, 256, 2048][i]) &&
          fields.reduce((n, f) => n + f.name.length + f.value.length, 0) +
            lengths.reduce((a, b) => a + b, 0) <=
            6000,
        'Embed too long'
      );
      return message(cid, bid, { embeds: [embed] });
    }
    if (kind === 'send') {
      const text = clean(value, 2000);
      must(text || a.attachments?.length, 'Empty message');
      if (a.attachments?.length) must(permissions(uid, c) & 32768n, 'Missing AttachFiles');
      must((permissions(uid, c) & 2048n) !== 0n, 'Missing SendMessages');
      if (!text.startsWith('/') || c.localParticipants || a.attachments?.length) {
        if (c.rate_limit_per_user && !(permissions(uid, c) & (8192n | 16n | (1n << 52n)))) {
          const last = [...state.messages]
            .reverse()
            .find((x) => x.channel_id === cid && x.author.id === uid && !x.privateTo);
          if (last) {
            const wait =
              c.rate_limit_per_user - Math.floor((Date.now() - Date.parse(last.timestamp)) / 1000);
            must(wait <= 0, 'Slowmode · ' + wait + 's');
          }
        }
        if (a.reply)
          must(
            state.messages.some((x) => x.id === a.reply && x.channel_id === cid && !x.privateTo),
            'Reply unavailable'
          );
        message(cid, uid, {
          content: text,
          attachments: a.attachments,
          message_reference: a.reply ? { channel_id: cid, message_id: a.reply } : undefined
        });
        if (example && !c.localParticipants) demo(text, uid, cid);
        return;
      }
      must(permissions(uid, c) & (1n << 31n), 'Missing UseApplicationCommands');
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
          if (
            o.type === 6 ||
            (o.type === 9 &&
              !state.roles.some((r) => r.id === v.replace(/\D/g, '') || r.name === v))
          ) {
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
            must(!isDM(ch) && permissions(uid, ch) & 1024n, 'Unknown channel');
            v = ch.id;
            resolved.channels[v] = ch;
          }
          if (o.type === 8 || (o.type === 9 && !resolved.users[v])) {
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
        componentChildren(msg.components).find((b) => b.custom_id === value && !b.disabled),
        'Unknown component'
      );
      if (example) return demo(value, uid, cid);
      if (component.type !== 2) {
        const count = new Set(a.values || []).size;
        must(
          count === a.values?.length &&
            count >= (component.min_values ?? 1) &&
            count <= (component.max_values ?? 1),
          'Invalid selection count'
        );
        if (component.type === 3)
          must(
            a.values.every((v) => component.options.some((o) => o.value === v)),
            'Invalid selection'
          );
      }
      const resolved = { users: {}, members: {}, roles: {}, channels: {} };
      for (const id of a.values || []) {
        if ([5, 7].includes(component.type) && getMember(id)) {
          resolved.members[id] = getMember(id);
          resolved.users[id] = getMember(id).user;
        }
        if ([6, 7].includes(component.type) && state.roles.some((r) => r.id === id))
          resolved.roles[id] = state.roles.find((r) => r.id === id);
        if (component.type === 8) {
          const selected = must(getChannel(id));
          must(!isDM(selected) && permissions(uid, selected) & 1024n, 'Unknown channel');
          resolved.channels[id] = selected;
        }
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
  function supportCenter() {
    const existing = state.channels.find((c) => c.supportDesk);
    if (existing) return existing;
    const team =
      state.roles.find((r) => r.supportTeam) ||
      addRole({ name: 'Support Team', color: 0x38b89a, hoist: true }, state.owner_id);
    team.supportTeam = true;
    const category = addChannel({ type: 4, name: 'Support Requests' });
    const desk = addChannel({
      name: 'submit-request',
      parent_id: category.id,
      permission_overwrites: [{ id: gid, type: 0, deny: '2048' }]
    });
    desk.supportDesk = true;
    const logChannel = addChannel({
      name: 'ticket-logs',
      parent_id: category.id,
      permission_overwrites: [
        { id: gid, type: 0, deny: '1024' },
        { id: team.id, type: 0, allow: '1024' }
      ]
    });
    logChannel.supportLog = true;
    const post = message(desk.id, bid, {
      embeds: [
        {
          author: { name: state.name + ' • Support' },
          title: 'Submit a request',
          description:
            '**Need a hand?** Open a private ticket below.\nInclude the steps to reproduce the issue and any relevant screenshots.\n\n> Never share a password or token.',
          fields: [
            { name: 'Visibility', value: 'You and the support team', inline: true },
            { name: 'Limit', value: 'One open ticket', inline: true }
          ],
          color: 0x5865f2,
          footer: { text: bot.username },
          timestamp: now()
        }
      ],
      components: buttons('new-ticket', 'Open ticket', 1)
    });
    post.demoKey = 'desk';
    return desk;
  }
  function ticketLog(ticket, actor, action) {
    const logChannel = state.channels.find((c) => c.supportLog && c.parent_id === ticket.parent_id);
    if (logChannel)
      message(logChannel.id, bid, {
        embeds: [
          {
            title: action + ' • #' + ticket.name,
            description: '<@' + actor + '>',
            color: action === 'Opened' ? 0x38b89a : 0xed4245,
            timestamp: now()
          }
        ]
      });
  }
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
      if (prev) return say('You already have a ticket in <#' + prev.id + '>', [], uid);
      const desk = state.channels.find((c) => c.supportDesk);
      const team = desk && state.roles.find((r) => r.supportTeam);
      const ch = addChannel({
        parent_id: desk?.parent_id,
        name: 'ticket-' + m.user.username.toLowerCase().replace(/\s+/g, '-'),
        permission_overwrites: [
          { id: gid, type: 0, deny: '1024', allow: '0' },
          ...(team ? [{ id: team.id, type: 0, allow: '1024' }] : []),
          { id: uid, type: 1, allow: '1024', deny: '0' }
        ]
      });
      tickets.set(ch.id, uid);
      ticketLog(ch, uid, 'Opened');
      const welcome = message(ch.id, bid, {
        content: 'Welcome, <@' + uid + '>. Describe the problem here.',
        components: buttons('close-ticket', 'Close ticket', 4)
      });
      welcome.demoKey = 'ticketWelcome';
      say('Ticket created in <#' + ch.id + '>', [], uid).demoKey = 'ticketLink';
      return;
    }
    if (text === 'close-ticket' && tickets.has(cid)) {
      if (
        tickets.get(cid) !== uid &&
        !(permissions(uid, getChannel(cid)) & 8n) &&
        !state.roles.some((r) => r.supportTeam && m.roles.includes(r.id))
      )
        return say('Permission denied.', [], uid);
      ticketLog(getChannel(cid), uid, 'Closed');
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
    editRole,
    moveRoles,
    deleteRole,
    editChannel,
    direct,
    pin,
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
  const m = state.members.find((m) => m.user.id === id);
  if (!m) return 0n;
  if (isDM(c)) return participants(c, bid).includes(id) ? BigInt(BASIC) | (1n << 51n) : 0n;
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
  if (Date.parse(m.communication_disabled_until) > Date.now()) p &= 1024n | 65536n;
  return p;
}

export function seedLobby(model) {
  const s = model.state;
  const welcome = model.message(s.channels[0].id, s.bot.id, {
    content: 'Welcome to **' + s.name + '**! 👋',
    embeds: [
      {
        title: 'Support desk',
        description: 'Need help? Open a private channel with our support team.',
        color: 0x5865f2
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
  welcome.demoKey = 'welcome';
  if (s.members.length > 3) {
    const [mina, leo, sam] = s.members;
    const cid = s.channels[0].id;
    const q = model.message(cid, leo.user.id, { content: 'Can everyone see my ticket?' });
    q.demoKey = 'question';
    const reply = model.message(cid, sam.user.id, {
      content:
        'Just you and the moderators. Try opening one here or in <#' + s.channels[2].id + '>.',
      message_reference: { message_id: q.id, channel_id: cid }
    });
    reply.demoKey = 'answer';
    model.input({ kind: 'react', uid: mina.user.id, cid, mid: reply.id, value: '👍' });
  }
}
