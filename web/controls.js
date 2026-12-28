// Server controls shared by the static demo and connected runner.
let replyId = '',
  floating,
  activeCard,
  muted = false,
  deafened = false;
const actions = Object.create(null);
const preferences = {
  theme: 'dark',
  gradient: ['#6152d9', '#c44794', '#d97e42'],
  density: 'default',
  compact: false,
  font: 16,
  ar: false
};
const scheme = matchMedia('(prefers-color-scheme: light)');
function savePreferences() {
  try {
    localStorage.setItem('guildreel.appearance', JSON.stringify(preferences));
  } catch {}
}
function setLanguage(enabled) {
  ar = preferences.ar = enabled;
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
  document.documentElement.lang = ar ? 'ar' : 'en';
  $('language').textContent = ar ? 'English' : 'العربية';
  const labels = {
    logs: 'السجل',
    help: 'المساعدة',
    home: 'الرسائل الخاصة',
    guildHome: 'السيرفر',
    inbox: 'الوارد',
    bookmarks: 'المحفوظات',
    bell: 'إعدادات الإشعارات',
    back: 'رجوع',
    forward: 'تقدم',
    add: 'إضافة عضو',
    commands: 'التطبيقات',
    bot: 'مشروع البوت',
    settings: 'إعدادات السيرفر',
    new: 'سيرفر جديد',
    side: 'القنوات',
    pins: 'الرسائل المثبتة',
    channelInfo: 'إعدادات القناة',
    members: 'الأعضاء',
    addMenu: 'إضافة',
    mention: 'منشن',
    emoji: 'رموز تعبيرية'
  };
  for (const el of document.querySelectorAll('button[title][data-act]')) {
    if (!labels[el.dataset.act]) continue;
    el.dataset.english ||= el.title;
    el.title = ar ? labels[el.dataset.act] : el.dataset.english;
  }
  $('sendBtn').title = tr('Send', 'إرسال');
  $('search').setAttribute('aria-label', tr('Search', 'البحث'));
  $('draft').setAttribute('aria-label', tr('Message', 'رسالة'));
  savePreferences();
}
function applyAppearance() {
  const root = document.documentElement;
  applyTheme(root);
  root.dataset.density = preferences.density;
  root.classList.toggle('compact', !!preferences.compact);
  root.style.setProperty('--font', Number(preferences.font) + 'px');
  if (preferences.width) root.style.setProperty('--sidebar', Number(preferences.width) + 'px');
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root)
    .getPropertyValue('--black')
    .trim();
  savePreferences();
}
function initControls() {
  floating = $('floating');
  $('upload').onchange = () => {
    const file = $('upload').files[0];
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      toast(tr('Maximum file size is 8 MiB', 'أقصى حجم للملف ٨ ميغابايت'));
      return actions.detach();
    }
    $('attached').hidden = false;
    $('attached').innerHTML =
      icon('folder') + html(file.name) + control('detach', 'x', tr('Remove', 'إزالة'));
    draft.focus();
  };
  floating.onchange = async (e) => {
    const box = e.target;
    if (!box.dataset.role || !activeCard) return;
    box.disabled = true;
    try {
      await act('assignRole', activeCard.id, { role: box.dataset.role, add: box.checked });
    } catch (err) {
      box.checked = !box.checked;
      failed(err);
    } finally {
      box.disabled = false;
    }
  };
  try {
    Object.assign(preferences, JSON.parse(localStorage.getItem('guildreel.appearance')));
  } catch {}
  setLanguage(!!preferences.ar);
  applyAppearance();
  scheme.addEventListener('change', applyAppearance);
  const resize = (width) => {
    preferences.width = Math.round(Math.max(218, Math.min(width, 440, innerWidth * 0.36)));
    applyAppearance();
  };
  $('resize').onpointerdown = (e) => {
    const target = e.currentTarget,
      initial = $('sidebar').offsetWidth;
    target.setPointerCapture(e.pointerId);
    target.onpointermove = (ev) => resize(initial + (ar ? -1 : 1) * (ev.clientX - e.clientX));
    target.onlostpointercapture = () => {
      target.onpointermove = null;
    };
  };
  $('resize').onkeydown = (e) => {
    if (['ArrowRight', 'ArrowLeft'].includes(e.key))
      resize($('sidebar').offsetWidth + ((e.key === 'ArrowRight') !== ar ? 12 : -12));
  };
  $('resize').ondblclick = () => {
    delete preferences.width;
    document.documentElement.style.removeProperty('--sidebar');
    applyAppearance();
  };
  for (const dlg of [dialog, floating])
    dlg.addEventListener('click', (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dlg.close();
    });
  floating.onclose = () => {
    if (!floating.open) activeCard = null;
  };
  document.addEventListener('contextmenu', (e) => {
    const b = e.target.closest(
      '[data-act=person],[data-act=channel],[data-act=voice],[data-act=toggle],article.msg'
    );
    if (!b || !s) return;
    e.preventDefault();
    const id = b.dataset.id;
    if (b.dataset.act === 'person') showPerson(id, b, 'menu');
    else if (b.matches('article')) click({ dataset: { act: 'msgMenu', id } }).catch(failed);
    else if (channel(id) && b.dataset.act === 'channel') channelContext(id, b);
    else if (channel(id)) channelDialog(id);
    else channelDialog('', id);
  });
  setInterval(() => {
    if (
      s?.members.some(
        (m) =>
          m.communication_disabled_until &&
          Date.parse(m.communication_disabled_until) <= Date.now() &&
          Date.parse(m.communication_disabled_until) > Date.now() - 1500
      )
    )
      render();
  }, 1000);
}
const control = (op, glyph, title, id = '', cls = '') =>
  `<button type="button" class="tool ${cls}" data-act="${op}" data-id="${html(id)}" aria-label="${html(title)}" title="${html(title)}">${icon(glyph)}</button>`;
const menuItem = (op, glyph, label, id = '', cls = '') =>
  button(op, icon(glyph, 18) + html(label), id, 'menuItem ' + cls);
const roleList = () => [...s.roles].sort((a, b) => b.position - a.position);
const dot = (r) =>
  `<i class="roleDot" style="background:${r.color ? color(r.color) : 'var(--muted)'}"></i>`;
const isTimedOut = (m) => Date.parse(m.communication_disabled_until) > Date.now();
function presenceOf(u) {
  return u.bot
    ? ['online', 'demo'].includes(status)
      ? ['idle', 'dnd', 'offline'].includes(s.presence)
        ? s.presence
        : 'online'
      : 'offline'
    : s.profiles[u.id]?.status || 'online';
}
const statusText = (name) =>
  ({
    online: tr('Online', 'متصل'),
    idle: tr('Idle', 'خامل'),
    dnd: tr('Do Not Disturb', 'عدم الإزعاج'),
    offline: tr('Offline', 'غير متصل')
  })[name];
const activityOf = (u) => (u.bot ? s.activities?.[0]?.name : s.profiles[u.id]?.activity);
const dateText = (d) =>
  new Date(d).toLocaleDateString(ar ? 'ar' : 'en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
const roleTitle = () => tr('Roles', 'الرتب');
const newRoleTitle = () => tr('Create Role', 'إنشاء رتبة');
const prefTitle = () => tr('Appearance', 'المظهر');
const settingsTitle = () => tr('Server Settings', 'إعدادات السيرفر');
const editTitle = () => tr('Edit Server Profile', 'تعديل ملف السيرفر');
const checkRow = (name, label, checked) =>
  `<label class="switchRow">${html(label)}<input role="switch" type="checkbox" name="${name}" ${checked ? 'checked' : ''}></label>`;
const namesOfActions = () => ({
  10: tr('Created channel', 'إنشاء قناة'),
  11: tr('Updated channel', 'تعديل قناة'),
  12: tr('Deleted channel', 'حذف قناة'),
  20: tr('Kicked member', 'طرد عضو'),
  22: tr('Banned member', 'حظر عضو'),
  23: tr('Unbanned member', 'فك حظر'),
  24: tr('Updated member', 'تعديل عضو'),
  25: tr('Changed member roles', 'تعديل رتب عضو'),
  30: tr('Created role', 'إنشاء رتبة'),
  31: tr('Updated role', 'تعديل رتبة'),
  32: tr('Deleted role', 'حذف رتبة'),
  74: tr('Pinned message', 'تثبيت رسالة'),
  75: tr('Unpinned message', 'إلغاء تثبيت رسالة')
});
function closeFloat() {
  activeCard = null;
  if (floating?.open) floating.close();
}
function placeFloat(rect, below = false) {
  const w = floating.offsetWidth,
    h = floating.offsetHeight;
  let x = below
    ? ar
      ? rect.right - w
      : rect.left
    : rect.left > w + 12
      ? rect.left - w - 8
      : rect.right + 8;
  let y = below ? rect.bottom + 6 : rect.top - 12;
  floating.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px';
  floating.style.top = Math.max(8, Math.min(y, innerHeight - h - 8)) + 'px';
}
function floatPanel(rect, content, type, below = false) {
  floating.className = type;
  floating.innerHTML = content + '<div class="err" role="alert"></div>';
  if (!floating.open) floating.showModal();
  placeFloat(rect, below);
}
function roleChoices(m) {
  const id = m.user.id;
  return `<div class="rolePicker"><input type="search" id="filterRoles" placeholder="${tr('Search roles', 'ابحث عن رتبة')}" aria-label="${roleTitle()}">
  <div class="scrollList">${roleList()
    .filter((r) => r.id !== s.id && !r.managed)
    .map(
      (r) =>
        `<label class="choice">${dot(r)}<span>${html(r.name)}</span><input type="checkbox" data-role="${r.id}" ${m.roles.includes(r.id) ? 'checked' : ''}></label>`
    )
    .join('')}</div>
  ${menuItem('newRole', 'plus', newRoleTitle(), id)}</div>`;
}
function filterRows(input, selector) {
  const filter = () => {
    const q = input.value.toLowerCase().trim();
    for (const row of input.closest('dialog,#friends').querySelectorAll(selector))
      row.hidden = !row.textContent.toLowerCase().includes(q);
  };
  input.oninput = filter;
  filter();
}
function memberMenu(m) {
  const id = m.user.id;
  return (
    menuItem('card', 'users', tr('Profile', 'الملف الشخصي'), id) +
    (uid !== id ? menuItem('dm', 'chat', tr('Message', 'رسالة'), id) : '') +
    (m.user.bot
      ? menuItem('bot', 'bot', tr('Bot project', 'مشروع البوت'))
      : menuItem('switch', 'swap', tr('Act as ', 'التبديل إلى ') + titleOf(m), id)) +
    menuItem('editProfile', 'pen', editTitle(), id) +
    menuItem('picker', 'shield', roleTitle(), id) +
    (![s.owner_id, s.bot.id].includes(id)
      ? '<hr>' +
        (!(permissionsFor(s, id) & 8n)
          ? menuItem(
              'timeout',
              'clock',
              isTimedOut(m) ? tr('Remove Timeout', 'إزالة المهلة') : tr('Timeout', 'مهلة مؤقتة'),
              id
            )
          : '') +
        menuItem('kick', 'x', tr('Kick', 'طرد'), id, 'red') +
        menuItem('ban', 'shield', tr('Ban', 'حظر'), id, 'red')
      : '') +
    '<hr>' +
    menuItem('copy', 'copy', tr('Copy User ID', 'نسخ معرّف المستخدم'), id)
  );
}
function profileCard(m) {
  const u = m.user,
    id = u.id,
    p = s.profiles[id] || {};
  const since = Number((BigInt(id) >> 22n) + 1420070400000n);
  const roles = roleList().filter((r) => m.roles.includes(r.id));
  return `<div class="cover" style="background:${p.banner || tint(m) || '#6775c9'}">${control('editProfile', 'pen', editTitle(), id)}${control('personMenu', 'more', tr('More', 'المزيد'), id)}</div>
    <div class="cardBody"><div class="bigAvatar">${portrait(u, 80)}</div>
    <h2>${html(titleOf(m))} ${u.bot ? '<span class="badge">APP</span>' : ''}</h2>
    <div class="handle">${html(u.username)}${p.pronouns ? ' · ' + html(p.pronouns) : ''}</div>
    <small>${html(activityOf(u) || statusText(presenceOf(u)))}</small>
    ${p.about ? '<p dir="auto">' + html(p.about) + '</p>' : ''}
    <h4>${tr('Member Since', 'تاريخ الانضمام')}</h4>
    <div class="since">${icon('globe', 16)} ${dateText(since)} <span>•</span> ${icon('shield', 16)} ${dateText(m.joined_at)}</div>
    <h4>${roleTitle()}</h4>
    <div class="tags">${roles.map((r) => `<button type="button" class="roleTag" data-act="removeRole" data-id="${r.id}" title="${tr('Remove role', 'إزالة الرتبة')}" ${r.managed ? 'disabled' : ''}>${dot(r)}${html(r.name)}</button>`).join('')}
    ${control('picker', 'plus', tr('Add role', 'إضافة رتبة'), id, 'rolePlus')}</div>
    <div class="row">${uid !== id ? button('dm', icon('chat') + tr('Message', 'رسالة'), id, 'action') : ''}${u.bot ? '' : button('switch', icon('swap', 17) + tr('Act as ', 'التبديل إلى ') + html(titleOf(m)), id, 'action')}
    ${control('copy', 'copy', tr('Copy User ID', 'نسخ معرّف المستخدم'), id)}</div></div>`;
}
function showPerson(id, b, view = 'profile') {
  if (!member(id)) return;
  const rect = b?.getBoundingClientRect() || activeCard.rect;
  activeCard = { id, rect, view };
  refreshFloat(true);
}
function refreshFloat(force = false) {
  if (!activeCard || (!force && !floating.open)) return;
  const { id, rect, view } = activeCard,
    m = member(id);
  if (!m) return closeFloat();
  const query = $('filterRoles')?.value || '';
  const scroll = floating.querySelector('.scrollList')?.scrollTop || 0;
  const focused = document.activeElement?.id === 'filterRoles';
  const markup =
    view === 'menu'
      ? memberMenu(m)
      : view === 'picker'
        ? `<div class="row">${control('card', 'back', tr('Back', 'رجوع'), id)}<b>${html(titleOf(m))}</b></div>` +
          roleChoices(m)
        : profileCard(m);
  if (!force && activeCard.markup === markup) return;
  activeCard.markup = markup;
  floatPanel(rect, markup, view === 'profile' ? 'profileCard' : 'menu');
  if (view === 'picker') {
    const input = $('filterRoles');
    input.value = query;
    filterRows(input, '.choice');
    floating.querySelector('.scrollList').scrollTop = scroll;
    if (force || focused) input.focus();
  }
}
actions.person = (id, b) => showPerson(id, b);
actions.card = (id) => showPerson(id);
actions.picker = (id) => showPerson(id, null, 'picker');
actions.personMenu = (id) => showPerson(id, null, 'menu');
actions.removeRole = (id) => act('assignRole', activeCard.id, { role: id, add: false });
actions.copy = async (id) => {
  try {
    await navigator.clipboard.writeText(id);
    closeFloat();
    toast(tr('ID copied', 'تم نسخ المعرّف'));
  } catch {
    popup(tr('Copy ID', 'نسخ المعرّف'), '<code>' + html(id) + '</code>');
  }
};
actions.editProfile = (id) => {
  const m = member(id),
    p = s.profiles[id] || {};
  popup(
    editTitle(),
    `<div class="row">${avatar(m.user, 60)}<div class="grow"><label for="avatarFile">${tr('Change avatar', 'تغيير الصورة')}</label>
    <input type="file" accept="image/png,image/jpeg,image/webp" id="avatarFile" name="avatar"></div></div>
    ${p.avatar ? checkRow('reset', tr('Use default avatar', 'استخدام الصورة الافتراضية'), false) : ''}
    ${field('nick', tr('Server nickname', 'الاسم المستعار'), m.nick, 'maxlength="32" placeholder="' + html(m.user.username) + '"')}
    ${field('pronouns', tr('Pronouns', 'الضمائر'), p.pronouns, 'maxlength="40"')}
    ${field('banner', tr('Banner color', 'لون الغلاف'), p.banner || tint(m) || '#6775c9', 'type="color"')}
    <label for="about">${tr('About Me', 'نبذة عني')}</label><textarea dir="auto" rows="3" name="about" id="about" maxlength="190">${html(p.about)}</textarea>
    ${
      !m.user.bot
        ? `<label for="status">${tr('Status', 'الحالة')}</label><select name="status" id="status">${['online', 'idle', 'dnd', 'offline'].map((t) => `<option value="${t}" ${p.status === t ? 'selected' : ''}>${statusText(t)}</option>`).join('')}</select>
    ${field('activity', tr('Custom status', 'حالة مخصصة'), p.activity, 'maxlength="128"')}`
        : ''
    }`,
    saveText(),
    async (fd) => {
      const profile = { status: 'online', ...Object.fromEntries(fd) };
      const file = fd.get('avatar');
      profile.avatar = fd.has('reset') ? '' : p.avatar || '';
      if (file.size) {
        if (
          file.size > 8 * 1024 * 1024 ||
          !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
        )
          throw Error(tr('Choose a PNG, JPEG or WebP under 8 MB', 'اختر صورة أصغر من ٨ ميغابايت'));
        const img = await createImageBitmap(file);
        const canvas = document.createElement('canvas'),
          size = Math.min(img.width, img.height);
        canvas.width = canvas.height = 160;
        canvas
          .getContext('2d')
          .drawImage(
            img,
            (img.width - size) / 2,
            (img.height - size) / 2,
            size,
            size,
            0,
            0,
            160,
            160
          );
        img.close();
        profile.avatar = canvas.toDataURL('image/jpeg', 0.85);
      }
      await act('profile', id, { profile });
    }
  );
};
actions.timeout = (id) => {
  const timed = isTimedOut(member(id));
  popup(
    timed ? tr('Remove Timeout', 'إزالة المهلة') : tr('Timeout', 'مهلة مؤقتة'),
    '<p>' +
      html(titleOf(member(id))) +
      '</p>' +
      (timed
        ? ''
        : `<select name="minutes">${[1, 5, 10, 60, 1440, 10080].map((n) => `<option value="${n}">${n} ${tr('minutes', 'دقيقة')}</option>`).join('')}</select>`),
    saveText(),
    (fd) => act('timeout', id, { minutes: Number(fd.get('minutes')) })
  );
};

actions.serverMenu = (_, b) => {
  activeCard = null;
  floatPanel(
    b.getBoundingClientRect(),
    menuItem('settings', 'gear', settingsTitle()) +
      menuItem('roles', 'shield', roleTitle()) +
      menuItem('audit', 'clock', tr('Audit Log', 'سجل التدقيق')) +
      menuItem('notifications', 'bell', notificationTitle()) +
      menuItem(
        'hideMuted',
        box().hideMuted ? 'check' : 'mutebell',
        tr('Hide Muted Channels', 'إخفاء القنوات المكتومة')
      ) +
      menuItem('markGuild', 'check', tr('Mark Server as Read', 'تحديد السيرفر كمقروء')) +
      (status === 'demo' ? menuItem('support', 'folder', tr('Support Center', 'مركز الدعم')) : '') +
      '<hr>' +
      menuItem('add', 'users', tr('Add Member', 'إضافة عضو')) +
      menuItem('addChannel', 'plus', tr('Create Channel', 'إنشاء قناة')) +
      menuItem('addChannel', 'folder', tr('Create Category', 'إنشاء تصنيف'), 'category') +
      '<hr>' +
      menuItem('editProfile', 'pen', editTitle(), uid) +
      menuItem('appearance', 'sliders', prefTitle()) +
      menuItem('copy', 'copy', tr('Copy Server ID', 'نسخ معرّف السيرفر'), s.id),
    'menu',
    true
  );
};
actions.audit = () => {
  const names = namesOfActions();
  popup(
    tr('Audit Log', 'سجل التدقيق'),
    s.audit
      .map(
        (e) =>
          `<div class="audit"><b>${html(titleOf(member(e.user_id)) || e.user_id)}</b> · ${names[e.action_type]} · ${html(e.label)}
    <br><small>${new Date(e.timestamp).toLocaleString(ar ? 'ar' : 'en')} ${html(e.reason)}</small></div>`
      )
      .join('') || '<p>' + tr('No changes yet.', 'لا توجد تغييرات بعد.') + '</p>'
  );
};
const permissionNames = () => [
  [10, 'View Channels', 'عرض القنوات'],
  [11, 'Send Messages', 'إرسال الرسائل'],
  [6, 'Add Reactions', 'إضافة تفاعلات'],
  [16, 'Read Message History', 'قراءة سجل الرسائل'],
  [13, 'Manage Messages', 'إدارة الرسائل'],
  [51, 'Pin Messages', 'تثبيت الرسائل'],
  [52, 'Bypass Slowmode', 'تجاوز الوضع البطيء'],
  [14, 'Embed Links', 'تضمين الروابط'],
  [15, 'Attach Files', 'إرفاق الملفات'],
  [17, 'Mention @everyone', 'منشن الجميع'],
  [20, 'Connect', 'الاتصال'],
  [21, 'Speak', 'التحدث'],
  [31, 'Use Application Commands', 'استخدام أوامر التطبيقات'],
  [1, 'Kick Members', 'طرد الأعضاء'],
  [2, 'Ban Members', 'حظر الأعضاء'],
  [40, 'Timeout Members', 'تقييد الأعضاء'],
  [27, 'Manage Nicknames', 'إدارة الأسماء'],
  [4, 'Manage Channels', 'إدارة القنوات'],
  [28, 'Manage Roles', 'إدارة الرتب'],
  [7, 'View Audit Log', 'عرض سجل التدقيق'],
  [5, 'Manage Server', 'إدارة السيرفر'],
  [3, 'Administrator', 'مسؤول']
];
const bit = (n) => 1n << BigInt(n);
function roleEditor(id, target) {
  const r = s.roles.find((r) => r.id === id),
    base = id === s.id,
    perms = BigInt(r?.permissions || 0);
  if (r?.managed)
    return popup(
      r.name,
      '<p>' +
        tr('This role is managed by the bot.', 'يدير البوت هذه الرتبة تلقائياً.') +
        '</p>' +
        menuItem('roles', 'back', roleTitle())
    );
  popup(
    r ? r.name : newRoleTitle(),
    `<div class="row">${menuItem('roles', 'back', roleTitle())}${r ? control('copy', 'copy', tr('Copy Role ID', 'نسخ معرّف الرتبة'), r.id) : ''}</div>
    ${
      !base
        ? field('name', tr('Role name', 'اسم الرتبة'), r?.name, 'required maxlength="100"') +
          `<label for="roleColor">${tr('Role color', 'لون الرتبة')}</label>
      <div class="palette"><input id="roleColor" name="color" type="color" value="${color(r ? r.color || 0 : 0x5865f2)}">
      ${[
        '#000000',
        '#1abc9c',
        '#2ecc71',
        '#3498db',
        '#5865f2',
        '#9b59b6',
        '#e91e63',
        '#f1c40f',
        '#e67e22',
        '#e74c3c',
        '#95a5a6'
      ]
        .map(
          (v) =>
            `<button type="button" data-act="paint" data-id="${v}" style="background:${v}" title="${v}">${v === '#000000' ? '∅' : ''}</button>`
        )
        .join('')}</div>` +
          checkRow(
            'hoist',
            tr('Display role members separately', 'عرض أعضاء الرتبة في مجموعة منفصلة'),
            r?.hoist
          ) +
          checkRow(
            'mentionable',
            tr('Allow anyone to mention this role', 'السماح للجميع بمنشن الرتبة'),
            r?.mentionable
          )
        : ''
    }
    <details class="permissions" ${base ? 'open' : ''}><summary>${tr('Permissions', 'الصلاحيات')}</summary>
      ${permissionNames()
        .map(([n, en, arabic]) => checkRow('perm' + n, tr(en, arabic), perms & bit(n)))
        .join('')}</details>
    ${
      r && !base
        ? `<details><summary>${tr('Manage Members', 'إدارة الأعضاء')}</summary>
      <div class="scrollList">${s.members
        .map(
          (m) => `<label class="choice">${avatar(m.user, 25)}<span>${html(titleOf(m))}</span>
      <input type="checkbox" data-member="${m.user.id}" ${m.roles.includes(id) ? 'checked' : ''}></label>`
        )
        .join('')}</div></details>`
        : ''
    }
    ${r && !base && id !== MOD ? button('deleteRole', tr('Delete Role', 'حذف الرتبة'), id, 'danger') : ''}`,
    saveText(),
    async (fd) => {
      let permissions = perms;
      for (const [n] of permissionNames())
        permissions = fd.has('perm' + n) ? permissions | bit(n) : permissions & ~bit(n);
      const fields = { permissions: String(permissions) };
      if (!base)
        Object.assign(fields, {
          name: fd.get('name'),
          color: parseInt(fd.get('color').slice(1), 16),
          hoist: fd.has('hoist'),
          mentionable: fd.has('mentionable')
        });
      const before = new Set(s.roles.map((r) => r.id));
      if (r) {
        await act('editRole', id, { fields });
        for (const box of dialog.querySelectorAll('[data-member]')) {
          if (box.checked !== box.defaultChecked)
            await act('assignRole', box.dataset.member, { role: id, add: box.checked });
        }
      } else {
        await act('newRole', fields.name, { fields });
        if (target)
          await act('assignRole', target, {
            role: s.roles.find((r) => !before.has(r.id)).id,
            add: true
          });
      }
      actions.roles();
    }
  );
}
actions.paint = (id) => {
  $('roleColor').value = id;
};
actions.editRole = (id) => roleEditor(id);
actions.newRole = (id) => roleEditor('', id);
actions.deleteRole = (id) =>
  popup(
    tr('Delete role?', 'حذف الرتبة؟'),
    html(s.roles.find((r) => r.id === id)?.name),
    tr('Delete', 'حذف'),
    async () => {
      await act('deleteRole', id);
      actions.roles();
    }
  );
actions.upRole = (id) => moveRole(id, 1);
actions.downRole = (id) => moveRole(id, -1);
async function moveRole(id, delta) {
  await act('moveRole', id, { position: s.roles.find((r) => r.id === id).position + delta });
  actions.roles();
}
actions.roles = () => {
  popup(
    roleTitle(),
    `<div class="row"><input type="search" id="roleSearch" placeholder="${tr('Search roles', 'بحث في الرتب')}">${button('newRole', icon('plus', 16) + newRoleTitle(), '', 'action')}</div>
    <p>${tr('The highest colored role sets the member’s name color.', 'تحدد أعلى رتبة ملوّنة لون اسم العضو.')}</p>
    ${roleList()
      .map(
        (r) => `<div class="roleLine">
      ${button('editRole', dot(r) + '<span>' + html(r.name) + '</span><small>' + icon('users', 15) + ' ' + (r.id === s.id ? s.members.length : s.members.filter((m) => m.roles.includes(r.id)).length) + '</small>', r.id, 'menuItem')}
      ${r.position && r.position < s.roles.length - 1 ? control('upRole', 'up', tr('Move up', 'رفع'), r.id) : ''}
      ${r.position > 1 ? control('downRole', 'down', tr('Move down', 'خفض'), r.id) : ''}
      ${control('editRole', 'pen', tr('Edit role', 'تعديل الرتبة'), r.id)}</div>`
      )
      .join('')}`
  );
  filterRows($('roleSearch'), '.roleLine');
};
function channelDialog(id, parent = '') {
  const c = channel(id);
  if (isDM(c)) return popup(dmName(c), '<code>' + html(c.id) + '</code>');
  const overwrites = structuredClone(
    c?.permission_overwrites || channel(parent)?.permission_overwrites || []
  );
  const type = c?.type ?? (parent === 'voice' ? 2 : parent === 'category' ? 4 : 0);
  const kind = [
    [0, 'Text', 'نصية'],
    [2, 'Voice', 'صوتية'],
    [4, 'Category', 'تصنيف'],
    [5, 'Announcement', 'إعلانات'],
    [13, 'Stage', 'منصة'],
    [15, 'Forum', 'منتدى']
  ];
  const targets = [
    ...roleList()
      .reverse()
      .map((r) => [r.id, r.name, 0]),
    ...s.members.map((m) => [m.user.id, titleOf(m), 1])
  ];
  const privateChannel = () => overwrites.some((o) => o.id === s.id && BigInt(o.deny) & 1024n);
  let changed = false;
  popup(
    c ? tr('Edit Channel', 'تعديل القناة') : tr('Create Channel', 'إنشاء قناة'),
    `${
      c
        ? `<code>Channel ID  ${c.id}</code><p>${tr('Members with access', 'الأعضاء الذين يمكنهم الدخول')} · ${s.members.filter((m) => permissionsFor(s, m.user.id, c) & 1024n).length}</p>`
        : `<label for="type">${tr('Channel type', 'نوع القناة')}</label><select id="type" name="type">${kind.map(([n, en, a]) => `<option value="${n}" ${n === type ? 'selected' : ''}>${tr(en, a)}</option>`).join('')}</select>`
    }
    ${field('name', tr('Channel name', 'اسم القناة'), c?.name, 'required maxlength="100"')}
    <div id="channelOptions"><label for="parent">${tr('Category', 'التصنيف')}</label><select id="parent" name="parent"><option value="">—</option>
    ${s.channels
      .filter((k) => k.type === 4)
      .map(
        (k) =>
          `<option value="${k.id}" ${k.id === (c?.parent_id || parent) ? 'selected' : ''}>${html(k.name)}</option>`
      )
      .join('')}</select>
    <div id="textOptions">${field('topic', tr('Channel topic', 'موضوع القناة'), c?.topic, 'maxlength="1024"')}
    ${field('slow', tr('Slowmode in seconds', 'الوضع البطيء بالثواني'), c?.rate_limit_per_user || 0, 'type="number" min="0" max="21600"')}</div></div>
    ${checkRow('private', tr('Private Channel', 'قناة خاصة'), privateChannel())}
    <details id="overrides"><summary>${tr('Permissions', 'الصلاحيات')}</summary>
      <label for="who">${tr('Role or member', 'الرتبة أو العضو')}</label>
      <select id="who">${targets.map(([key, name]) => `<option value="${key}">${html(name)}</option>`).join('')}</select>
      <div id="rights"></div>
    </details>
    ${c ? button('deleteChannel', tr('Delete Channel', 'حذف القناة'), id, 'danger') : ''}`,
    c ? saveText() : tr('Create Channel', 'إنشاء قناة'),
    async (fd) => {
      const fields = { parent_id: currentType() === 4 ? null : fd.get('parent') || null };
      if (![2, 4, 13].includes(currentType()))
        Object.assign(fields, {
          topic: fd.get('topic'),
          rate_limit_per_user: Number(fd.get('slow'))
        });
      if (changed || c) fields.permission_overwrites = overwrites;
      if (c)
        return act('editChannel', null, { cid: id, fields: { ...fields, name: fd.get('name') } });
      const before = new Set(s.channels.map((c) => c.id));
      await act('newChannel', fd.get('name'), {
        type: currentType(),
        parent: fields.parent_id,
        fields
      });
      const added = texts().find((ch) => !before.has(ch.id));
      if (added) navigate(added.id);
      else if (!texts().some((ch) => !before.has(ch.id)) && ![2, 4, 13].includes(currentType()))
        toast(tr('Switch to a member with access.', 'بدّل إلى عضو يملك صلاحية الدخول.'));
    }
  );
  const currentType = () => (c ? c.type : Number($('type').value));
  function options() {
    $('channelOptions').hidden = currentType() === 4;
    $('textOptions').hidden = [2, 13].includes(currentType());
  }
  if (!c) $('type').onchange = options;
  options();
  const toggle = dialog.querySelector('[name=private]');
  function setPermission(key, n, value) {
    changed = true;
    const ov = overwrites.find((o) => o.id === key) || {
      id: key,
      type: targets.find((t) => t[0] === key)[2],
      allow: '0',
      deny: '0'
    };
    for (const field of ['allow', 'deny'])
      ov[field] = String(
        value === field ? BigInt(ov[field]) | bit(n) : BigInt(ov[field]) & ~bit(n)
      );
    if (!overwrites.includes(ov)) overwrites.push(ov);
    if (ov.allow === '0' && ov.deny === '0') overwrites.splice(overwrites.indexOf(ov), 1);
    toggle.checked = privateChannel();
  }
  function rights() {
    const ov = overwrites.find((o) => o.id === $('who').value);
    $('rights').innerHTML = permissionNames()
      .filter(([n]) => [10, 11, 6, 13, 16, 20, 21, 51].includes(n))
      .map(
        ([n, en, a]) =>
          `<label class="choice"><span>${tr(en, a)}</span><select data-bit="${n}">
      <option value="inherit">${tr('Inherit', 'تلقائي')}</option>
      <option value="allow" ${ov && BigInt(ov.allow) & bit(n) ? 'selected' : ''}>✓ ${tr('Allow', 'سماح')}</option>
      <option value="deny" ${ov && BigInt(ov.deny) & bit(n) ? 'selected' : ''}>× ${tr('Deny', 'منع')}</option></select></label>`
      )
      .join('');
  }
  $('rights').onchange = (e) =>
    setPermission($('who').value, Number(e.target.dataset.bit), e.target.value);
  $('who').onchange = rights;
  $('parent').onchange = () => {
    if (c || changed) return;
    overwrites.splice(
      0,
      overwrites.length,
      ...structuredClone(channel($('parent').value)?.permission_overwrites || [])
    );
    toggle.checked = privateChannel();
    rights();
  };
  toggle.onchange = () => {
    setPermission(s.id, 10, toggle.checked ? 'deny' : 'inherit');
    if (toggle.checked) $('overrides').open = true;
    rights();
  };
  rights();
}
actions.addChannel = (id) => channelDialog('', id);
actions.channelInfo = (id) => channelDialog(id || cid);

actions.pins = () => {
  const pins = s.messages.filter((m) => m.channel_id === cid && m.pinned && !m.privateTo);
  popup(
    tr('Pinned Messages', 'الرسائل المثبتة'),
    pins
      .map((m) =>
        button(
          'locate',
          '<b>' + html(m.author.username) + '</b> ' + html(m.content || m.embeds[0]?.title || m.id),
          m.id,
          'menuItem'
        )
      )
      .join('') ||
      '<p>' +
        tr('No pinned messages in this channel.', 'لا توجد رسائل مثبتة في هذه القناة.') +
        '</p>'
  );
};
actions.locate = (id) => {
  closeFloat();
  dialog.close();
  const target = s.messages.find((m) => m.id === id);
  if (target && target.channel_id !== cid) navigate(target.channel_id);
  $('search').value = '';
  chat();
  const msg = $('message-' + id);
  if (!msg) return toast(tr('Message unavailable', 'الرسالة غير متاحة'));
  msg.scrollIntoView({ block: 'center' });
  msg.animate([{ backgroundColor: '#5865f288' }, { backgroundColor: 'transparent' }], {
    duration: 1400
  });
};
actions.pin = async (id) => {
  await act('pin', null, { mid: id });
  dialog.close();
};
actions.reply = (id) => {
  dialog.close();
  replyId = id;
  renderReply();
  draft.focus();
};
actions.clearReply = () => actions.reply('');
actions.quickReact = (id, b) => act('react', id, { mid: b.closest('article').dataset.id });
actions.mention = () => {
  draft.value += '@';
  draft.focus();
  suggest();
};
actions.complete = (id) => {
  draft.value = draft.value.replace(/[@#][^\s]*$/u, id + ' ');
  draft.focus();
  suggest();
};
function renderReply() {
  const msg = s.messages.find((m) => m.id === replyId && m.channel_id === cid && !m.privateTo);
  if (!msg) replyId = '';
  $('replyBar').hidden = !msg;
  $('replyBar').innerHTML = msg
    ? icon('reply', 17) +
      tr('Replying to ', 'رد على ') +
      '<b>' +
      html(titleOf(member(msg.author.id)) || msg.author.username) +
      '</b><span class="grow"></span>' +
      control('clearReply', 'x', tr('Cancel reply', 'إلغاء الرد'))
    : '';
}
async function voiceAction(id) {
  await act('voice', id, { self_mute: muted, self_deaf: deafened });
  toast(tr('Simulated voice state · no audio', 'محاكاة الاتصال بدون نقل صوت'));
}
actions.voice = voiceAction;
actions.leave = () => voiceAction(null);
actions.mic = () => {
  muted = !muted;
  if (!muted) deafened = false;
  panels();
  const call = s.voice_states.find((v) => v.user_id === uid);
  if (call) return voiceAction(call.channel_id);
};
actions.phones = () => {
  deafened = !deafened;
  if (deafened) muted = true;
  panels();
  const call = s.voice_states.find((v) => v.user_id === uid);
  if (call) return voiceAction(call.channel_id);
};
function showMembers() {
  const visibleMembers = s.members.filter(
    (m) => !cid || permissionsFor(s, m.user.id, channel(cid)) & 1024n
  );
  const groups = new Map(
    roleList()
      .filter((r) => r.hoist && r.id !== s.id)
      .map((r) => [r.id, []])
  );
  groups.set('online', []);
  groups.set('offline', []);
  for (const m of visibleMembers) {
    const group =
      presenceOf(m.user) === 'offline'
        ? 'offline'
        : [...groups.keys()].find((id) => m.roles.includes(id)) || 'online';
    groups.get(group).push(m);
  }
  const list = [...groups]
    .map(([id, members]) => {
      if (!members.length) return '';
      const label =
        id === APP_ROLE
          ? tr('Apps', 'التطبيقات')
          : s.roles.find((r) => r.id === id)?.name || statusText(id);
      return (
        `<div class="group">${html(label)} — ${members.length}</div>` +
        members
          .sort((a, b) => titleOf(a).localeCompare(titleOf(b)))
          .map(person)
          .join('')
      );
    })
    .join('');
  $('members').innerHTML =
    activityPanel(visibleMembers) +
    `<div class="section-title">${tr('Members', 'الأعضاء')} · ${visibleMembers.length}${control('add', 'plus', tr('Add member', 'إضافة عضو'))}</div>` +
    list;
}
function showDock(me) {
  $('profile').innerHTML =
    button(
      'actors',
      portrait(me.user) +
        `<div><b class="profileName">${html(titleOf(me))}</b><small>${html(activityOf(me.user) || statusText(presenceOf(me.user)))}</small></div>`,
      '',
      'actor'
    ) +
    control(
      'mic',
      'mic',
      muted ? tr('Unmute', 'إلغاء الكتم') : tr('Mute', 'كتم'),
      '',
      muted ? 'red slash' : ''
    ) +
    control(
      'phones',
      'phones',
      deafened ? tr('Undeafen', 'إلغاء الصمم') : tr('Deafen', 'كتم الصوت'),
      '',
      deafened ? 'red slash' : ''
    ) +
    control('appearance', 'gear', prefTitle());
}

actions.addMenu = () => {
  $('suggestions').innerHTML =
    (key && permissionsFor(s, uid, channel(cid)) & 32768n
      ? menuItem('upload', 'folder', tr('Upload a File', 'رفع ملف'))
      : '') +
    (!channel(cid)?.localParticipants && !draft.disabled
      ? menuItem('embed', 'embed', tr('Create Embed', 'إنشاء إمبد')) +
        menuItem('commands', 'terminal', tr('Use Commands', 'استخدام الأوامر'))
      : menuItem('emoji', 'smile', tr('Emoji', 'رموز تعبيرية')));
  $('suggestions').hidden = false;
};
actions.upload = () => {
  $('suggestions').hidden = true;
  $('upload').click();
};
actions.detach = () => {
  $('attached').hidden = true;
  $('upload').value = '';
};
function attachments(m) {
  return (m.attachments || [])
    .map((f) => {
      if (
        !key ||
        !f.url?.startsWith(location.origin + '/files/') ||
        !/^\/files\/[a-f0-9]{48}$/.test(f.url.slice(location.origin.length))
      )
        return '';
      const image = f.content_type?.startsWith('image/')
        ? `<img alt="${html(f.filename)}" src="${f.url}">`
        : icon('folder');
      return `<a class="attachment" href="${f.url}" download="${html(f.filename)}">${image}<span>${html(f.filename)} · ${Math.ceil(f.size / 1024)} KB</span></a>`;
    })
    .join('');
}
function demoContent(m) {
  if (!ar || !m?.demoKey || m.edited_timestamp) return m;
  if (m.demoKey === 'ticketLink')
    return { ...m, content: 'تم فتح تذكرة في ' + (m.content.match(/<#\d+>/)?.[0] || '') };
  if (m.demoKey === 'ticketWelcome')
    return {
      ...m,
      content: 'أهلًا ' + (m.content.match(/<@\d+>/)?.[0] || '') + '، اشرح مشكلتك هنا.',
      components: [
        { type: 1, components: [{ ...m.components[0].components[0], label: 'إغلاق التذكرة' }] }
      ]
    };
  if (m.demoKey === 'desk')
    return {
      ...m,
      embeds: [
        {
          ...m.embeds[0],
          title: 'تقديم طلب دعم',
          description:
            '**تحتاج مساعدة؟** افتح تذكرة خاصة من الزر أدناه.\nاكتب خطوات ظهور المشكلة وأرفق صورة توضحها عند الحاجة.\n\n> لا تشارك كلمة مرور أو توكن.',
          fields: [
            { name: 'الخصوصية', value: 'أنت وفريق الدعم', inline: true },
            { name: 'الحد المتاح', value: 'تذكرة واحدة مفتوحة', inline: true }
          ]
        }
      ],
      components: [
        { type: 1, components: [{ ...m.components[0].components[0], label: 'فتح تذكرة' }] }
      ]
    };
  if (m.demoKey === 'welcome')
    return {
      ...m,
      content: 'أهلًا بك في **' + s.name + '**! 👋',
      embeds: [
        {
          title: 'مركز الدعم',
          description: 'تحتاج مساعدة؟ افتح قناة خاصة مع فريق الدعم.',
          color: 0x5865f2
        }
      ],
      components: [
        { type: 1, components: [{ ...m.components[0].components[0], label: 'فتح تذكرة' }] }
      ]
    };
  if (m.demoKey === 'question') return { ...m, content: 'هل يقدر الكل يشوف تذكرتي؟' };
  if (m.demoKey === 'answer')
    return {
      ...m,
      content:
        'أنت والمشرفون فقط. جرّب تفتح تذكرة هنا أو في ' +
        (m.content.match(/<#\d+>/)?.[0] || '#support') +
        '.'
    };
  return m;
}
