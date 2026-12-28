const $ = (id) => document.getElementById(id);
const icons = {
  support: 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M14 6v2m0 3v2m0 3v2',
  moderation: 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6z M8 12l3 3 5-6',
  welcome:
    'M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M19 7v7m-3.5-3.5h7',
  arrow: 'M12 20V4m-7 7 7-7 7 7',
  reset: 'M3 4v6h6 M3 10a9 9 0 1 1 2 8',
  activity: 'M2 12h5l3-9 4 18 3-9h5',
  play: 'M6 4v16l14-8z',
  upload: 'M12 16V3M7 8l5-5 5 5M3 15v6h18v-6',
  download: 'M12 3v13m-5-5 5 5 5-5M3 15v6h18v-6',
  copy: 'M8 8h12v13H8z M15 5V3H3v12h2',
  ok: 'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9 M8 12l3 3 5-6',
  stop: 'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9 M8 12h8'
};
function icon(name, size = 17, cls = '') {
  return (
    '<svg aria-hidden="true" class="' +
    cls +
    '" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[name] +
    '"/></svg>'
  );
}
function face(index, size = 39) {
  const color = ['#ffad8d', '#77dfc9', '#ffda84', '#9ad3ff'][index];
  const shapes = [
    '<path d="M4 28V17L6 6l9 6h10l9-6 2 12v10" fill="#2b3c49"/><ellipse cx="20" cy="24" rx="14" ry="11" fill="#ffdfbc"/>',
    '<path d="M4 25q1-11 6-13Q6 3 12 3q5 0 5 8h6q0-8 6-8 5 0 2 10 6 5 5 14" fill="#23545b"/><ellipse cx="20" cy="24" rx="14" ry="11" fill="#acf3dc"/>',
    '<rect x="5" y="12" width="30" height="23" rx="10" fill="#fff0b7"/><path d="M4 16Q5 2 19 4q14-1 16 12H2" fill="#884c33"/><path d="M6 16h32" stroke="#4d3433" stroke-width="3"/>',
    '<rect x="4" y="10" width="32" height="23" rx="9" fill="#233644"/><path d="M20 10V5" stroke="#233644" stroke-width="2"/><circle cx="20" cy="5" r="2.5" fill="#fff"/>'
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
    (index === 3 ? '#ceeaff' : '#23313c') +
    '" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>'
  );
}
let imported = null;
let ar = false,
  scene = 'support',
  who = 0,
  session,
  steps = [],
  select = 0,
  results = [],
  running = false,
  timer,
  payload;
const words = {
  local: ['Local only', 'محلي فقط'],
  guide: ['Quick guide', 'دليل سريع'],
  scenarios: ['Scenarios', 'السيناريوهات'],
  actor: ['Act as', 'جرّب بحساب'],
  note: ['Replays are tests.', 'كل تسجيل هو اختبار'],
  tip: [
    'Export a reel and run it against your own handler in Node.js.',
    'صدّر التسجيل واختبر دالتك محليا باستخدام Node.js.'
  ],
  reset: ['Reset', 'إعادة ضبط'],
  trace: ['Event log', 'سجل الأحداث'],
  import: ['Import', 'استيراد'],
  payload: ['Interaction', 'التفاعل'],
  copy: ['Copy', 'نسخ'],
  replay: ['Replay', 'إعادة تشغيل'],
  save: ['Export', 'تصدير'],
  support: ['Tickets', 'التذاكر'],
  moderation: ['Moderation', 'الإشراف'],
  welcome: ['Onboarding', 'الترحيب'],
  supportTitle: ['Support desk', 'مكتب الدعم'],
  moderationTitle: ['Permission check', 'فحص الصلاحيات'],
  welcomeTitle: ['Welcome lounge', 'استقبال الأعضاء'],
  supportHint: [
    'Open a ticket as Mina. Switch to Leo and try to close it, then try again as a moderator.',
    'افتح تذكرة باسم مينا. جرّب إغلاقها باسم ليو، ثم حاول بحساب المشرف.'
  ],
  moderationHint: [
    'Mina cannot clear messages. Switch to Sam and run /purge 10 to test the moderator path.',
    'مينا لا تملك صلاحية حذف الرسائل. اختر سام وجرّب أمر الحذف كمشرف.'
  ],
  welcomeHint: [
    'Verify a new member. Try the same button twice, then leave and rejoin.',
    'فعّل عضوية المستخدم. جرّب الزر مرتين، ثم غادر وارجع مجددا.'
  ],
  start: ['Simulation started', 'بداية المحاكاة'],
  open: ['Open ticket', 'فتح تذكرة'],
  submit: ['Submit ticket', 'إرسال التذكرة'],
  close: ['Close ticket', 'إغلاق التذكرة'],
  confirm: ['Confirm', 'تأكيد'],
  cancel: ['Cancel', 'إلغاء'],
  verify: ['Verify', 'تفعيل'],
  join: ['Join server', 'دخول السيرفر'],
  leave: ['Leave server', 'مغادرة السيرفر'],
  subject: ['Ticket subject', 'عنوان التذكرة'],
  private: ['Ephemeral reply', 'رد خاص'],
  full: ['Export your reel and reset to continue.', 'صدّر التسجيل ثم أعد الضبط للمتابعة.'],
  copied: ['Copied interaction', 'تم النسخ'],
  bad: ['Try a command shown above.', 'جرّب أحد الأوامر المقترحة.'],
  wipe: [
    'Replace the current reel? Export first to keep it.',
    'استبدال التسجيل الحالي؟ صدّره أولا للاحتفاظ به.'
  ],
  bot: ['Bot response', 'رد البوت'],
  ticketTitle: ['Create a support ticket', 'فتح تذكرة دعم'],
  match: ['matched', 'متطابقة'],
  diff: ['response changed', 'تغيّر الرد'],
  help: ['Run your first reel', 'جرّب تسجيلك الأول']
};
const t = (k) => words[k]?.[ar ? 1 : 0] ?? k;
const esc = (x) =>
  String(x)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const label = (a) =>
  ['ticket', 'purge'].includes(a.kind) ? '/' + a.kind + (a.value ? ' ' + a.value : '') : t(a.kind);
const quick = {
  support: ['/ticket'],
  moderation: ['/purge 10', '/purge 50'],
  welcome: ['/join', '/leave']
};
const first = {
  support: ['ticket', 0, ''],
  moderation: ['purge', 0, '10'],
  welcome: ['join', 0, '']
};
function toast(message) {
  clearTimeout(timer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  timer = setTimeout(() => ($('toast').hidden = true), 3200);
}
function sidebar() {
  $('scenarios').innerHTML = scenarios
    .map(
      (s) =>
        '<button class="' +
        (scene === s ? 'chosen' : '') +
        '" data-s="' +
        s +
        '" aria-pressed="' +
        (scene === s) +
        '">' +
        icon(s, 20) +
        t(s) +
        '</button>'
    )
    .join('');
  $('actors').innerHTML = actors
    .map(
      (u, i) =>
        '<button class="person" data-user="' +
        i +
        '" aria-pressed="' +
        (i === who) +
        '">' +
        face(i, 34) +
        '<span>' +
        u.name +
        '<small>' +
        (ar ? (i === 2 ? 'مشرف' : 'عضو') : u.role) +
        '</small></span></button>'
    )
    .join('');
  $('face').innerHTML = face(who, 30);
  $('input').placeholder = (ar ? 'جرّب ' : 'Try ') + quick[scene][0] + ' · ' + actors[who].name;
  $('quick').innerHTML = quick[scene]
    .map((k) => '<button dir="ltr" data-command="' + k + '">' + k + '</button>')
    .join('');
}
function draw(scroll = true) {
  document.documentElement.lang = ar ? 'ar' : 'en';
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
  document
    .querySelectorAll('[data-ico]')
    .forEach((el) => (el.innerHTML = icon(el.dataset.ico) + esc(el.textContent)));
  $('lang').textContent = ar ? 'English' : 'العربية';
  $('room').textContent = { support: 'support', moderation: 'mod-tools', welcome: 'welcome' }[
    scene
  ];
  sidebar();
  let html =
    '<div class="intro">' +
    icon(scene, 56) +
    '<h1>' +
    t(scene + 'Title') +
    '</h1><p>' +
    t(scene + 'Hint') +
    '</p></div><div class="divider">' +
    t('start') +
    '</div>';
  const line = (id, n, content) =>
    '<div class="line">' +
    face(id) +
    '<div><div class="by">' +
    (id === 3 ? 'ReelBot <em>BOT</em>' : actors[id].name) +
    '<small>#' +
    String(n + 1).padStart(2, '0') +
    '</small></div>' +
    content +
    '</div></div>';
  steps.forEach(({ action: a, expect: e }, n) => {
    html += line(a.actor, n, '<span class="cmd">' + esc(label(a)) + '</span>');
    const pending = e.type === 'modal' && n === steps.length - 1 && a.actor === who && !running;
    const buttons = e.buttons
      .map(
        (k) =>
          '<button class="' +
          (k === 'cancel' ? '' : 'primary') +
          '" data-do="' +
          k +
          '">' +
          (k === 'open' ? icon('support') : '') +
          t(k) +
          '</button>'
      )
      .join('');
    html += line(
      3,
      n,
      '<div class="bubble ' +
        (e.ephemeral ? 'deny' : '') +
        '">' +
        (e.ephemeral
          ? '<small>' + t('private') + '</small><br>'
          : a.kind === 'ticket'
            ? '<strong>' + t('ticketTitle') + '</strong>'
            : '') +
        '<span dir="auto">' +
        esc(e.content) +
        '</span>' +
        (buttons ? '<div>' + buttons + '</div>' : '') +
        (pending
          ? '<form id="subject"><input name="value" placeholder="' +
            t('subject') +
            '" required maxlength="120" aria-label="' +
            t('subject') +
            '"><button class="primary">' +
            t('submit') +
            '</button></form>'
          : '') +
        '</div>'
    );
  });
  $('feed').innerHTML = html;
  if (scroll) $('feed').scrollTop = $('feed').scrollHeight;
  if ($('subject'))
    $('subject').onsubmit = (ev) => {
      ev.preventDefault();
      const v = ev.target.elements.value.value.trim();
      if (v) send('submit', v);
    };
  $('count').textContent = steps.length;
  $('events').innerHTML = steps
    .map(({ action: a, expect: e }, n) => {
      const mismatch = results[n]?.pass === false;
      return (
        '<button data-step="' +
        n +
        '" aria-current="' +
        (select === n) +
        '"><code>' +
        String(n + 1).padStart(2, '0') +
        '</code><span><strong dir="auto">' +
        esc(label(a)) +
        '</strong><small>' +
        actors[a.actor].name +
        ' · ' +
        (mismatch ? t('diff') : e.ephemeral ? t('private') : e.type) +
        '</small></span>' +
        icon(
          mismatch || e.ephemeral ? 'stop' : 'ok',
          16,
          mismatch ? 'failed' : e.ephemeral ? 'denied' : ''
        ) +
        '</button>'
      );
    })
    .join('');
  if (scroll) $('events').scrollTop = $('events').scrollHeight;
  inspect();
  document
    .querySelectorAll('main button,main input,#lang')
    .forEach((el) => (el.disabled = running));
}
function inspect() {
  const { action, expect } = steps[select];
  payload = JSON.stringify(
    {
      user: actors[action.actor].name,
      role: actors[action.actor].role,
      event: action.kind,
      ...(action.value ? { value: action.value } : {}),
      response: expect,
      ...(results[select]?.pass === false ? { recorded: results[select].expected } : {})
    },
    null,
    2
  );
  $('payload').innerHTML = payload
    .split(/("(?:[^"\\]|\\.)*")/g)
    .map((s, i, arr) =>
      i % 2
        ? '<span class="' +
          (arr[i + 1]?.startsWith(':') ? 'key' : 'val') +
          '">' +
          esc(s) +
          '</span>'
        : esc(s)
    )
    .join('');
  $('payload').scrollTop = 0;
}
function status(msg = '', fail = false) {
  $('result').textContent = msg;
  $('result').classList.toggle('fail', fail);
}
async function send(kind, value = '') {
  if (running) return;
  try {
    const step = await session.send(kind, who, value);
    imported = null;
    steps.push(step);
    select = steps.length - 1;
    results = [];
    status();
    $('input').value = '';
    draw();
    $('subject')?.elements.value.focus();
  } catch (err) {
    toast(steps.length >= limit ? t('full') : err.message);
  }
}
const replaceOK = () => steps.length < 2 || confirm(t('wipe'));
function start(s) {
  if (running || !replaceOK()) return;
  imported = null;
  scene = s;
  who = 0;
  session = createSession(scene);
  steps = [];
  const [kind, , v] = first[s];
  send(kind, v);
}
async function play(data) {
  if (running) return;
  try {
    validateReel(data);
    running = true;
    draw(false);
    results = await replay(data);
    scene = data.scenario;
    session = createSession(scene);
    steps = [];
    $('input').value = '';
    for (const { action: a } of data.steps) {
      who = a.actor;
      steps.push(await session.send(a.kind, who, a.value));
      select = steps.length - 1;
      status('▶ ' + steps.length + ' / ' + results.length);
      draw();
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
    const matched = results.filter((r) => r.pass).length;
    status(matched + ' / ' + results.length + ' ' + t('match'), matched < results.length);
    const fail = results.findIndex((r) => !r.pass);
    if (fail !== -1) select = fail;
  } catch (err) {
    toast(err.message);
  } finally {
    running = false;
    draw();
  }
}
function command(text) {
  const v = text.trim().toLowerCase();
  if (scene === 'support' && v === '/ticket') return send('ticket');
  if (scene === 'moderation' && /^\/purge +\d+$/.test(v)) return send('purge', v.split(/ +/)[1]);
  if (scene === 'welcome' && ['/join', '/leave'].includes(v)) return send(v.slice(1));
  toast(t('bad'));
}
$('composer').onsubmit = (e) => {
  e.preventDefault();
  command($('input').value);
};
$('actors').onclick = (e) => {
  const btn = e.target.closest('[data-user]');
  if (btn && !running) {
    who = +btn.dataset.user;
    draw(false);
  }
};
$('scenarios').onclick = (e) => {
  const s = e.target.closest('button')?.dataset.s;
  if (s && scene !== s) start(s);
};
$('feed').onclick = (e) => {
  const k = e.target.closest('[data-do]')?.dataset.do;
  if (k) send(k);
};
$('quick').onclick = (e) => {
  if (e.target.dataset.command) command(e.target.dataset.command);
};
$('events').onclick = (e) => {
  const btn = e.target.closest('button');
  if (!btn || running) return;
  select = +btn.dataset.step;
  inspect();
  $('events')
    .querySelectorAll('button')
    .forEach((b) => b.setAttribute('aria-current', String(b === btn)));
};
$('reset').onclick = () => start(scene);
$('lang').onclick = () => {
  ar = !ar;
  draw(false);
};
$('play').onclick = () => play(imported ?? session.snapshot());
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(imported ?? session.snapshot(), null, 2) + '\n'], {
      type: 'application/json'
    })
  );
  a.download = 'guildreel-' + scene + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('import').onclick = () => $('picker').click();
$('picker').onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file || running) return;
  try {
    if (file.size > 262144) throw Error('Max 256 KiB');
    const data = validateReel(JSON.parse(await file.text()));
    if (replaceOK()) {
      imported = data;
      await play(data);
    }
  } catch (err) {
    toast(err.message);
  }
};
$('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(payload);
    toast(t('copied'));
  } catch {
    const range = document.createRange();
    range.selectNodeContents($('payload'));
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    toast('Ctrl / Cmd + C');
  }
};
$('guide').onclick = () => {
  $('info').innerHTML =
    '<h2>' +
    t('help') +
    '</h2>' +
    (ar
      ? '<p>اختر سيناريو واضغط أزرار البوت أو أدخل أحد الأوامر المقترحة. بدّل الحساب لمقارنة الصلاحيات. الردود التجريبية بالإنجليزية، وسجل المحاكاة يعرض الردود الخاصة أيضا.</p><p>اختر حدثا لعرض تفاصيله. زر إعادة التشغيل يقارن النتائج بالردود المسجلة. صدّر الملف قبل التحديث لحفظ الخطوات، حتى 100 خطوة. لا تكتب بيانات خاصة.</p><p>يشغّل المتصفح السيناريوهات المرفقة فقط. لا توجد اتصالات بديسكورد. لاختبار دالتك شغّل الأمر في مجلد المشروع بعد نقل التسجيل إليه.</p>'
      : '<p>Choose a scenario, click a bot button or enter a suggested command. Switch actors to compare permissions. This observer view includes private replies.</p><p>Click an event to inspect it. Replay checks responses against the recording. Export before reloading to save up to 100 steps. Keep private data out of recordings.</p><p>Studio runs the included simulations offline. To test your own handler, put the exported reel in the project folder and run this from Node.js.</p>') +
    '<code dir="ltr">node bin/guildreel.js guildreel-' +
    scene +
    '.json examples/handler.mjs</code><p><small>GuildReel v/*VERSION*/ · Independent project by h7jb · Not affiliated with Discord</small></p><a target="_blank" rel="noopener noreferrer" href="https://github.com/h7jb/GuildReel">GitHub ↗</a> &nbsp; <a target="_blank" rel="noopener noreferrer" href="https://discord.gg/m7MMCe62QM">Discord ↗</a>';
  $('dialog').showModal();
};
start('support');
