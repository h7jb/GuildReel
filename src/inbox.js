import { isDM, permissionsFor } from './guild.js';

// Each simulated member has an independent inbox within the current server session.
export function mailbox(baseline = '0') {
  return {
    baseline,
    read: new Map(),
    saved: new Set(),
    level: 'mentions',
    levels: new Map(),
    muted: new Map(),
    suppressEveryone: false,
    suppressRoles: false,
    hideMuted: false,
    drafts: new Map(),
    lastGuildChannel: null
  };
}
export function mutedFor(box, c, time = Date.now()) {
  return [c.id, c.parent_id, c.guild_id].some((id) => id && box.muted.get(id) > time);
}
export function notificationLevel(box, c) {
  return box.levels.get(c.id) || box.levels.get(c.parent_id) || (isDM(c) ? 'all' : box.level);
}
export function inboxFor(state, uid, box, time = Date.now()) {
  const user = state.members.find((m) => m.user.id === uid);
  const channels = new Map(
    state.channels.filter((c) => permissionsFor(state, uid, c) & 1024n).map((c) => [c.id, c])
  );
  const messages = [],
    counts = new Map();
  let directCount = 0,
    mentionCount = 0;
  for (const m of state.messages) {
    const c = channels.get(m.channel_id);
    if (!c || (m.privateTo && m.privateTo !== uid)) continue;
    const incoming = m.author.id !== uid && !m.privateTo;
    const unread = !!incoming && BigInt(m.id) > BigInt(box.read.get(c.id) || box.baseline);
    const dm = isDM(c);
    const mention =
      !!incoming &&
      (m.mentions?.some((u) => u.id === uid) ||
        (!m.silentReply && m.referenced_message?.author.id === uid) ||
        (!dm &&
          ((!box.suppressEveryone && m.mention_everyone) ||
            (!box.suppressRoles && m.mention_roles?.some((id) => user.roles.includes(id))))));
    const muted = mutedFor(box, c, time),
      level = notificationLevel(box, c);
    const alert =
      unread &&
      !muted &&
      (level === 'all' || (level === 'mentions' && !!mention)) &&
      !(m.flags & 4096);
    if (unread && !muted) {
      const count = counts.get(c.id) || { unread: 0, pings: 0 };
      count.unread++;
      if (mention || dm) {
        count.pings++;
        if (dm) directCount++;
        else mentionCount++;
      }
      counts.set(c.id, count);
    }
    const saved = box.saved.has(m.id);
    if (unread || mention || saved)
      messages.push({ m, c, unread, mention: !!mention, saved, alert, muted });
  }
  return { messages, counts, directCount, mentionCount };
}
