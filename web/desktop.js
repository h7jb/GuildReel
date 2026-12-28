const boxes = new Map();
let baseline = '0',
  activity,
  pendingTimer,
  noticeTimeout,
  inboxTab = 'unread';
const box = () => {
  if (!boxes.has(uid))
    boxes.set(uid, {
      ...mailbox(baseline),
      seen: baseline,
      history: [],
      future: [],
      friendsTab: 'online'
    });
  return boxes.get(uid);
};
const homeView = () => cid === 'friends' || isDM(channel(cid));
const dmMembers = (c) =>
  participants(c, s.bot.id)
    .filter((id) => id !== uid)
    .map(member)
    .filter(Boolean);
const dmName = (c) => dmMembers(c).map(titleOf).join(', ') || tr('Former member', 'عضو سابق');
const dmAvatar = (c, size = 32) => {
  const peers = dmMembers(c);
  return c.type === 1 && peers.length
    ? portrait(peers[0].user, size)
    : `<span class="groupIcon" style="width:${size}px;height:${size}px">${icon('users', size * 0.55)}</span>`;
};
const roomName = (c) => (isDM(c) ? dmName(c) : '#' + c.name);
function previewOf(m) {
  const caption =
    m?.content ||
    m?.embeds?.[0]?.title ||
    m?.embeds?.[0]?.description ||
    m?.attachments?.[0]?.filename ||
    m?.components?.[0]?.content ||
    tr('Message', 'رسالة');
  return String(caption)
    .replace(/<(@&|@!?|#)(\d+)>/g, (_, type, id) => {
      if (type === '#') {
        const c = channel(id);
        return c && visible(c) && !isDM(c) ? '#' + c.name : '#unknown';
      }
      return (
        '@' +
        (type === '@&'
          ? s.roles.find((r) => r.id === id)?.name || 'unknown'
          : titleOf(member(id)) || 'unknown')
      );
    })
    .replace(/\|\|[^|]+\|\|/g, '••••')
    .replace(/\*\*|__|\x60/g, '')
    .slice(0, 180);
}
const badge = (n) => (n ? `<b class="counter">${n > 99 ? '99+' : n}</b>` : '');
const mutedChannel = (c) => mutedFor(box(), c);
function resetDesktop() {
  boxes.clear();
  baseline = s.messages.at(-1)?.id || '0';
  clearTimeout(pendingTimer);
  $('notice').hidden = true;
  inboxTab = 'unread';
}
function markRead(c) {
  if (c?.last_message_id) box().read.set(c.id, c.last_message_id);
}
function desktopState(bottom) {
  const current = channel(cid),
    home = homeView(),
    b = box();
  if (current && !home) b.lastGuildChannel = cid;
  if (
    bottom ||
    (!document.hidden &&
      !$('search').value &&
      stream.scrollHeight - stream.scrollTop - stream.clientHeight < 110)
  )
    markRead(current);
  activity = inboxFor(s, uid, b);
  const recent = activity.messages
    .filter((x) => x.alert && BigInt(x.m.id) > BigInt(b.seen) && x.c.id !== cid)
    .at(-1);
  const presence = presenceOf(member(uid).user);
  if (recent && !['offline', 'dnd'].includes(presence)) {
    const { c, m } = recent;
    $('notice').innerHTML =
      button(
        'locate',
        avatar(m.author, 36) +
          `<span><strong>${html(m.author.username)}${c.type === 1 ? '' : ' · ' + html(roomName(c))}</strong><span dir="auto">${html(previewOf(demoContent(m)))}</span></span>`,
        m.id,
        ''
      ) + control('closeNotice', 'x', tr('Dismiss', 'إغلاق'));
    $('notice').hidden = false;
    clearTimeout(noticeTimeout);
    noticeTimeout = setTimeout(actions.closeNotice, 5500);
  }
  b.seen = s.messages.at(-1)?.id || b.seen;
  main.classList.toggle('home', home);
  main.classList.toggle('friends', cid === 'friends');
  main.classList.toggle('peerChat', !!current?.localParticipants);
  for (const [op, n] of [
    ['home', activity.directCount],
    ['guildHome', activity.mentionCount],
    ['inbox', activity.counts.size]
  ]) {
    const button = document.querySelector('button[data-act="' + op + '"]');
    button.setAttribute('aria-label', button.title);
    button.querySelector('.counter')?.remove();
    button.insertAdjacentHTML('beforeend', badge(n));
    button.classList.toggle('active', op === 'home' ? home : op === 'guildHome' && !home);
  }
  document.querySelector('[data-act=back]').disabled = !b.history.length;
  document.querySelector('[data-act=forward]').disabled = !b.future.length;
  const bell = document.querySelector('.roomhead [data-act=bell]');
  bell.disabled = !current;
  bell.innerHTML = icon(current && mutedChannel(current) ? 'mutebell' : 'bell');
  $('search').placeholder = tr('Search', 'بحث');
  if (floating.open && floating.classList.contains('inbox')) renderInbox();
  clearTimeout(pendingTimer);
  const ends = [...b.muted.values()].filter((n) => Number.isFinite(n) && n > Date.now());
  if (ends.length) pendingTimer = setTimeout(() => render(), Math.min(...ends) - Date.now() + 50);
}
actions.closeNotice = () => {
  $('notice').hidden = true;
};
function saveDraft() {
  if (!cid || cid === 'friends') return;
  if (draft.value || replyId) box().drafts.set(cid, { text: draft.value, replyId });
  else box().drafts.delete(cid);
}
function restoreDraft() {
  const d = box().drafts.get(cid);
  draft.value = d?.text || '';
  replyId = d?.replyId || '';
}
function goHistory(from, to) {
  const b = box();
  while (b[from].length) {
    const next = b[from].pop();
    if (next !== cid && (next === 'friends' || texts().some((c) => c.id === next))) {
      b[to].push(cid);
      return navigate(next, false);
    }
  }
  render();
}
actions.back = () => goHistory('history', 'future');
actions.forward = () => goHistory('future', 'history');
actions.home = () => navigate('friends');
actions.guildHome = () => {
  const rooms = texts().filter((c) => !isDM(c));
  const id = rooms.find((c) => c.id === box().lastGuildChannel)?.id || rooms[0]?.id;
  if (id) navigate(id);
  else if (homeView()) {
    cid = null;
    render(true);
  } else actions.addChannel();
};
async function startDM(peers) {
  const actor = uid;
  await act('dm', null, { peers });
  if (actor !== uid) return;
  const ids = [uid, ...peers].sort().join();
  const ch = s.channels.find(
    (c) => isDM(c) && [...participants(c, s.bot.id)].sort().join() === ids
  );
  if (ch) navigate(ch.id);
}
actions.dm = (id) => startDM([id || s.bot.id]);
actions.newDM = () => {
  popup(
    tr('Select Friends', 'اختيار الأصدقاء'),
    `<input type="search" id="findPeer" placeholder="${tr('Search members', 'البحث عن أعضاء')}"><p id="groupLimit"></p><div class="scrollList">` +
      s.members
        .filter((m) => m.user.id !== uid)
        .map(
          (m) =>
            `<label class="choice">${portrait(m.user, 30)}<span>${html(titleOf(m))} ${m.user.bot ? '<b class="badge">APP</b>' : ''}</span><input type="checkbox" name="peers" value="${m.user.id}"></label>`
        )
        .join('') +
      '</div>',
    tr('Create DM', 'بدء محادثة'),
    (fd) => startDM(fd.getAll('peers'))
  );
  const update = () => {
    const ids = new FormData($('editor')).getAll('peers');
    const disabled = ids.includes(s.bot.id) || ids.length >= 9;
    for (const el of $('editor').querySelectorAll('[name=peers]'))
      el.disabled = !el.checked && (disabled || (ids.length > 0 && el.value === s.bot.id));
    $('groupLimit').textContent = ids.includes(s.bot.id)
      ? tr('Direct message with an app', 'محادثة خاصة مع التطبيق')
      : tr('Choose up to 9 members', 'اختر حتى ٩ أعضاء') + ' · ' + ids.length + '/9';
    $('editor').querySelector('.end .action').disabled = !ids.length;
  };
  filterRows($('findPeer'), '.choice');
  $('editor').onchange = update;
  update();
};
function activityPanel(people, friends = false) {
  const active = people.filter((m) => activityOf(m.user) && presenceOf(m.user) !== 'offline');
  if (!active.length && !friends) return '';
  return (
    `<div class="section-title">${friends ? tr('Active Now', 'نشط الآن') : tr('Activity', 'النشاط') + ' — ' + active.length}</div>` +
    (active.length
      ? active
          .map((m) =>
            button(
              'person',
              avatar(m.user, 32) +
                '<span><strong>' +
                html(titleOf(m)) +
                '</strong><small>' +
                html(activityOf(m.user)) +
                '</small></span>',
              m.user.id,
              'activityCard'
            )
          )
          .join('')
      : '<p class="quiet">' +
        tr(
          'Activities will appear here when members set a status.',
          'يظهر النشاط هنا عندما يحدّد الأعضاء حالة مخصّصة.'
        ) +
        '</p>')
  );
}
function homePanels(view) {
  const dms = view
    .filter(isDM)
    .sort((a, b) => Number(BigInt(b.last_message_id || 0) - BigInt(a.last_message_id || 0)));
  const friends = tr('Friends', 'الأصدقاء');
  $('location').innerHTML = icon('chat', 16) + friends;
  document.querySelector('#dmHead button').textContent = tr(
    'Find or start a conversation',
    'ابحث أو ابدأ محادثة'
  );
  $('channels').innerHTML =
    button(
      'home',
      icon('users', 21) + friends,
      '',
      'item top' + (cid === 'friends' ? ' active' : '')
    ) +
    (dms.some((c) => !c.localParticipants)
      ? ''
      : button(
          'dm',
          avatar(s.bot, 24) + html(s.bot.username) + '<b class="badge">APP</b>',
          s.bot.id,
          'item top'
        )) +
    `<hr><div class="section-title">${tr('Direct Messages', 'الرسائل الخاصة')}${control('newDM', 'plus', tr('Create DM', 'بدء محادثة'))}</div>` +
    dms
      .map((c) => {
        const last = s.messages.find((m) => m.id === c.last_message_id);
        return button(
          'channel',
          dmAvatar(c) +
            '<span>' +
            html(dmName(c)) +
            '<small dir="auto">' +
            html(
              last
                ? previewOf(last)
                : c.type === 3
                  ? participants(c, s.bot.id).length + ' ' + tr('members', 'أعضاء')
                  : ''
            ) +
            '</small></span>' +
            badge(activity.counts.get(c.id)?.pings),
          c.id,
          'person dmRow ' + (c.id === cid ? 'active' : mutedChannel(c) ? 'muted' : '')
        );
      })
      .join('');
  if (cid !== 'friends') {
    const peers = dmMembers(channel(cid));
    const m = peers[0];
    $('members').innerHTML =
      peers.length === 1
        ? `<div class="dmProfile"><div class="cover" style="background:${s.profiles[m.user.id]?.banner || tint(m) || '#5865f2'}"></div>${portrait(m.user, 78)}<h2>${html(titleOf(m))}</h2>${html(m.user.username)}<p>${html(s.profiles[m.user.id]?.about || activityOf(m.user) || statusText(presenceOf(m.user)))}</p>${button('person', tr('View Profile', 'عرض الملف'), m.user.id)}${!m.user.bot ? button('switch', tr('Act as ', 'التبديل إلى ') + html(titleOf(m)), m.user.id, 'action') : ''}</div>`
        : '<div class="section-title">' +
          tr('Members', 'الأعضاء') +
          '</div>' +
          [member(uid), ...peers].map(person).join('');
    return;
  }
  const tab = box().friendsTab;
  const others = s.members
    .filter(
      (m) => m.user.id !== uid && !m.user.bot && (tab === 'all' || presenceOf(m.user) !== 'offline')
    )
    .sort((a, b) => titleOf(a).localeCompare(titleOf(b)));
  const query = $('friendSearch')?.value || '',
    focused = document.activeElement?.id === 'friendSearch';
  $('friends').innerHTML =
    `<div class="bar">${control('side', 'menu', tr('Channels', 'القنوات'), '', 'mobile')}${icon('users')}<b>${friends}</b>${['online', 'all'].map((id) => button('friendsTab', id === 'all' ? tr('All', 'الكل') : tr('Online', 'متصل'), id, tab === id ? 'tab active' : 'tab')).join('')}${button('add', tr('Add Friend', 'إضافة صديق'), '', 'action success')}<span class="grow"></span>${control('newDM', 'addUser', tr('New Group DM', 'مجموعة جديدة'))}</div>
  <div class="friendList"><input type="search" id="friendSearch" placeholder="${tr('Search', 'بحث')}" value="${html(query)}"><h4>${tab === 'all' ? tr('All Friends', 'جميع الأصدقاء') : tr('Online', 'متصل')} — ${others.length}</h4>${others.map((m) => `<div class="friendRow">${button('dm', portrait(m.user, 36) + '<span><b>' + html(titleOf(m)) + '</b><small>' + html(activityOf(m.user) || statusText(presenceOf(m.user))) + '</small></span>', m.user.id, 'friendName')}${control('dm', 'chat', tr('Message', 'رسالة'), m.user.id)}${control('person', 'more', tr('Profile', 'الملف الشخصي'), m.user.id)}</div>`).join('')}</div>`;
  filterRows($('friendSearch'), '.friendRow');
  if (focused) $('friendSearch').focus();
  $('members').innerHTML = activityPanel(others, true);
}
actions.friendsTab = (id) => {
  box().friendsTab = id;
  panels();
};

const notificationTitle = () => tr('Notification Settings', 'إعدادات الإشعارات');
const levels = () => ({
  all: tr('All Messages', 'كل الرسائل'),
  mentions: tr('Only @mentions', 'المنشن فقط'),
  nothing: tr('Nothing', 'لا شيء')
});
const muteTimes = () => [
  [15, tr('For 15 Minutes', 'لمدة ١٥ دقيقة')],
  [60, tr('For 1 Hour', 'لمدة ساعة')],
  [180, tr('For 3 Hours', 'لمدة ٣ ساعات')],
  [480, tr('For 8 Hours', 'لمدة ٨ ساعات')],
  [1440, tr('For 24 Hours', 'لمدة يوم')],
  [-1, tr('Until I turn it back on', 'حتى ألغيه')]
];
const readTitle = () => tr('Mark as Read', 'تحديد كمقروء');
function channelContext(id, b) {
  const c = channel(id);
  activeCard = null;
  floatPanel(
    b.getBoundingClientRect(),
    menuItem('markChannel', 'check', readTitle(), id) +
      menuItem('bell', 'bell', notificationTitle(), id) +
      (!isDM(c) ? menuItem('channelInfo', 'gear', tr('Edit Channel', 'تعديل القناة'), id) : '') +
      menuItem('copy', 'copy', tr('Copy Channel ID', 'نسخ معرّف القناة'), id),
    'menu'
  );
}
actions.markChannel = (id) => {
  markRead(channel(id));
  closeFloat();
  render();
};
actions.markGuild = () => {
  texts()
    .filter((c) => !isDM(c))
    .forEach(markRead);
  closeFloat();
  render();
};
actions.hideMuted = () => {
  box().hideMuted = !box().hideMuted;
  closeFloat();
  render();
};
actions.bell = (id, b) => {
  const c = channel(id || cid);
  if (!c) return;
  const parent = channel(c.parent_id);
  const inherited = box().levels.get(parent?.id) || (isDM(c) ? 'all' : box().level);
  const off = box().muted.get(c.id) > Date.now();
  const defaults = parent
    ? tr('Use Category Default', 'إعداد التصنيف')
    : tr('Use Default', 'الإعداد الافتراضي');
  activeCard = null;
  floatPanel(
    b.getBoundingClientRect(),
    (off
      ? menuItem('unmute', 'bell', tr('Unmute ', 'إلغاء كتم ') + roomName(c), c.id)
      : `<details class="muteMenu"><summary>${tr('Mute ', 'كتم ')}${html(roomName(c))} ${icon('down', 15)}</summary>${muteTimes()
          .map(([n, t]) => menuItem('mute', 'clock', t, c.id + '-' + n))
          .join('')}</details>`) +
      '<hr>' +
      Object.entries({ default: defaults, ...levels() })
        .map(([mode, title]) =>
          button(
            'level',
            '<span>' +
              title +
              (mode === 'default' ? '<small>' + levels()[inherited] + '</small>' : '') +
              '</span><i class="radio ' +
              ((box().levels.get(c.id) || 'default') === mode ? 'checked' : '') +
              '"></i>',
            c.id + '-' + mode,
            'menuItem mode'
          )
        )
        .join('') +
      (!isDM(c)
        ? '<hr>' +
          menuItem('notifications', 'sliders', tr('Server Notifications', 'إشعارات السيرفر'))
        : ''),
    'menu',
    true
  );
};
actions.level = (id) => {
  const [ch, mode] = id.split('-');
  if (mode === 'default') box().levels.delete(ch);
  else box().levels.set(ch, mode);
  closeFloat();
  render();
};
actions.unmute = (id) => {
  box().muted.delete(id);
  closeFloat();
  render();
};
function muteUntil(minutes) {
  return minutes < 0 ? Infinity : Date.now() + minutes * 60000;
}
actions.mute = (id) => {
  const i = id.indexOf('-');
  box().muted.set(id.slice(0, i), muteUntil(Number(id.slice(i + 1))));
  closeFloat();
  render();
};
actions.notifications = () => {
  const state = box(),
    until = state.muted.get(s.id) || 0;
  const overrides = s.channels.filter(
    (c) => !isDM(c) && visible(c) && (state.levels.has(c.id) || state.muted.get(c.id) > Date.now())
  );
  const options = Object.entries(levels());
  popup(
    notificationTitle(),
    checkRow('mute', tr('Mute ', 'كتم ') + s.name, until > Date.now()) +
      `<select name="duration" aria-label="${tr('Duration', 'المدة')}">${until > Date.now() ? '<option value="keep">' + (Number.isFinite(until) ? tr('Until ', 'حتى ') + new Date(until).toLocaleString() : muteTimes().at(-1)[1]) + '</option>' : ''}${muteTimes()
        .map(([n, t]) => `<option value="${n}">${t}</option>`)
        .join('')}</select>
    <h4>${tr('Server Notification Settings', 'إعدادات إشعارات السيرفر')}</h4>` +
      options
        .map(
          ([mode, title]) =>
            `<label class="choice"><span>${title}</span><input type="radio" name="level" value="${mode}" ${state.level === mode ? 'checked' : ''}></label>`
        )
        .join('') +
      checkRow(
        'everyone',
        tr('Suppress @everyone and @here', 'تجاهل ‎@everyone و‎@here'),
        state.suppressEveryone
      ) +
      checkRow(
        'roles',
        tr('Suppress All Role @mentions', 'تجاهل منشنات الرتب'),
        state.suppressRoles
      ) +
      `<h4>${tr('Notification Overrides', 'تخصيص الإشعارات')}</h4><div id="overrides"></div>
    <select id="chooseOverride" aria-label="${tr('Add channel', 'إضافة قناة')}"><option value="">${tr('Add channel or category', 'إضافة قناة أو تصنيف')}</option>${s.channels
      .filter((c) => visible(c) && !isDM(c))
      .map((c) => `<option value="${c.id}">${html(c.name)}</option>`)
      .join('')}</select>`,
    tr('Done', 'تم'),
    (fd) => {
      state.level = fd.get('level');
      state.suppressEveryone = fd.has('everyone');
      state.suppressRoles = fd.has('roles');
      if (!fd.has('mute')) state.muted.delete(s.id);
      else if (fd.get('duration') !== 'keep')
        state.muted.set(s.id, muteUntil(Number(fd.get('duration'))));
      for (const c of overrides) {
        const mode = fd.get('level' + c.id);
        if (mode) state.levels.set(c.id, mode);
        else state.levels.delete(c.id);
        if (!fd.has('mute' + c.id)) state.muted.delete(c.id);
        else if (!(state.muted.get(c.id) > Date.now())) state.muted.set(c.id, Infinity);
      }
      render();
    }
  );
  const form = $('editor');
  const setDuration = () => {
    form.elements.duration.hidden = !form.elements.mute.checked;
  };
  form.elements.mute.onchange = setDuration;
  setDuration();
  const add = (c) => {
    $('overrides').insertAdjacentHTML(
      'beforeend',
      `<div class="override"><span>${html(c.name)}</span><select name="level${c.id}" aria-label="${html(c.name)}"><option value="">${tr('Default', 'افتراضي')}</option>${options.map(([mode, t]) => `<option value="${mode}" ${state.levels.get(c.id) === mode ? 'selected' : ''}>${t}</option>`).join('')}</select>${checkRow('mute' + c.id, tr('Mute', 'كتم'), state.muted.get(c.id) > Date.now())}</div>`
    );
  };
  overrides.forEach(add);
  $('chooseOverride').onchange = (e) => {
    const c = channel(e.target.value);
    if (c && !overrides.includes(c)) {
      overrides.push(c);
      add(c);
    }
    e.target.value = '';
  };
};

const saveLabel = (id) =>
  box().saved.has(id) ? tr('Remove Bookmark', 'إزالة من المحفوظات') : tr('Bookmark', 'حفظ الرسالة');
actions.bookmark = (id) => {
  if (box().saved.has(id)) box().saved.delete(id);
  else box().saved.add(id);
  dialog.close();
  render();
};
function renderInbox() {
  const tabs = {
    unread: tr('Unreads', 'غير المقروءة'),
    mention: tr('Mentions', 'المنشنات'),
    saved: tr('Bookmarks', 'المحفوظات')
  };
  const entries = activity.messages
    .filter((x) => x[inboxTab] && (inboxTab !== 'unread' || !x.muted))
    .reverse();
  const scroll = $('inboxList')?.scrollTop || 0;
  activeCard = null;
  floatPanel(
    document.querySelector('nav [data-act=inbox]').getBoundingClientRect(),
    `<div class="row">${icon('inbox', 23)}<b>${tr('Inbox', 'الوارد')}</b><span class="grow"></span>${control('readAll', 'check', tr('Mark All as Read', 'تحديد الكل كمقروء'))}</div>
    <div class="tabs">${Object.entries(tabs)
      .map(([id, title]) =>
        button('inboxTab', title, id, 'tab ' + (id === inboxTab ? 'active' : ''))
      )
      .join('')}</div>
    <div id="inboxList">` +
      (entries
        .map(
          ({ m, c, unread }) =>
            `<div class="inboxEntry"><div class="row"><b>${html(roomName(c))}</b><small>${dateText(m.timestamp)}</small><span class="grow"></span>${unread ? control('markFromInbox', 'check', readTitle(), c.id) : ''}${control('bookmark', 'bookmark', saveLabel(m.id), m.id, box().saved.has(m.id) ? 'marked' : '')}</div>` +
            button(
              'locate',
              avatar(m.author, 32) +
                `<span><strong>${html(m.author.username)}</strong><span dir="auto">${html(previewOf(demoContent(m)))}</span></span>`,
              m.id,
              'inboxPreview'
            ) +
            '</div>'
        )
        .join('') ||
        `<div class="emptyInbox">${icon(inboxTab === 'saved' ? 'bookmark' : inboxTab === 'mention' ? 'at' : 'check', 36)}<h3>${inboxTab === 'saved' ? tr('No bookmarks yet', 'لا رسائل محفوظة') : inboxTab === 'mention' ? tr('No mentions yet', 'لا منشنات حتى الآن') : tr("You're all caught up!", 'قرأت جميع الرسائل')}</h3></div>`) +
      '</div>',
    'inbox',
    true
  );
  $('inboxList').scrollTop = scroll;
}
actions.inbox = () => {
  inboxTab = 'unread';
  renderInbox();
};
actions.bookmarks = () => actions.inboxTab('saved');
actions.inboxTab = (id) => {
  inboxTab = id;
  renderInbox();
  $('inboxList').scrollTop = 0;
};
actions.readAll = () => {
  texts().forEach(markRead);
  render();
};
actions.markFromInbox = (id) => {
  markRead(channel(id));
  render();
};
actions.support = async () => {
  await act('support');
  navigate(s.channels.find((c) => c.supportDesk)?.id);
};
function initDesktop() {
  const checkRead = () => {
    if (
      s &&
      !document.hidden &&
      !$('search').value &&
      activity?.counts.has(cid) &&
      stream.scrollHeight - stream.scrollTop - stream.clientHeight < 20
    )
      render();
  };
  stream.addEventListener('scroll', checkRead);
  document.addEventListener('visibilitychange', checkRead);
}
