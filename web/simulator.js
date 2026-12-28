const $ = (id) => document.getElementById(id);
function face(index, size = 39) {
  const color = ['#ffad8d', '#77dfc9', '#ffda84', '#56b6f6'][index];
  const shapes = [
    '<path d="M4 28V17L6 6l9 6h10l9-6 2 12v10" fill="#492b40"/><ellipse cx="20" cy="24" rx="14" ry="11" fill="#ffdfbc"/>',
    '<path d="M4 25q1-11 6-13Q6 3 12 3q5 0 5 8h6q0-8 6-8 5 0 2 10 6 5 5 14" fill="#23545b"/><ellipse cx="20" cy="24" rx="14" ry="11" fill="#acf3dc"/>',
    '<rect x="5" y="12" width="30" height="23" rx="10" fill="#fff0b7"/><path d="M4 16Q5 2 19 4q14-1 16 12H2" fill="#884c33"/><path d="M6 16h32" stroke="#4d3433" stroke-width="3"/>',
    '<rect x="4" y="10" width="32" height="23" rx="9" fill="#153249"/><path d="M20 10V5" stroke="#153249" stroke-width="2"/><circle cx="20" cy="5" r="2.5" fill="#fff"/>'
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
const closed = new Set(),
  unread = new Set();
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
  if (dialog.open && $('err')) $('err').textContent = e.message;
  else toast(e.message);
}
async function request(path, body = {}) {
  const r = await fetch('/' + path, {
    method: 'POST',
    headers: { 'X-GuildReel': key, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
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
    uid = cid = null;
    closed.clear();
    unread.clear();
    modalId = null;
    draft.value = '';
    $('search').value = '';
  } else {
    for (const c of snapshot.data.channels)
      if (c.id !== cid && (!channel(c.id) || channel(c.id)?.last_message_id !== c.last_message_id))
        unread.add(c.id);
  }
  const prev = status;
  ({ epoch, data: s, status, project: projectName } = snapshot);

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
  if (key) apply(await request('input', { action, epoch }));
  else {
    const prev = new Set(s.channels.map((c) => c.id));
    sim.input(action, true);
    for (const c of s.channels) if (!prev.has(c.id)) unread.add(c.id);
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
  const n = seedNames.indexOf(user.username);
  if (user.bot || (n >= 0 && n < 3)) return face(user.bot ? 3 : n, size);
  const bg = ['#a95648', '#286da3', '#357f70', '#996230', '#b34e68', '#29788b'][
    Number(user.id.slice(-3)) % 6
  ];
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="20" fill="${bg}"/><text x="20" y="26" font-size="18" font-weight="600" fill="#fff" text-anchor="middle">${html([...user.username][0]?.toUpperCase())}</text></svg>`;
}
const portrait = (u) =>
  `<span class="portrait ${u.bot && status !== 'online' && status !== 'demo' ? 'off' : ''}">${avatar(u)}</span>`;
function tint(m) {
  const r = s.roles
    .filter((r) => m?.roles.includes(r.id) && r.color)
    .sort((a, b) => b.position - a.position)[0];
  return m?.user.bot ? '#66bfff' : r ? color(r.color) : '';
}
const color = (n) => '#' + (Number(n) & 0xffffff).toString(16).padStart(6, '0');
const button = (act, label, id = '', cls = 'plain') =>
  `<button type="button" class="${cls}" data-act="${act}" data-id="${html(id)}">${label}</button>`;
function person(m) {
  const u = m.user;
  return button(
    u.bot ? 'bot' : 'person',
    `${portrait(u)}<span style="color:${tint(m)}">${html(titleOf(m))}</span>${u.id === s.owner_id ? '<i style="color:#ffca65">' + icon('crown', 15) + '</i>' : ''}${u.bot ? '<span class="badge">APP</span>' : ''}${uid === u.id ? '<span class="me">' + tr('YOU', 'أنت') + '</span>' : ''}`,
    u.id,
    'person'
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
    `<div class="group">${button('toggle', icon('down', 14) + ' ' + html(title), id, '')}<button data-act="addChannel" data-id="${html(id)}" title="${tr('Create channel', 'إنشاء قناة')}">${icon('plus', 17)}</button></div>` +
    (closed.has(id)
      ? ''
      : items
          .map((c) => {
            const v = [2, 13].includes(c.type),
              who = s.voice_states.filter((x) => x.channel_id === c.id);
            return (
              button(
                v ? 'voice' : 'channel',
                icon(
                  v
                    ? 'sound'
                    : c.permission_overwrites?.some((o) => BigInt(o.deny || 0) & 1024n)
                      ? 'lock'
                      : 'hash',
                  21
                ) +
                  '<span>' +
                  html(c.name) +
                  '</span>',
                c.id,
                'item ' + (cid === c.id ? 'active' : unread.has(c.id) ? 'new' : '')
              ) +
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
  $('guild').textContent = s.name;
  $('location').innerHTML =
    icon(key ? 'terminal' : 'globe', 15) + '<span>' + html(s.name) + '</span>';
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
  const dms = view.filter((c) => c.type === 1);
  if (dms.length) items += group('dm', tr('Direct Messages', 'الرسائل الخاصة'), dms);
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
  $('profile').innerHTML =
    button(
      'actors',
      portrait(me.user) +
        '<div><b class="profileName">' +
        html(titleOf(me)) +
        '</b><small>' +
        tr('Switch member', 'تبديل العضو') +
        '</small></div>',
      '',
      'actor'
    ) +
    button('actors', icon('swap'), '', '') +
    button('settings', icon('sliders'), '', '');
  const other = s.members.filter((m) => !m.user.bot);
  const mods = other.filter((m) => m.roles.includes(MOD) || m.user.id === s.owner_id);
  const regular = other.filter((m) => !mods.includes(m));
  const list = (name, members) =>
    members.length
      ? '<div class="group">' +
        name +
        ' — ' +
        members.length +
        '</div>' +
        members.map(person).join('')
      : '';
  $('members').innerHTML =
    `<div class="section-title">${tr('Members', 'الأعضاء')} · ${s.members.length}<button data-act="add" title="${tr('Add member', 'إضافة عضو')}">${icon('plus')}</button></div>` +
    list(tr('Apps', 'التطبيقات'), [member(s.bot.id)]) +
    list(tr('Moderators', 'المشرفون'), mods) +
    list(tr('Online', 'متصل'), regular);
}
function formatted(v) {
  return html(v)
    .replace(/&lt;(@!?|#|@&amp;)(\d+)&gt;/g, (_, type, id) => {
      const ch = channel(id);
      if (type === '#')
        return ch && visible(ch) ? button('channel', '#' + html(ch.name), id, 'jump') : '#unknown';
      const label =
        type === '@&amp;' ? s.roles.find((r) => r.id === id)?.name : titleOf(member(id));
      return '<span class="mention">@' + html(label || 'unknown') + '</span>';
    })
    .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>')
    .replace(/\x60([^\x60\n]+)\x60/g, '<code>$1</code>');
}
function components(list, mid) {
  return (list || [])
    .map((row) => {
      if (row.type === 10) return '<div class="copy">' + formatted(row.content) + '</div>';
      if (row.type === 17) return components(row.components, mid);
      const out = (row.components || [row])
        .map((c) => {
          const attrs = `data-mid="${html(mid)}" data-id="${html(c.custom_id)}" ${c.disabled || !c.custom_id ? 'disabled' : ''}`;
          if (c.type === 2)
            return `<button data-act="component" ${attrs} class="${['plain', 'action', 'plain', 'action success', 'danger'][c.style] || 'plain'}">${html([c.emoji?.name, c.label].filter(Boolean).join(' '))}</button>`;
          if ([3, 5, 6, 7, 8].includes(c.type)) {
            let opts = c.options || [];
            if ([5, 7].includes(c.type))
              opts = s.members.map((m) => ({ label: titleOf(m), value: m.user.id }));
            if ([6, 7].includes(c.type))
              opts = opts.concat(s.roles.map((r) => ({ label: r.name, value: r.id })));
            if (c.type === 8)
              opts = s.channels.filter(visible).map((ch) => ({ label: ch.name, value: ch.id }));
            return `<select ${attrs}><option value="">${html(c.placeholder || 'Select…')}</option>${opts.map((o) => `<option value="${html(o.value)}">${html(o.label)}</option>`).join('')}</select>`;
          }
          return '';
        })
        .join('');
      return '<div class="buttons">' + out + '</div>';
    })
    .join('');
}
function messageView(m) {
  const u = m.author,
    me = member(u.id);
  const sections = (m.embeds || [])
    .map(
      (e) =>
        `<div class="embed" style="border-color:${e.color ? color(e.color) : '#41a5ef'}">${e.author ? '<small>' + html(e.author.name) + '</small>' : ''}${e.title ? '<strong>' + formatted(e.title) + '</strong>' : ''}${formatted(e.description)}${e.fields?.length ? '<div class="fields">' + e.fields.map((f) => '<div><b>' + html(f.name) + '</b>' + formatted(f.value) + '</div>').join('') + '</div>' : ''}${e.footer ? '<p><small>' + html(e.footer.text) + '</small></p>' : ''}</div>`
    )
    .join('');
  return `<article class="msg ${m.privateTo ? 'private' : ''}">${avatar(u, 41)}<div><div class="author"><b style="color:${tint(me)}">${html(titleOf(me) || u.username)}</b>${u.bot ? '<em>APP</em>' : ''}<small>${new Date(m.timestamp).toLocaleTimeString(ar ? 'ar' : 'en', { hour: 'numeric', minute: '2-digit' })}</small>${m.edited_timestamp ? '<small>' + tr('(edited)', '(معدلة)') + '</small>' : ''}<span class="grow"></span>${button('msgMenu', '•••', m.id, 'options')}${m.privateTo ? '<small>' + tr('Only you can see this', 'ظاهرة لك فقط') + '</small>' : ''}</div><div class="copy" dir="auto">${formatted(m.content)}</div>${sections}${components(m.components, m.id)}${(m.reactions || []).map((r) => '<small>' + html(r.emoji.name) + ' ' + Number(r.count) + '</small>').join('')}</div></article>`;
}
function chat(bottom = false) {
  const c = channel(cid),
    q = $('search').value.trim().toLowerCase();
  const stick = bottom || stream.scrollHeight - stream.scrollTop - stream.clientHeight < 110;
  $('channel').textContent = c?.name || tr('No channel', 'لا توجد قناة');
  $('topic').textContent =
    c?.topic ||
    (c?.permission_overwrites?.length
      ? tr('Restricted channel', 'قناة مقيدة')
      : tr('Virtual server', 'سيرفر افتراضي'));
  const messages = s.messages.filter(
    (m) =>
      m.channel_id === cid &&
      (!m.privateTo || m.privateTo === uid) &&
      (!q ||
        [m.content, m.author.username, JSON.stringify(m.embeds)]
          .join(' ')
          .toLowerCase()
          .includes(q))
  );
  const greet = c
    ? ar
      ? 'أهلاً بك في #' + html(c.name)
      : 'Welcome to #' + html(c.name) + '!'
    : tr('Create a text channel', 'أنشئ قناة نصية');
  const tip =
    status === 'demo' && c?.name === 'general'
      ? tr(
          'Try /ping or /ticket, or choose a member to test their permissions.',
          'جرّب ‎/ping أو ‎/ticket أو اختر عضوا لاختبار صلاحياته.'
        )
      : tr('This is the beginning of this channel.', 'هذه بداية القناة.');
  $('chat').innerHTML =
    (q
      ? '<div class="intro">' + messages.length + ' ' + tr('results', 'نتائج') + '</div>'
      : `<div class="intro"><i>${icon('hash', 47)}</i><h1>${greet}</h1><p>${tip}</p></div>`) +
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
  draft.placeholder = draft.disabled
    ? tr('You cannot send messages here', 'لا يمكنك الإرسال هنا')
    : tr('Message #', 'رسالة إلى #') + c.name;
  $('sendBtn').disabled = draft.disabled;
}
function render(bottom = false) {
  if (!member(uid)) uid = s.members.find((m) => !m.user.bot).user.id;
  if (!texts().some((c) => c.id === cid)) {
    cid = texts()[0]?.id;
    bottom = true;
  }
  unread.delete(cid);
  $('search').placeholder = tr('Search', 'البحث');
  panels();
  chat(bottom);
  $('output').textContent = s.logs.join('\n') || tr('No activity yet.', 'لا توجد سجلات بعد.');
  $('console').scrollTop = $('console').scrollHeight;
  const modal = s.modals[uid];
  if (!dialog.open && modal && modalId !== modal.custom_id) showModal(modal);
}

function popup(title, content, submit = '', save) {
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
      `<p>${tr('This page runs the demo bot. To choose a folder and start a real project, run GuildReel locally.', 'هذه الصفحة للبوت التجريبي. لاختيار مجلد بوتك وتشغيله، شغّل GuildReel على جهازك.')}</p>${download()}<p>${tr('Install Node.js 22 or newer, extract the ZIP and double-click Start-GuildReel.cmd on Windows. Or run these commands in the extracted folder.', 'ثبّت Node.js 22 أو أحدث، فك الضغط وافتح Start-GuildReel.cmd على ويندوز. أو شغّل الأوامر التالية من المجلد.')}</p><code>npm ci --ignore-scripts
npm start</code><p>${tr('Use a trusted project with its dependencies installed. Keep real tokens out of the folder.', 'جهّز مكتبات مشروعك الموثوق واحذف التوكنات الحقيقية من النسخة التجريبية.')}</p><a target="_blank" rel="noopener" href="${repo}#quick-start">${tr('Read the setup guide', 'دليل التشغيل')}</a>`
    );
    return;
  }
  popup(
    tr('Run my bot', 'تشغيل بوتي'),
    `<p>${tr('Use a project with discord.js 14, discord.py 2, Pycord, Nextcord or Disnake and its dependencies installed. A test token is supplied.', 'اختر مشروع discord.js 14 أو discord.py 2 أو Pycord أو Nextcord أو Disnake مع مكتباته المثبتة. التطبيق يوفر توكن تجريبي.')}</p>
 <label for="dir">${tr('Project folder', 'مجلد المشروع')}</label><div class="row"><input required id="dir" name="dir" value="${html(lastDir)}" dir="ltr" placeholder="C:\Bots\Support">${button('browse', icon('folder', 16) + tr('Browse', 'اختيار'))}</div>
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
  const choices = filter.startsWith('/')
    ? commands().filter(([n]) => ('/' + n).startsWith(filter))
    : [];
  $('suggestions').innerHTML = choices
    .map(([n, d]) =>
      button('insert', '<b>/' + html(n) + '</b><small>' + html(d) + '</small>', '/' + n, '')
    )
    .join('');
  $('suggestions').hidden = !choices.length;
}
function navigate(id) {
  if (!texts().some((c) => c.id === id)) return;
  cid = id;
  main.classList.remove('sidebar', 'people');
  $('search').value = '';
  draft.value = '';
  suggest();
  render(true);
  draft.focus();
}
async function click(b) {
  const { act: op, id, mid } = b.dataset;
  if (op === 'close') return dialog.close();
  if (op === 'language' || b.id === 'language') {
    ar = !ar;
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    document.documentElement.lang = ar ? 'ar' : 'en';
    $('language').textContent = ar ? 'English' : 'العربية';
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
  <div class="row">${button('new', tr('New server', 'سيرفر جديد'))}${button('addChannel', tr('New channel', 'قناة جديدة'))}${button('add', tr('Add member', 'إضافة عضو'))}${button('newRole', tr('New role', 'رتبة جديدة'))}${button('bans', tr('Bans', 'المحظورون'))}${projectName ? button('demo', tr('Return to demo', 'العودة للتجربة')) : ''}</div>`,
      saveText(),
      (fd) => act('rename', fd.get('name'))
    );
  }
  if (op === 'add') return simple('add', tr('Member name', 'اسم العضو'));
  if (op === 'newRole') return simple('newRole', tr('Role name', 'اسم الرتبة'));
  if (op === 'addChannel') {
    const cats = s.channels.filter((c) => c.type === 4);
    return popup(
      tr('Create channel', 'إنشاء قناة'),
      field('name', tr('Channel name', 'اسم القناة')) +
        '<label for="type">' +
        tr('Type', 'النوع') +
        '</label><select name="type" id="type"><option value="0">' +
        tr('Text', 'نصية') +
        '</option><option ' +
        (id === 'voice' ? 'selected' : '') +
        ' value="2">' +
        tr('Voice', 'صوتية') +
        '</option><option value="4">' +
        tr('Category', 'تصنيف') +
        '</option></select><label for="parent">' +
        tr('Category', 'التصنيف') +
        '</label><select name="parent" id="parent"><option value="">—</option>' +
        cats
          .map(
            (c) =>
              `<option value="${html(c.id)}" ${c.id === id ? 'selected' : ''}>${html(c.name)}</option>`
          )
          .join('') +
        '</select>',
      tr('Create', 'إنشاء'),
      async (fd) => {
        const before = new Set(s.channels.map((c) => c.id));
        await act('newChannel', fd.get('name'), {
          type: Number(fd.get('type')),
          parent: fd.get('type') === '4' ? '' : fd.get('parent')
        });
        const ch = texts().find((c) => !before.has(c.id));
        if (ch) navigate(ch.id);
      }
    );
  }
  if (op === 'channelInfo') {
    const c = channel(cid);
    if (!c) return click({ dataset: { act: 'addChannel' } });
    return popup(
      '#' + c.name,
      `<p>${html(c.topic)}</p><code>Channel ID  ${html(c.id)}</code><p>${tr('Members with access', 'الأعضاء الذين يمكنهم الدخول')} · ${s.members.filter((m) => permissionsFor(s, m.user.id, c) & 1024n).length}</p>${button('deleteChannel', tr('Delete channel', 'حذف القناة'), c.id, 'danger')}`
    );
  }
  if (op === 'deleteChannel')
    return popup(
      tr('Delete channel?', 'حذف القناة؟'),
      '#' + html(channel(id)?.name),
      tr('Delete', 'حذف'),
      () => act(op, null, { cid: id })
    );
  if (op === 'voice' || op === 'leave') {
    await act('voice', op === 'voice' ? id : null);
    toast(tr('Simulated voice state · no audio', 'محاكاة حالة الاتصال بدون صوت'));
    return;
  }
  if (op === 'actors')
    return popup(
      tr('Switch member', 'تبديل العضو'),
      s.members
        .filter((m) => !m.user.bot)
        .map((m) => button('switch', portrait(m.user) + html(titleOf(m)), m.user.id, 'person'))
        .join('')
    );
  if (op === 'switch') {
    uid = id;
    dialog.close();
    main.classList.remove('people', 'sidebar');
    draft.value = '';
    $('search').value = '';
    suggest();
    render(true);
    return;
  }
  if (op === 'person') {
    const m = member(id);
    if (!m) return;
    return popup(
      titleOf(m),
      `<div class="row">${portrait(m.user)}${button('switch', tr('Act as ', 'التبديل إلى ') + html(titleOf(m)), id, 'action')}</div>
  <code>User ID  ${html(id)}</code><p>${tr('Roles', 'الرتب')}</p>${s.roles
    .slice(1)
    .map(
      (r) =>
        `<label class="row"><input type="checkbox" name="roles" value="${html(r.id)}" ${m.roles.includes(r.id) ? 'checked' : ''}>${html(r.name)}</label>`
    )
    .join('')}
  <div class="row">${button('newRole', tr('New role', 'رتبة جديدة'))}${s.owner_id !== id ? button('kick', tr('Kick', 'طرد'), id) + button('ban', tr('Ban', 'حظر'), id, 'danger') : ''}</div>`,
      tr('Save roles', 'حفظ الرتب'),
      (fd) => act('role', id, { roles: fd.getAll('roles') })
    );
  }
  if (op === 'kick' || op === 'ban')
    return popup(
      titleOf(member(id)),
      tr('Apply this action to the virtual member?', 'تطبيق هذا الإجراء على العضو الافتراضي؟'),
      op === 'kick' ? tr('Kick', 'طرد') : tr('Ban', 'حظر'),
      () => act(op, id)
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
      `<p>${tr('Choose a member on the right to act as them. Use the + in the server rail to set the member count. Use the channel controls to inspect IDs.', 'اختر عضو من القائمة لتجرب السيرفر بحسابه. اضغط + في شريط السيرفرات لتحديد عدد الأعضاء. افتح إعدادات القناة لمعرفة معرّفها.')}</p><p>${tr('Demo commands', 'أوامر البوت التجريبي')}</p><code>/ping\n/ticket\n/ban @Leo   (Sam)</code><p>${tr('The local runner supports parts of discord.js 14 and discord.py 2. State lives in memory. The separate Reels tool records scripted scenarios.', 'التطبيق المحلي يدعم أجزاء من discord.js 14 وdiscord.py 2. يتم حفظ الحالة في الذاكرة مؤقتًا. أداة Reels منفصلة لتسجيل السيناريوهات الجاهزة.')}</p>
 <div class="row">${button('bot', tr('Run my bot', 'تشغيل بوتي'), '', 'action')} <a href="reels.html" target="_blank" rel="noopener">${icon('film')} Reels</a> · <a href="${repo}" target="_blank" rel="noopener">GitHub</a> · <a href="https://discord.gg/wx2evxe9bg" target="_blank" rel="noopener">Community</a></div>`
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
draft.oninput = suggest;
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    main.classList.remove('people', 'sidebar');
    $('suggestions').hidden = true;
  }
});
$('send').onsubmit = async (e) => {
  e.preventDefault();
  if (!draft.value.trim() || draft.disabled) return;
  const original = draft.value.trim();
  const value = original.startsWith('/')
    ? original
    : original.replace(/@([^\s,!?]+)/gu, (full, name) => {
        const m = s.members.find((m) => m.user.username.toLowerCase() === name.toLowerCase());
        return m ? '<@' + m.user.id + '>' : full;
      });
  draft.value = '';
  $('search').value = '';
  suggest();
  try {
    await act('send', value);
    stream.scrollTop = stream.scrollHeight;
  } catch (e) {
    failed(e);
    if (!draft.value) draft.value = original;
  }
  draft.focus();
};
if (key) sync();
else demo({});
