const $ = (id) => document.getElementById(id);
function face(index, size = 39) {
  const color = [
    '#ffad8d',
    '#77dfc9',
    '#ffda84',
    '#56b6f6',
    '#d0abff',
    '#ff829f',
    '#93bafa',
    '#f8be76',
    '#8ee2e5'
  ][index];
  const shapes = [
    '<path d="M4 28V17L6 6l9 6h10l9-6 2 12v10" fill="#492b40"/><ellipse cx="20" cy="24" rx="14" ry="11" fill="#ffdfbc"/>',
    '<path d="M4 25q1-11 6-13Q6 3 12 3q5 0 5 8h6q0-8 6-8 5 0 2 10 6 5 5 14" fill="#23545b"/><ellipse cx="20" cy="24" rx="14" ry="11" fill="#acf3dc"/>',
    '<rect x="5" y="12" width="30" height="23" rx="10" fill="#fff0b7"/><path d="M4 16Q5 2 19 4q14-1 16 12H2" fill="#884c33"/><path d="M6 16h32" stroke="#4d3433" stroke-width="3"/>',
    '<rect x="4" y="10" width="32" height="23" rx="9" fill="#153249"/><path d="M20 10V5" stroke="#153249" stroke-width="2"/><circle cx="20" cy="5" r="2.5" fill="#fff"/>',
    '<path fill="#634988" d="M6 32Q0 4 18 9L27 4 26 10Q39 13 34 33Z"/><ellipse cx="20" cy="24" rx="13" ry="11" fill="#ffebdf"/>',
    '<circle cx="9" cy="12" r="6" fill="#75335c"/><circle cx="31" cy="12" r="6" fill="#75335c"/><ellipse cx="20" cy="23" rx="16" ry="13" fill="#fff3df"/><ellipse cx="20" cy="28" rx="7" ry="5" fill="#f8bbba"/>',
    '<ellipse cx="20" cy="22" rx="15" ry="14" fill="#284d91"/><path fill="#e6f4ff" d="M8 27Q9 13 20 17Q31 13 32 27Q19 44 8 27"/>',
    '<path d="M4 28V9l11 6h10l11-6v19" fill="#b95226"/><ellipse cx="20" cy="24" rx="15" ry="11" fill="#fff0cd"/><path d="M16 13l4 8 4-8" fill="#b95226"/>',
    '<path d="M9 14Q7-3 15 4l3 10h4l3-10q8-7 6 10c15 28-37 28-22 0" fill="#fff9f3"/>'
  ];
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 40 40"><rect width="40" height="40" rx="' +
    (index === 3 ? 12 : 20) +
    '" fill="' +
    color +
    '"/>' +
    shapes[index] +
    '<path d="M14 21v3m12-3v3m-9 4q3 3 6 0" stroke="' +
    (index === 3 ? '#bdedff' : '#31233c') +
    '" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>'
  );
}

const paths = {
  bell: 'M4 16h16l-2-4V9A6 6 0 0 0 6 9v3zM10 20q2 2 4 0M12 2v1',
  mutebell: 'M3 3l18 18M6 7v5l-2 4h12M10 20q2 2 4 0M10 3q8-1 8 6v3',
  inbox: 'M3 13l3-9h12l3 9v6H3zM3 13h5l2 3h4l2-3h5',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  addUser: 'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 20q0-6 7-6t7 6M16 9h6M19 6v6',
  embed: 'M3 3h18v18H3zM7 3v18M11 8h6M11 12h6M11 16h3',
  apps: 'M3 3h7v7H3zM3 14h7v7H3zM14 14h7v7h-7zM17 3v7M14 6.5h7',

  gear: 'M10 2h4l.6 2.7 2 .9L19 4.3l2.7 3-1.4 2.3.7 2.1 2 1-.8 3.8-2.7.2-1.4 1.7.4 2.4-3.4 1.6-1.9-2h-2.4l-1.9 2-3.4-1.6.4-2.4-1.4-1.7-2.7-.2L1 12.7l2-1 .7-2.1-1.4-2.3L5 4.3l2.4 1.3 2-.9z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v4',
  phones: 'M3 16v-4a9 9 0 0 1 18 0v4M3 13h4v8H5a2 2 0 0 1-2-2zm18 0h-4v8h2a2 2 0 0 0 2-2z',
  pin: 'M14 2l8 8m-2-2-6 7-.5 4L5 10.5l4-.5 7-6M9 15l-7 7',
  chat: 'M21 12a9 9 0 0 1-13 8l-6 2 2-6a9 9 0 1 1 17-4ZM8 12h.1M12 12h.1M16 12h.1',
  at: 'M16 8v5a2.5 2.5 0 0 0 5 0v-1a9 9 0 1 0-4 7.5M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
  pen: 'M14 5l5 5M3 21l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L4 16Z',
  up: 'M6 15l6-6 6 6',
  back: 'M10 5 3 12l7 7M3 12h18',
  reply: 'M10 6 3 12l7 6v-4c5 0 8 0 11 5 0-7-2-10-11-10z',
  check: 'M4 12l5 5L20 6',
  more: 'M5 12h.25M12 12h.25M19 12h.25',
  copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2',
  announce: 'M3 9h6l11-5v16L9 15H3ZM7 15l2 6h3l-1-5',
  terminal: 'M3 4h18v16H3z M7 9l3 3-3 3m6 0h4',
  help: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17v.1',
  bot: 'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2M12 7V3H9M8 12v3m8-3v3M1 12v4m22-4v4',
  plus: 'M5 12h14M12 5v14',
  x: 'M5 5l14 14M19 5 5 19',
  down: 'M6 9l6 6 6-6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  hash: 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
  users: 'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20v-1q0-5 8-5t8 5v1z M17 5q5 3 0 6M20 15q3 1 2 5',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  smile: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M8 9v1m8-1v1M8 15q4 4 8 0',
  send: 'M3 3l19 9-19 9 3-9zM6 12h15',
  sliders: 'M3 7h3m4 0h11M3 17h11m4 0h3M6 5h4v4H6zM14 15h4v4h-4z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  github:
    'M9 21v-2q0-2 1-2.5C2 15 4 8 5.5 7Q5 5 6 3q1 0 4 1.5a9 9 0 0 1 4 0Q17 3 18 3q1 2 .5 4C20 8 22 15 14 16.5q1 .5 1 2.5v2M9 19q-4 1-5-1l-2-2',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
  lock: 'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
  folder: 'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM3 10h18',
  swap: 'M4 8h16l-4-4M20 16H4l4 4',
  crown: 'M2 6l5 4 5-6 5 6 5-4-3 12H5zM6 21h12',
  film: 'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4M17 9h4M3 15h4M17 15h4',
  shield: 'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q8 9 0 18-8-9 0-18'
};
const icon = (name, size = 19) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
for (const el of document.querySelectorAll('[data-icon]'))
  el.innerHTML = icon(el.dataset.icon, el.closest('.rail') ? 23 : 19);
const html = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x]
  );
const repo = 'https://github.com/h7jb/GuildReel';
const key =
  location.hostname === '127.0.0.1' && /^#[a-f0-9]{48}$/.test(location.hash)
    ? location.hash.slice(1)
    : '';
let ar = false,
  sim,
  s,
  epoch = -1,
  revision = -1,
  status,
  projectName,
  uid,
  cid,
  toastTimer,
  modalId,
  lastDir = '',
  lastEntry = '';
const tr = (en, arabic) => (ar ? arabic : en);
const main = document.querySelector('main'),
  dialog = $('dialog'),
  draft = $('draft'),
  stream = $('stream');
const closed = new Set();
const member = (id) => s.members.find((m) => m.user.id === id);
const channel = (id) => s.channels.find((c) => c.id === id);
const titleOf = (m) => m?.nick || m?.user.username;
const visible = (c) => !!(permissionsFor(s, uid, c) & 1024n);
const texts = () => s.channels.filter((c) => ![2, 4, 13].includes(c.type) && visible(c));
const playing = () => ['online', 'starting', 'disconnected'].includes(status);
const settings = () => ({
  name: s.name,
  count: s.members.length - 1,
  botName: s.bot.username,
  guildId: s.id,
  botId: s.bot.id
});
function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3500);
}
function failed(e) {
  if (floating?.open) floating.querySelector('.err').textContent = e.message;
  else if (dialog.open && $('err')) $('err').textContent = e.message;
  else toast(e.message);
}
async function request(path, body = {}) {
  const upload = body instanceof FormData;
  const r = await fetch('/' + path, {
    method: 'POST',
    headers: { 'X-GuildReel': key, ...(!upload && { 'Content-Type': 'application/json' }) },
    body: upload ? body : JSON.stringify(body)
  });
  if (r.status === 204) return;
  const data = await r.json();
  if (!r.ok) throw Error(data.message);
  return data;
}
function apply(snapshot) {
  if (
    !snapshot ||
    snapshot.epoch < epoch ||
    (snapshot.epoch === epoch && snapshot.data.revision < revision)
  )
    return;
  const fresh = epoch !== snapshot.epoch;
  if (fresh) {
    closeFloat();
    actions.detach();
    replyId = '';
    uid = cid = null;
    closed.clear();

    modalId = null;
    draft.value = '';
    $('search').value = '';
  }
  const prev = status;
  ({ epoch, data: s, status, project: projectName } = snapshot);

  if (fresh) resetDesktop();
  revision = s.revision;
  if (status === 'exited' && prev !== status) {
    $('console').hidden = false;
    toast(tr('Project stopped. Check the console.', 'توقف المشروع. راجع السجل.'));
  }
  render(fresh);
}
function demo(config) {
  sim = guildModel(config);
  seedLobby(sim);
  apply({ data: sim.state, epoch: epoch + 1, status: 'demo', project: null });
}
async function act(kind, value, other = {}) {
  const action = { kind, value, uid, cid, ...other };
  const file = kind === 'send' && $('upload').files[0];
  if (key && file) {
    const body = new FormData();
    body.set('payload_json', JSON.stringify({ action, epoch }));
    body.set('files[0]', file);
    apply(await request('input', body));
  } else if (key) apply(await request('input', { action, epoch }));
  else {
    sim.input(action, true);
    render();
  }
}
async function sync() {
  try {
    apply(await request('snapshot', { since: epoch + ':' + revision }));
  } catch (e) {
    toast(
      tr('Local server unavailable. Check the terminal.', 'تأكد أن التطبيق المحلي لا يزال يعمل.')
    );
  }
  setTimeout(sync, document.hidden ? 1500 : 380);
}
function avatar(user, size = 35) {
  const custom = s.profiles[user.id]?.avatar;
  if (custom)
    return `<img class="avatar" width="${size}" height="${size}" alt="" src="${html(custom)}">`;
  const n = seedNames.indexOf(user.username);
  if (user.bot || (n >= 0 && n < 8)) return face(user.bot ? 3 : n < 3 ? n : n + 1, size);
  const bg = ['#a95648', '#286da3', '#357f70', '#996230', '#b34e68', '#29788b'][
    Number(user.id.slice(-3)) % 6
  ];
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${bg}"/><text x="20" y="26" font-size="18" font-weight="600" fill="#fff" text-anchor="middle">${html([...user.username][0]?.toUpperCase())}</text></svg>`;
}
const portrait = (u, size = 34) =>
  `<span class="portrait ${presenceOf(u)}">${avatar(u, size)}</span>`;
function tint(m) {
  const r = s.roles
    .filter((r) => m?.roles.includes(r.id) && r.color)
    .sort((a, b) => b.position - a.position)[0];
  return r ? color(r.color) : '';
}
const color = (n) => '#' + (Number(n) & 0xffffff).toString(16).padStart(6, '0');
const button = (act, label, id = '', cls = 'plain') =>
  `<button type="button" class="${cls}" data-act="${act}" data-id="${html(id)}">${label}</button>`;
function person(m) {
  const u = m.user;
  const activity = isTimedOut(m) ? tr('Timed out', 'مهلة مؤقتة') : activityOf(u);
  return button(
    'person',
    `${portrait(u)}<span class="memberName" style="color:${tint(m)}">${html(titleOf(m))}${activity ? '<small>' + html(activity) + '</small>' : ''}</span>${u.id === s.owner_id ? '<i style="color:#ffca65">' + icon('crown', 15) + '</i>' : ''}${u.bot ? '<span class="badge">APP</span>' : ''}${uid === u.id ? '<span class="me">' + tr('YOU', 'أنت') + '</span>' : ''}`,
    u.id,
    'person ' + presenceOf(u)
  );
}
const appStatus = () =>
  ({
    demo: tr('Built-in demo', 'بوت تجريبي'),
    online: tr('Online', 'متصل'),
    starting: tr('Starting…', 'جاري التشغيل'),
    disconnected: tr('Reconnecting', 'إعادة الاتصال'),
    exited: tr('Exited', 'توقف'),
    stopped: tr('Stopped', 'متوقف')
  })[status];
function group(id, title, items, voice = false) {
  return (
    `<div class="group">${button('toggle', html(title) + icon('down', 14), id, '')}<button data-act="addChannel" data-id="${html(id)}" title="${tr('Create channel', 'إنشاء قناة')}">${icon('plus', 17)}</button></div>` +
    (closed.has(id)
      ? ''
      : items
          .filter((c) => c.id === cid || !box().hideMuted || !mutedChannel(c))
          .map((c) => {
            const v = [2, 13].includes(c.type),
              who = s.voice_states.filter((x) => x.channel_id === c.id);
            return (
              '<div class="channelRow">' +
              button(
                v ? 'voice' : 'channel',
                icon(
                  c.type === 5 || c.name === 'announcements'
                    ? 'announce'
                    : c.type === 1
                      ? 'at'
                      : v
                        ? 'sound'
                        : c.permission_overwrites?.some((o) => BigInt(o.deny || 0) & 1024n)
                          ? 'lock'
                          : 'hash',
                  21
                ) +
                  '<span>' +
                  html(c.name) +
                  '</span>' +
                  badge(activity.counts.get(c.id)?.pings),
                c.id,
                'item ' +
                  (cid === c.id
                    ? 'active'
                    : mutedChannel(c)
                      ? 'muted'
                      : activity.counts.has(c.id)
                        ? 'new'
                        : '')
              ) +
              control('channelInfo', 'gear', tr('Edit Channel', 'تعديل القناة'), c.id) +
              '</div>' +
              who
                .map((v) => `<small class="voice">${html(titleOf(member(v.user_id)))}</small>`)
                .join('')
            );
          })
          .join(''))
  );
}
function panels() {
  const me = member(uid),
    view = s.channels.filter(visible);
  showDock(me);
  if (homeView()) return homePanels(view);
  $('guild').textContent = s.name;
  $('location').innerHTML =
    document.querySelector('.server svg').outerHTML + '<span>' + html(s.name) + '</span>';
  view.sort((a, b) => a.position - b.position);
  const cats = view.filter((c) => c.type === 4),
    roots = view.filter((c) => !cats.some((k) => k.id === c.parent_id));
  let items =
    button(
      'commands',
      icon('terminal') + '<span>' + tr('Commands', 'الأوامر') + '</span><small>/</small>',
      '',
      'item top'
    ) +
    button(
      'bans',
      icon('shield') +
        '<span>' +
        tr('Moderation', 'الإشراف') +
        '</span>' +
        (s.bans.length ? '<small>' + s.bans.length + '</small>' : ''),
      '',
      'item top'
    );
  items +=
    button('roles', icon('users') + '<span>' + roleTitle() + '</span>', '', 'item top') + '<hr>';
  if (status === 'demo' && !s.channels.some((c) => c.supportDesk))
    items += button(
      'support',
      icon('folder') + '<span>' + tr('Support Center', 'مركز الدعم') + '</span>' + icon('plus', 15),
      '',
      'item top'
    );
  items += group(
    'text',
    tr('Text Channels', 'القنوات النصية'),
    roots.filter((c) => [0, 5, 15].includes(c.type))
  );
  for (const c of cats)
    items += group(
      c.id,
      c.name,
      view.filter((k) => k.parent_id === c.id && k.type !== 4)
    );
  items += group(
    'voice',
    tr('Voice Channels', 'القنوات الصوتية'),
    roots.filter((c) => [2, 13].includes(c.type))
  );
  const inCall = s.voice_states.find((v) => v.user_id === uid);
  if (inCall) items += button('leave', tr('Disconnect', 'قطع الاتصال'), '', 'plain');
  $('channels').innerHTML = items;
  $('botbox').innerHTML =
    `<div class="status">${avatar(s.bot, 35)}<div><strong>${html(s.bot.username)}</strong><small><span class="pip ${['online', 'demo'].includes(status) ? 'on' : playing() ? 'busy' : ''}"></span>${appStatus()}${projectName ? ' · ' + html(projectName) : ''}</small></div></div>` +
    (projectName
      ? '<div class="row">' +
        button('restart', tr('Restart', 'إعادة تشغيل')) +
        (playing()
          ? button('stop', tr('Stop', 'إيقاف'), '', 'danger')
          : button('bot', tr('Folder', 'المجلد'), '', 'action')) +
        '</div>'
      : button('bot', icon('folder', 17) + tr('Run my bot', 'تشغيل بوتي'), '', 'action'));
  showMembers();
}
function components(list, mid) {
  return (list || [])
    .map((row) => {
      if ([9, 10, 11, 12, 14, 17].includes(row.type)) return richComponent(row, mid);
      const out = (row.components || [row])
        .map((c) => {
          const attrs = `data-mid="${html(mid)}" data-id="${html(c.custom_id)}" ${c.disabled || !c.custom_id ? 'disabled' : ''}`;
          if (c.type === 2 && c.style === 5 && !c.disabled)
            return richLink(c.url, html(c.label || c.url) + ' ↗', 'plain');
          if (c.type === 2)
            return `<button data-act="component" ${attrs} class="${['plain', 'action', 'plain', 'action success', 'danger'][c.style] || 'plain'}">${html([c.emoji?.name, c.label].filter(Boolean).join(' '))}</button>`;
          if ([3, 5, 6, 7, 8].includes(c.type)) {
            let opts = c.options || [];
            if ([5, 7].includes(c.type))
              opts = s.members.map((m) => ({ label: titleOf(m), value: m.user.id }));
            if ([6, 7].includes(c.type))
              opts = opts.concat(s.roles.map((r) => ({ label: r.name, value: r.id })));
            if (c.type === 8)
              opts = s.channels
                .filter((ch) => !isDM(ch) && visible(ch))
                .map((ch) => ({ label: ch.name, value: ch.id }));
            if (c.max_values > 1 || c.min_values === 0)
              return `<button class="plain" data-act="multi" ${attrs}>${html(c.placeholder || tr('Choose options', 'اختر الخيارات'))} ${icon('down', 15)}</button><template><select>${opts.map((o) => `<option value="${html(o.value)}">${html(o.label)}</option>`).join('')}</select></template>`;
            return `<select ${attrs}><option value="">${html(c.placeholder || 'Select…')}</option>${opts.map((o) => `<option value="${html(o.value)}">${html(o.label)}</option>`).join('')}</select>`;
          }
          return '';
        })
        .join('');
      return '<div class="buttons">' + out + '</div>';
    })
    .join('');
}
function messageView(m, index, messages) {
  const u = m.author,
    me = member(u.id);
  const sections = (m.embeds || []).map((e) => embedView(e, m)).join('');
  const prev = messages[index - 1];
  const ref = demoContent(m.referenced_message);
  const grouped =
    prev &&
    !ref &&
    !m.privateTo &&
    !prev.privateTo &&
    prev.author.id === u.id &&
    Date.parse(m.timestamp) - Date.parse(prev.timestamp) < 7 * 60000 &&
    dateText(prev.timestamp) === dateText(m.timestamp);
  const time = new Date(m.timestamp).toLocaleTimeString(ar ? 'ar' : 'en', {
    hour: 'numeric',
    minute: '2-digit'
  });
  const name = html(titleOf(me) || u.username);
  const reply = ref
    ? button(
        'locate',
        icon('reply', 14) +
          avatar(ref.author, 16) +
          '<b>' +
          html(ref.author.username) +
          '</b><span>' +
          html(ref.content || ref.embeds[0]?.title) +
          '</span>',
        ref.id,
        'reference'
      )
    : '';
  const reactions = (m.reactions || [])
    .map((r) =>
      button(
        'quickReact',
        html(r.emoji.name) + ' ' + Number(r.count),
        r.emoji.name,
        'reaction ' + (r.users?.includes(uid) ? 'mine' : '')
      )
    )
    .join('');
  const divider =
    prev && dateText(m.timestamp) !== dateText(prev.timestamp)
      ? '<div class="line"><small>' + dateText(m.timestamp) + '</small></div>'
      : '';
  return (
    divider +
    `<article id="message-${m.id}" data-id="${m.id}" class="msg ${m.privateTo ? 'private' : ''} ${grouped ? 'grouped' : ''}">
    ${button('person', avatar(u, 40), u.id, 'msgAvatar')}
    <div>${reply}<div class="author">
    <button class="authorName" data-act="person" data-id="${u.id}" style="color:${tint(me)}">${name}</button>
    ${u.bot ? '<em>APP</em>' : ''}<small>${time}</small>${m.pinned ? icon('pin', 13) : ''}
    ${m.privateTo ? '<small>' + tr('Only you can see this', 'ظاهرة لك فقط') + '</small>' : ''}</div>
    <div class="copy" dir="auto">${formatted(m.content)}${m.edited_timestamp ? ' <small>' + tr('(edited)', '(معدلة)') + '</small>' : ''}</div>${sections}${attachments(m)}${components(m.components, m.id)}${reactions}
    <div class="options">${control('bookmark', 'bookmark', saveLabel(m.id), m.id, box().saved.has(m.id) ? 'marked' : '')}${!m.privateTo ? control('reply', 'reply', tr('Reply', 'رد'), m.id) : ''}${control('msgMenu', 'more', tr('More', 'المزيد'), m.id)}</div>
    </div></article>`
  );
}
function chat(bottom = false) {
  if (cid === 'friends') return;
  const c = channel(cid),
    q = $('search').value.trim().toLowerCase();
  const stick = bottom || stream.scrollHeight - stream.scrollTop - stream.clientHeight < 110;
  renderReply();
  $('channelIcon').innerHTML = icon(
    isDM(c) ? 'at' : c?.type === 5 || c?.name === 'announcements' ? 'announce' : 'hash',
    22
  );
  $('channel').textContent = isDM(c) ? dmName(c) : c?.name || tr('No channel', 'لا توجد قناة');
  $('topic').textContent =
    c?.topic ||
    (c?.permission_overwrites?.length
      ? tr('Restricted channel', 'قناة مقيدة')
      : c?.name === 'general'
        ? tr('Chat, questions & support', 'دردشة وأسئلة ودعم')
        : '');
  const messages = s.messages
    .map(demoContent)
    .filter(
      (m) =>
        m.channel_id === cid &&
        (!m.privateTo || m.privateTo === uid) &&
        (!q ||
          [m.content, m.author.username, JSON.stringify(m.embeds)]
            .join(' ')
            .toLowerCase()
            .includes(q))
    );
  const greet = isDM(c)
    ? html(dmName(c))
    : c
      ? ar
        ? 'أهلاً بك في <bdi dir="ltr">#' + html(c.name) + '</bdi>'
        : 'Welcome to #' + html(c.name) + '!'
      : tr('Create a text channel', 'أنشئ قناة نصية');
  const tip = isDM(c)
    ? tr('This is the beginning of your direct messages.', 'هذه بداية الرسائل الخاصة.')
    : status === 'demo' && c?.name === 'general'
      ? tr(
          'Try /ping or /ticket, or choose a member to test their permissions.',
          'جرّب ‎/ping أو ‎/ticket أو اختر عضوا لاختبار صلاحياته.'
        )
      : tr('This is the beginning of this channel.', 'هذه بداية القناة.');
  $('chat').innerHTML =
    (q
      ? '<div class="intro">' + messages.length + ' ' + tr('results', 'نتائج') + '</div>'
      : `<div class="intro">${isDM(c) ? dmAvatar(c, 76) : '<i>' + icon('hash', 47) + '</i>'}<h1>${greet}</h1><p>${tip}</p></div>`) +
    (messages.length
      ? '<div class="line"><small>' +
        new Date(messages[0].timestamp).toLocaleDateString(ar ? 'ar' : 'en', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }) +
        '</small></div>'
      : '') +
    messages.map(messageView).join('');
  if (stick) stream.scrollTop = stream.scrollHeight;
  draft.disabled = !c || !(permissionsFor(s, uid, c) & 2048n);
  draft.dir = draft.value ? 'auto' : ar ? 'rtl' : 'ltr';
  draft.placeholder = draft.disabled
    ? tr('You cannot send messages here', 'لا يمكنك الإرسال هنا')
    : isDM(c)
      ? tr('Message @', 'رسالة إلى ‎@') + dmName(c)
      : tr('Message #', 'رسالة إلى ‎#') + c.name;
  $('sendBtn').disabled = draft.disabled;
  for (const el of $('send').querySelectorAll('button[type=button]')) el.disabled = draft.disabled;
}
function render(bottom = false) {
  if (!member(uid)) {
    uid = s.members.find((m) => !m.user.bot).user.id;
    draft.value = replyId = $('search').value = '';
    actions.detach();
    actions.closeNotice();
    closeFloat();
    if (isDM(channel(cid))) cid = 'friends';
  }
  if (cid !== 'friends' && !texts().some((c) => c.id === cid)) {
    cid = texts().find((c) => !isDM(c))?.id;
    restoreDraft();
    actions.detach();
    $('search').value = '';
    bottom = true;
  }
  desktopState(bottom);
  panels();
  chat(bottom);
  $('output').textContent = s.logs.join('\n') || tr('No activity yet.', 'لا توجد سجلات بعد.');
  $('console').scrollTop = $('console').scrollHeight;
  const modal = s.modals[uid];
  refreshFloat();
  if (!dialog.open && !floating.open && modal && modalId !== modal.custom_id) showModal(modal);
}

function popup(title, content, submit = '', save) {
  closeFloat();
  dialog.className = '';
  dialog.oncancel = null;
  dialog.innerHTML = `<form id="editor"><div class="row"><h2>${html(title)}</h2><span class="grow"></span>${button('close', icon('x'), '', '')}</div>${content}<div id="err" class="err" role="alert"></div>${submit ? '<div class="end">' + button('close', tr('Cancel', 'إلغاء')) + '<button class="action">' + html(submit) + '</button></div>' : ''}</form>`;
  if (!dialog.open) dialog.showModal();
  $('editor').onsubmit = async (e) => {
    e.preventDefault();
    if (!save) return;
    const form = e.currentTarget;
    try {
      if (e.submitter) e.submitter.disabled = true;
      await save(new FormData(form));
      if ($('editor') === form) dialog.close();
    } catch (e) {
      failed(e);
    } finally {
      if (e.submitter) e.submitter.disabled = false;
    }
  };
  dialog.querySelector('input:not([type=checkbox]), textarea')?.focus();
}
const field = (id, label, value = '', attrs = 'required maxlength="50"') =>
  `<label for="${id}">${html(label)}</label><input id="${id}" name="${id}" dir="auto" value="${html(value)}" ${attrs}>`;
const saveText = () => tr('Save', 'حفظ');
const simple = (kind, label, value = '') =>
  popup(label, field('value', label, value), saveText(), (fd) => act(kind, fd.get('value')));
function configForm() {
  return (
    field('name', tr('Server name', 'اسم السيرفر'), s.name) +
    field(
      'count',
      tr('Simulated members (1–1,000) + 1 bot', 'عدد الأعضاء (١–١٠٠٠) بالإضافة إلى بوت'),
      s.members.length - 1,
      'required type="number" min="1" max="1000"'
    ) +
    field('botName', tr('Bot name', 'اسم البوت'), s.bot.username) +
    '<details><summary>' +
    tr('Custom IDs', 'معرّفات مخصصة') +
    '</summary>' +
    field('guildId', 'Server ID', s.id, 'required pattern="[0-9]{17,19}"') +
    field('botId', 'Bot ID', s.bot.id, 'required pattern="[0-9]{17,19}"') +
    '</details>'
  );
}
function readConfig(fd) {
  return Object.fromEntries(
    ['name', 'count', 'botName', 'guildId', 'botId'].map((k) => [k, fd.get(k)])
  );
}
const resetNote = () =>
  '<p>' +
  tr(
    'Starts a fresh server. Current messages and changes will be cleared.',
    'ينشئ سيرفر جديد ويمسح الرسائل والتعديلات الحالية.'
  ) +
  '</p>';
const download = () =>
  `<p><a class="action" href="${repo}/archive/refs/heads/main.zip">${tr('Download GuildReel ZIP', 'تحميل GuildReel ZIP')}</a></p>`;
function botDialog() {
  if (!key) {
    popup(
      tr('Run a local bot', 'شغّل بوتك محليًا'),
      `<p>${tr('This page runs the demo bot. To choose a folder and start a real project, run GuildReel locally.', 'هذه الصفحة للبوت التجريبي. لاختيار مجلد بوتك وتشغيله، شغّل GuildReel على جهازك.')}</p>${download()}<p>${tr('Install Node.js 18.18 or newer, extract the ZIP and double-click Start-GuildReel.cmd on Windows. Or run these commands in the extracted folder.', 'ثبّت Node.js 18.18 أو أحدث، فك الضغط وافتح Start-GuildReel.cmd على ويندوز. أو شغّل الأوامر التالية من المجلد.')}</p><code>npm ci --ignore-scripts
npm start</code><p>${tr('Use a trusted project with its dependencies installed. Keep real tokens out of the folder.', 'جهّز مكتبات مشروعك الموثوق واحذف التوكنات الحقيقية من النسخة التجريبية.')}</p><a target="_blank" rel="noopener" href="${repo}#quick-start">${tr('Read the setup guide', 'دليل التشغيل')}</a>`
    );
    return;
  }
  popup(
    tr('Run my bot', 'تشغيل بوتي'),
    `<p>${tr('Use a project with discord.js 11–14, Eris, Oceanic.js, discord.py 2, Pycord, Nextcord or Disnake and its dependencies installed. A test token is supplied.', 'اختر مشروع discord.js 11–14, Eris, Oceanic.js أو discord.py 2 أو Pycord أو Nextcord أو Disnake مع مكتباته المثبتة. التطبيق يوفر توكن تجريبي.')}</p>
 <label for="dir">${tr('Project folder', 'مجلد المشروع')}</label><div class="row"><input required id="dir" name="dir" value="${html(lastDir)}" dir="ltr" placeholder="C:\\Bots\\Support">${button('browse', icon('folder', 16) + tr('Browse', 'اختيار'))}</div>
 ${field('entry', tr('Entry file · optional', 'ملف التشغيل · اختياري'), lastEntry, 'placeholder="Auto · index.js, bot.py, …" maxlength="400"')}
 <details><summary>${tr('Server settings', 'إعدادات السيرفر')}</summary>${configForm()}</details>
 <label class="row check"><input name="keep" type="checkbox" checked><span>${tr('Keep members, roles, bans and channels if IDs and member count match. Messages are cleared.', 'احتفظ بالأعضاء والرتب والحظر والقنوات إذا تطابقت المعرّفات وعدد الأعضاء. سيتم مسح الرسائل.')}</span></label><label class="row check"><input id="trust" type="checkbox" required><span>${tr('I trust this code. It runs on my computer with file access. I removed real tokens and secrets.', 'أثق بهذا الكود. سيعمل على جهازي بصلاحية الوصول للملفات. أزلت التوكنات الحقيقية والأسرار.')}</span></label>`,
    tr('Start bot', 'تشغيل البوت'),
    async (fd) => {
      const dir = fd.get('dir').trim().replace(/^"|"$/g, ''),
        entry = fd.get('entry').trim();
      apply(
        await request('start', {
          dir,
          entry,
          trusted: true,
          config: readConfig(fd),
          keepLayout: fd.has('keep')
        })
      );
      lastDir = dir;
      lastEntry = entry;
      $('console').hidden = false;
    }
  );
}
function showModal(modal) {
  modalId = modal.custom_id;
  const fields = modal.components.map((r) => ({
    label: r.label,
    ...(r.components?.[0] || r.component)
  }));
  popup(
    modal.title,
    fields
      .map(
        (f, i) =>
          `<label for="f${i}">${html(f.label)}</label><textarea name="f${i}" id="f${i}" rows="${f.style === 2 ? 4 : 1}" minlength="${Number(f.min_length || 0)}" maxlength="${Number(f.max_length || 4000)}" placeholder="${html(f.placeholder)}" ${f.required === false ? '' : 'required'}>${html(f.value)}</textarea>`
      )
      .join(''),
    tr('Submit', 'إرسال'),
    async (fd) => {
      await act('submit', null, {
        values: Object.fromEntries(fields.map((f, i) => [f.custom_id, fd.get('f' + i)]))
      });
      modalId = null;
    }
  );
}
dialog.onclose = () => {
  if (modalId != null) {
    modalId = null;
    act('dismiss').catch(failed);
  } else if (s?.modals[uid]) showModal(s.modals[uid]);
};
function commands() {
  return status === 'demo'
    ? [
        ['ping', tr('Check the bot', 'اختبار الرد')],
        ['ticket', tr('Open a support panel', 'فتح لوحة الدعم')],
        ['ban @Leo', tr('Ban Leo as Sam', 'حظر ليو بحساب سام')]
      ]
    : s.commands.map((c) => [c.name, c.description]);
}
function suggest() {
  const filter = draft.value;
  const mention = filter.match(/(?:^|\s)([@#])([^\s]*)$/u);
  if (mention) {
    const opts =
      mention[1] === '#'
        ? texts()
            .filter((c) => !isDM(c))
            .map((c) => [c.name, icon('hash'), '<#' + c.id + '>'])
        : [
            ...s.members.map((m) => [titleOf(m), avatar(m.user, 24), '<@' + m.user.id + '>']),
            ...roleList()
              .filter((r) => r.id !== s.id)
              .map((r) => [r.name, dot(r), '<@&' + r.id + '>'])
          ];
    const list = opts
      .filter(([name]) => name.toLowerCase().includes(mention[2].toLowerCase()))
      .slice(0, 15);
    $('suggestions').innerHTML = list
      .map(([label, img, tag]) => button('complete', img + html(label), tag, ''))
      .join('');
    $('suggestions').hidden = !list.length;
    return;
  }
  const choices =
    !channel(cid)?.localParticipants && filter.startsWith('/')
      ? commands().filter(([n]) => ('/' + n).startsWith(filter))
      : [];
  $('suggestions').innerHTML = choices
    .map(([n, d]) =>
      button('insert', '<b>/' + html(n) + '</b><small>' + html(d) + '</small>', '/' + n, '')
    )
    .join('');
  $('suggestions').hidden = !choices.length;
}
function navigate(id, record = true) {
  if (id !== 'friends' && !texts().some((c) => c.id === id)) return;
  if (record && cid && id !== cid) {
    box().history.push(cid);
    if (box().history.length > 100) box().history.shift();
    box().future.length = 0;
  }
  saveDraft();
  closeFloat();
  dialog.close();
  actions.closeNotice();
  cid = id;
  if (channel(cid)?.parent_id) closed.delete(channel(cid).parent_id);
  restoreDraft();
  actions.detach();
  main.classList.remove('sidebar', 'people');
  $('search').value = '';
  suggest();
  render(true);
  if (cid !== 'friends') draft.focus();
}
async function click(b) {
  const { act: op, id, mid } = b.dataset;
  if (actions[op]) return actions[op](id, b);
  if (op === 'close') return dialog.close();
  if (op === 'language' || b.id === 'language') {
    setLanguage(!ar);
    render();
    return;
  }
  if (op === 'logs') {
    $('console').hidden = !$('console').hidden;
    chat(true);
    return;
  }
  if (op === 'side') {
    main.classList.toggle('sidebar');
    main.classList.remove('people');
    return;
  }
  if (op === 'members') {
    main.classList.toggle(innerWidth > 1000 ? 'hide' : 'people');
    main.classList.remove('sidebar');
    return;
  }
  if (op === 'channel') return navigate(id);
  if (op === 'toggle') {
    if (closed.has(id)) closed.delete(id);
    else closed.add(id);
    panels();
    return;
  }
  if (op === 'bot') return botDialog();
  if (op === 'browse') {
    b.disabled = true;
    try {
      const { folder } = await request('folder');
      if (folder && $('dir')) $('dir').value = folder;
    } finally {
      b.disabled = false;
    }
    return;
  }
  if (op === 'stop') {
    apply(await request('stop'));
    return;
  }
  if (op === 'restart')
    return popup(
      tr('Restart bot', 'إعادة تشغيل البوت'),
      '<p>' +
        tr(
          'Reload your code and keep the server layout. Messages and sessions will be cleared.',
          'إعادة تحميل الكود مع الإبقاء على إعدادات السيرفر ومسح الرسائل والجلسات.'
        ) +
        '</p>',
      tr('Restart', 'إعادة تشغيل'),
      async () => apply(await request('restart', { config: settings(), keepLayout: true }))
    );
  if (op === 'new' || op === 'demo') {
    const route = op === 'new' && projectName ? 'restart' : 'demo';
    return popup(
      route === 'demo'
        ? tr('New demo server', 'سيرفر تجريبي جديد')
        : tr('Restart on a new server', 'تشغيل البوت بسيرفر جديد'),
      resetNote() + configForm(),
      tr('Create server', 'إنشاء السيرفر'),
      async (fd) => {
        const config = readConfig(fd);
        if (key) apply(await request(route, { config }));
        else demo(config);
      }
    );
  }
  if (op === 'settings') {
    return popup(
      tr('Server settings', 'إعدادات السيرفر'),
      field('name', tr('Server name', 'اسم السيرفر'), s.name) +
        `<code>Server ID  ${html(s.id)}\nBot ID     ${html(s.bot.id)}</code>
  <div class="row">${button('new', tr('New server', 'سيرفر جديد'))}${button('addChannel', tr('New channel', 'قناة جديدة'))}${button('add', tr('Add member', 'إضافة عضو'))}${button('roles', roleTitle())}${button('audit', tr('Audit Log', 'سجل التدقيق'))}${button('appearance', prefTitle())}${button('bans', tr('Bans', 'المحظورون'))}${projectName ? button('demo', tr('Return to demo', 'العودة للتجربة')) : ''}</div>`,
      saveText(),
      (fd) => act('rename', fd.get('name'))
    );
  }
  if (op === 'add') return simple('add', tr('Member name', 'اسم العضو'));
  if (op === 'deleteChannel')
    return popup(
      tr('Delete channel?', 'حذف القناة؟'),
      '#' + html(channel(id)?.name),
      tr('Delete', 'حذف'),
      () => act(op, null, { cid: id })
    );
  if (op === 'actors')
    return popup(
      tr('Switch member', 'تبديل العضو'),
      s.members
        .filter((m) => !m.user.bot)
        .map((m) => button('switch', portrait(m.user) + html(titleOf(m)), m.user.id, 'person'))
        .join('')
    );
  if (op === 'switch') {
    saveDraft();
    actions.closeNotice();
    if (homeView()) cid = 'friends';
    $('friends').innerHTML = '';
    uid = id;
    actions.detach();
    const voice = s.voice_states.find((v) => v.user_id === uid);
    muted = !!voice?.self_mute;
    deafened = !!voice?.self_deaf;
    closeFloat();
    replyId = '';
    dialog.close();
    main.classList.remove('people', 'sidebar');
    if (cid !== 'friends' && !texts().some((c) => c.id === cid))
      cid = texts().find((c) => !isDM(c))?.id;
    restoreDraft();
    $('search').value = '';
    suggest();
    render(true);
    return;
  }
  if (op === 'kick' || op === 'ban')
    return popup(
      titleOf(member(id)),
      tr('Apply this action to the virtual member?', 'تطبيق هذا الإجراء على العضو الافتراضي؟') +
        field('reason', tr('Reason', 'السبب'), '', 'maxlength="512"'),
      op === 'kick' ? tr('Kick', 'طرد') : tr('Ban', 'حظر'),
      (fd) => act(op, id, { reason: fd.get('reason') })
    );
  if (op === 'bans')
    return popup(
      tr('Moderation', 'الإشراف'),
      '<p>' +
        tr(
          'Select a member to change roles, kick or ban. These controls act as the server administrator.',
          'اختر عضو لتعديل رتبه أو طرده أو حظره. هذه الأدوات تعمل بصلاحيات مدير السيرفر.'
        ) +
        '</p><b>' +
        tr('Bans', 'المحظورون') +
        ' · ' +
        s.bans.length +
        '</b>' +
        s.bans
          .map(
            ({ user: u }) =>
              `<div class="row">${html(u.username)}<span class="grow"></span>${button('unban', tr('Unban', 'فك الحظر'), u.id)}${button('joinAgain', tr('Unban & rejoin', 'فك الحظر وإرجاعه'), u.id, 'action')}</div>`
          )
          .join('') +
        s.members
          .filter((m) => !m.user.bot)
          .map(person)
          .join('')
    );
  if (op === 'unban' || op === 'joinAgain') {
    await act(op, id);
    dialog.close();
    return;
  }
  if (op === 'commands') {
    main.classList.remove('sidebar', 'people');
    draft.value = '/';
    draft.focus();
    suggest();
    if (!commands().length)
      toast(
        tr(
          'No synced commands. You can still type a command.',
          'لا توجد أوامر مسجلة. يمكنك كتابة الأمر يدويًا.'
        )
      );
    return;
  }
  if (op === 'insert') {
    draft.value = id;
    $('suggestions').hidden = true;
    draft.focus();
    return;
  }
  if (op === 'emoji') {
    $('suggestions').innerHTML =
      '<div class="row">' +
      ['😀', '😅', '👋', '👍', '💙', '🔥', '🚀', '✅', '🎉', '👀']
        .map((e) => button('choose', e, e, ''))
        .join('') +
      '</div>';
    $('suggestions').hidden = false;
    return;
  }
  if (op === 'choose') {
    draft.value += id;
    $('suggestions').hidden = true;
    draft.focus();
    return;
  }
  if (op === 'msgMenu') {
    const msg = s.messages.find((m) => m.id === id);
    if (!msg) return;
    const mine = msg.author.id === uid;
    return popup(
      tr('Message', 'الرسالة'),
      '<code>' +
        html(msg.content || msg.id) +
        '</code>' +
        (!msg.privateTo
          ? '<div class="row">' +
            ['👍', '❤️', '🔥', '✅', '🎉', '👀'].map((e) => button('react', e, id)).join('') +
            '</div>'
          : '') +
        '<div class="row">' +
        (!msg.privateTo ? button('reply', tr('Reply', 'رد'), id) : '') +
        (!msg.privateTo && permissionsFor(s, uid, channel(cid)) & bit(51)
          ? button('pin', msg.pinned ? tr('Unpin', 'إلغاء التثبيت') : tr('Pin', 'تثبيت'), id)
          : '') +
        button('bookmark', icon('bookmark', 16) + saveLabel(id), id) +
        button('copy', tr('Copy ID', 'نسخ المعرّف'), id) +
        (mine ? button('edit', tr('Edit', 'تعديل'), id) : '') +
        (mine || permissionsFor(s, uid, channel(cid)) & 8192n
          ? button('delete', tr('Delete', 'حذف'), id, 'danger')
          : '') +
        '</div>'
    );
  }
  if (op === 'edit')
    return popup(
      tr('Edit message', 'تعديل الرسالة'),
      field(
        'text',
        tr('Message', 'الرسالة'),
        s.messages.find((m) => m.id === id)?.content,
        'required maxlength="2000"'
      ),
      saveText(),
      (fd) => act(op, fd.get('text'), { mid: id })
    );
  if (op === 'delete' || op === 'react') {
    await act(op, b.textContent, { mid: id });
    dialog.close();
    return;
  }
  if (op === 'multi') {
    const options = [...b.nextElementSibling.content.querySelectorAll('option')];
    const component = componentChildren(
      s.messages.find((m) => m.id === mid)?.components || []
    ).find((c) => c.custom_id === id);
    if (!component) return;
    return popup(
      component.placeholder || tr('Choose options', 'اختر الخيارات'),
      '<p>' +
        (component.min_values ?? 1) +
        ' – ' +
        (component.max_values ?? 1) +
        '</p>' +
        options
          .map(
            (o) =>
              `<label class="choice"><span>${html(o.textContent)}</span><input type="checkbox" value="${html(o.value)}" name="choice"></label>`
          )
          .join(''),
      tr('Submit', 'إرسال'),
      (fd) => act('click', id, { mid, values: fd.getAll('choice') })
    );
  }
  if (op === 'component') {
    b.disabled = true;
    try {
      await act('click', id, { mid });
    } finally {
      b.disabled = false;
    }
    return;
  }
  if (op === 'help')
    return popup(
      tr('GuildReel guide', 'دليل GuildReel'),
      `<p>${tr('Choose a member on the right to act as them. Use the + in the server rail to set the member count. Use the channel controls to inspect IDs.', 'اختر عضو من القائمة لتجرب السيرفر بحسابه. اضغط + في شريط السيرفرات لتحديد عدد الأعضاء. افتح إعدادات القناة لمعرفة معرّفها.')}</p><p>${tr('Demo commands', 'أوامر البوت التجريبي')}</p><code>/ping\n/ticket\n/ban @Leo   (Sam)</code><p>${tr('The local runner supports parts of discord.js 11–14, Eris, Oceanic.js and discord.py 2. State lives in memory. The separate Reels tool records scripted scenarios.', 'التطبيق المحلي يدعم أجزاء من discord.js 11–14, Eris, Oceanic.js وdiscord.py 2. يتم حفظ الحالة في الذاكرة مؤقتًا. أداة Reels منفصلة لتسجيل السيناريوهات الجاهزة.')}</p>
 <p>${tr('GuildReel is an independent project by','GuildReel مشروع مستقل من')} <a href="https://github.com/h7jb" target="_blank" rel="noopener noreferrer">h7jb</a>. ${tr('Unaffiliated with Discord.','لا يتبع لشركة Discord.')}</p>
 <div class="row">${button('bot', tr('Run my bot', 'تشغيل بوتي'), '', 'action')} <a href="reels.html" target="_blank" rel="noopener">${icon('film')} Reels</a> · <a href="${repo}" target="_blank" rel="noopener">GitHub</a> · <a href="https://discord.gg/m7MMCe62QM" target="_blank" rel="noopener noreferrer">${tr('Community','سيرفر المجتمع')}</a></div>`
    );
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-act],#language');
  if (!e.target.closest('#suggestions,#send,[data-act=commands]')) $('suggestions').hidden = true;
  if (
    e.target.closest('#stream,.compose,.roomhead') &&
    !b?.matches('[data-act=members],[data-act=side]')
  )
    main.classList.remove('sidebar', 'people');
  if (b && s) click(b).catch(failed);
});
$('chat').onchange = (e) => {
  const el = e.target;
  if (!el.matches('select') || !el.value) return;
  act('click', el.dataset.id, { mid: el.dataset.mid, values: [el.value] }).catch(failed);
  el.selectedIndex = 0;
};
$('search').oninput = () => chat(true);
draft.oninput = () => {
  draft.dir = draft.value ? 'auto' : ar ? 'rtl' : 'ltr';
  suggest();
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!dialog.open && !floating.open && $('suggestions').hidden && replyId) actions.clearReply();
    main.classList.remove('people', 'sidebar');
    $('suggestions').hidden = true;
  }
});
$('send').onsubmit = async (e) => {
  e.preventDefault();
  if ((!draft.value.trim() && !$('upload').files.length) || draft.disabled || $('sendBtn').disabled)
    return;
  const original = draft.value.trim();
  const fromRoom = cid,
    author = uid;
  const value = original.startsWith('/')
    ? original
    : original.replace(/@([^\s,!?]+)/gu, (full, name) => {
        const m = s.members.find((m) => m.user.username.toLowerCase() === name.toLowerCase());
        const r = s.roles.find((r) => r.id !== s.id && r.name.toLowerCase() === name.toLowerCase());
        return m ? '<@' + m.user.id + '>' : r ? '<@&' + r.id + '>' : full;
      });
  draft.value = '';
  $('search').value = '';
  suggest();
  try {
    $('sendBtn').disabled = true;
    await act('send', value, { reply: replyId });
    if (cid !== fromRoom || uid !== author) return;
    actions.detach();
    replyId = '';
    renderReply();
    stream.scrollTop = stream.scrollHeight;
  } catch (e) {
    failed(e);
    if (!draft.value && cid === fromRoom && uid === author) draft.value = original;
  }
  $('sendBtn').disabled = draft.disabled;
  draft.focus();
};
initControls();
initDesktop();
if (key) sync();
else demo({});
