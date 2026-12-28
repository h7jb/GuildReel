// Process markup before escaping individual text nodes. Generated HTML never re-enters the parser.
function linkUrl(raw) {
  if (!/^https?:\/\//i.test(raw)) return '';
  try {
    const u = new URL(raw);
    return ['http:', 'https:'].includes(u.protocol) && !u.username && !u.password ? u.href : '';
  } catch {
    return '';
  }
}
function richLink(raw, label, cls = 'textLink') {
  const url = linkUrl(raw);
  return url ? button('external', label, url, cls) : label;
}
actions.external = (id) => {
  const url = linkUrl(id);
  if (url)
    popup(
      tr('Open external link?', 'فتح رابط خارجي؟'),
      '<code dir="ltr">' +
        html(url) +
        '</code><div class="end"><a class="action" target="_blank" rel="noreferrer noopener" href="' +
        html(url) +
        '">' +
        tr('Open', 'فتح') +
        '</a></div>'
    );
};
actions.reveal = (_, b) => {
  b.classList.toggle('revealed');
  b.setAttribute('aria-expanded', String(b.classList.contains('revealed')));
};
function timeTag(token) {
  const [, seconds, style] = token.slice(1, -1).split(':');
  const date = new Date(Number(seconds) * 1000),
    locale = ar ? 'ar' : 'en';
  if (!Number.isFinite(+date)) return html(token);
  let text;
  if (style === 'R') {
    const seconds = (+date - Date.now()) / 1000;
    const [unit, n] = [
      ['year', 31536000],
      ['month', 2592000],
      ['day', 86400],
      ['hour', 3600],
      ['minute', 60],
      ['second', 1]
    ].find(([, n]) => Math.abs(seconds) >= n) || ['second', 1];
    text = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
      Math.round(seconds / n),
      unit
    );
  } else {
    const options = {
      t: { timeStyle: 'short' },
      T: { timeStyle: 'medium' },
      d: { dateStyle: 'short' },
      D: { dateStyle: 'long' },
      F: { dateStyle: 'full', timeStyle: 'short' }
    };
    text = date.toLocaleString(locale, options[style] || { dateStyle: 'long', timeStyle: 'short' });
  }
  return `<time title="${html(date.toLocaleString(locale))}">${html(text)}</time>`;
}
function formatted(value, depth = 0) {
  const text = String(value ?? '');
  if (depth > 3) return html(text);
  const pattern =
    /\x60\x60\x60[\s\S]*?\x60\x60\x60|\x60[^\x60\n]+\x60|^> [^\n]+|^#{1,3} [^\n]+|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>]+|<t:-?\d+(?::[tTdDfFR])?>|<(?:@!?|#|@&)\d+>|@(?:everyone|here)\b|<a?:[\w]+:\d+>|\*\*[^*\n]+\*\*|__[^_\n]+__|\x7e\x7e[^\x7e\n]+\x7e\x7e|\|\|[^|\n]+\|\||\*[^*\n]+\*|\b_[^_\n]+_\b/gm;
  let out = '',
    offset = 0;
  for (const match of text.matchAll(pattern)) {
    const token = match[0],
      prefix = token.slice(0, 2);
    out += html(text.slice(offset, match.index));
    offset = match.index + token.length;
    if (token.startsWith('```'))
      out +=
        '<pre dir="ltr">' +
        html(
          token
            .slice(3, -3)
            .replace(/^[\w+-]*\n/, '')
            .trimEnd()
        ) +
        '</pre>';
    else if (token.startsWith('`')) out += '<code>' + html(token.slice(1, -1)) + '</code>';
    else if (prefix === '> ')
      out += '<span class="quote">' + formatted(token.slice(2), depth + 1) + '</span>';
    else if (token[0] === '#')
      out +=
        '<b class="heading">' + formatted(token.slice(token.indexOf(' ') + 1), depth + 1) + '</b>';
    else if (token[0] === '[') {
      const i = token.indexOf('](');
      out += richLink(token.slice(i + 2, -1), html(token.slice(1, i)));
    } else if (token.startsWith('http')) out += richLink(token, html(token));
    else if (prefix === '<t') out += timeTag(token);
    else if (prefix === '<#') {
      const c = channel(token.slice(2, -1));
      out +=
        c && visible(c) && !isDM(c)
          ? button('channel', '#' + html(c.name), c.id, 'jump')
          : '#unknown';
    } else if (prefix === '<@') {
      const id = token.replace(/\D/g, '');
      const role = token[2] === '&' ? s.roles.find((r) => r.id === id) : null;
      out += member(id)
        ? button('person', '@' + html(titleOf(member(id))), id, 'mention')
        : '<span class="mention">@' + html(role?.name || 'unknown') + '</span>';
    } else if (token[0] === '@') out += '<span class="mention">' + token + '</span>';
    else if (token[0] === '<') out += ':' + html(token.split(':')[1]) + ':';
    else if (prefix === '||') out += button('reveal', html(token.slice(2, -2)), '', 'spoiler');
    else {
      const tag = { '**': 'b', __: 'u', '~~': 's' }[prefix] || 'em',
        n = tag === 'em' ? 1 : 2;
      out += '<' + tag + '>' + formatted(token.slice(n, -n), depth + 1) + '</' + tag + '>';
    }
  }
  return out + html(text.slice(offset));
}
function mediaUrl(raw, m) {
  if (typeof raw !== 'string') return '';
  const url = raw.startsWith('attachment://')
    ? m?.attachments?.find((f) => f.filename === raw.slice(13))?.url
    : raw;
  if (!url) return '';
  if (/^data:image\/(?:jpeg|png|gif|webp);base64,[a-z0-9+/=]+$/i.test(url)) return url;
  if (
    key &&
    url.startsWith(location.origin) &&
    /^\/files\/[a-f0-9]{48}$/.test(url.slice(location.origin.length))
  )
    return url;
  return '';
}
function media(raw, m, cls = 'embedImage', alt = '') {
  const src = mediaUrl(raw, m);
  if (src) return `<img class="${cls}" loading="lazy" alt="${html(alt)}" src="${src}">`;
  if (!linkUrl(raw) || cls === 'embedIcon') return '';
  return richLink(
    raw,
    icon('globe', 15) + html(alt || tr('Open image', 'فتح الصورة')),
    'textLink remoteMedia'
  );
}
function embedView(e, m) {
  const fields = [];
  for (const f of (Array.isArray(e.fields) ? e.fields : []).slice(0, 25)) {
    const prev = fields.at(-1);
    if (f.inline && prev?.[0].inline && prev.length < 3) prev.push(f);
    else fields.push([f]);
  }
  const when = Date.parse(e.timestamp);
  const foot = [
    e.footer?.text,
    Number.isFinite(when)
      ? new Date(when).toLocaleString(ar ? 'ar' : 'en', { dateStyle: 'medium', timeStyle: 'short' })
      : ''
  ]
    .filter(Boolean)
    .join(' • ');
  const accent = e.color == null ? 'var(--tile)' : color(e.color);
  return `<section class="embed" style="--accent:${accent}">${media(e.thumbnail?.url, m, 'embedThumb', e.thumbnail?.description)}${e.author?.name ? '<div class="embedBy">' + media(e.author.icon_url, m, 'embedIcon') + richLink(e.author.url, html(e.author.name)) + '</div>' : ''}${e.title ? '<strong dir="auto">' + (linkUrl(e.url) ? richLink(e.url, html(e.title)) : formatted(e.title)) + '</strong>' : ''}${e.description ? '<div class="embedCopy" dir="auto">' + formatted(e.description) + '</div>' : ''}${fields.map((row) => '<div class="fields">' + row.map((f) => '<div><b dir="auto">' + formatted(f.name) + '</b><div dir="auto">' + formatted(f.value) + '</div></div>').join('') + '</div>').join('')}${media(e.image?.url, m, 'embedImage', e.image?.description)}${foot ? '<div class="embedFoot">' + media(e.footer?.icon_url, m, 'embedIcon') + html(foot) + '</div>' : ''}</section>`;
}
function richComponent(row, mid) {
  const m = s.messages.find((m) => m.id === mid);
  if (row.type === 17)
    return `<div class="componentCard" style="--accent:${row.accent_color == null ? 'var(--line)' : color(row.accent_color)}">${components(row.components, mid)}</div>`;
  if (row.type === 14)
    return `<div class="separator ${row.divider === false ? 'blank' : ''} ${row.spacing === 2 ? 'wide' : ''}"></div>`;
  if (row.type === 9)
    return `<div class="sectionRow"><div>${components(row.components, mid)}</div>${row.accessory ? components([row.accessory], mid) : ''}</div>`;
  if (row.type === 11) return media(row.media?.url, m, 'embedThumb', row.description);
  if (row.type === 12)
    return (
      '<div class="gallery">' +
      (row.items || []).map((i) => media(i.media?.url, m, 'embedImage', i.description)).join('') +
      '</div>'
    );
  if (row.type === 10) return '<div class="copy" dir="auto">' + formatted(row.content) + '</div>';
  return '';
}

function composeEmbed(form) {
  const fd = new FormData(form);
  const e = { color: parseInt(fd.get('accent').slice(1), 16), fields: [] };
  for (const key of ['title', 'description', 'url'])
    if (fd.get(key)?.trim()) e[key] = fd.get(key).trim();
  if (fd.get('author')) e.author = { name: fd.get('author') };
  if (fd.get('footer')) e.footer = { text: fd.get('footer') };
  if (fd.has('timestamp')) e.timestamp = new Date().toISOString();
  for (const el of form.querySelectorAll('input[type=file]')) {
    if (el.dataset.src) e[el.id] = { url: el.dataset.src };
  }
  for (const row of form.querySelectorAll('.fieldEdit')) {
    const [name, value, inline] = row.querySelectorAll('input,textarea');
    e.fields.push({ name: name.value, value: value.value, inline: inline.checked });
  }
  return e;
}
function updateEmbed() {
  const form = $('editor');
  $('embedPreview').innerHTML = embedView(composeEmbed(form));
  form.querySelector('[data-act=appendField]').disabled =
    form.querySelectorAll('.fieldEdit').length >= 25;
  form.querySelector('.end .action').disabled = !!form.querySelector('[data-loading]');
}
actions.appendField = () => {
  $('fieldEditors').insertAdjacentHTML(
    'beforeend',
    `<div class="fieldEdit"><div class="row"><input required maxlength="256" dir="auto" placeholder="${tr('Field name', 'اسم الحقل')}">${control('removeField', 'x', tr('Remove', 'حذف'))}</div><textarea rows="2" required maxlength="1024" dir="auto" placeholder="${tr('Value', 'القيمة')}"></textarea>${checkRow('inline', tr('Inline', 'بجانب الحقول الأخرى'), true)}</div>`
  );
  updateEmbed();
  $('fieldEditors').lastElementChild.querySelector('input').focus();
};
actions.removeField = (_, b) => {
  b.closest('.fieldEdit').remove();
  updateEmbed();
};
actions.embed = () => {
  $('suggestions').hidden = true;
  popup(
    tr('Create Embed', 'إنشاء إمبد'),
    `<div class="builder"><div class="builderForm">
    ${field('title', tr('Title', 'العنوان'), '', 'maxlength="256"')}
    <label for="description">${tr('Description', 'الوصف')}</label><textarea name="description" id="description" maxlength="4096" rows="5" dir="auto" placeholder="**Markdown**"></textarea>
    <div class="accentPicker"><label for="accent">${tr('Accent color', 'اللون الجانبي')}</label><input name="accent" id="accent" type="color" value="#5865f2"></div>
    <div id="fieldEditors"></div>${button('appendField', icon('plus', 16) + tr('Add Field', 'إضافة حقل'))}
    <details><summary>${tr('Author, link and footer', 'الكاتب والرابط والتذييل')}</summary>
    ${field('author', tr('Author', 'الكاتب'), '', 'maxlength="256"')}
    ${field('url', tr('Title link', 'رابط العنوان'), '', 'type="url" maxlength="2048" pattern="https?://.+" dir="ltr"')}
    ${field('footer', tr('Footer', 'التذييل'), '', 'maxlength="2048"')}
    ${checkRow('timestamp', tr('Timestamp', 'وقت الإرسال'), false)}</details>
    <details><summary>${tr('Images', 'الصور')}</summary>
    ${['image', 'thumbnail'].map((id) => `<label for="${id}">${id === 'image' ? tr('Image', 'صورة') : tr('Thumbnail', 'صورة مصغرة')} · 300 KB</label><input id="${id}" type="file" accept="image/png,image/jpeg,image/webp,image/gif">`).join('')}</details></div>
    <div class="previewPane"><div class="row">${avatar(s.bot, 36)} <b>${html(s.bot.username)}</b> <span class="badge">APP</span></div><div id="embedPreview"></div></div></div>`,
    tr('Send as App', 'إرسال باسم التطبيق'),
    async () => {
      const embed = composeEmbed($('editor'));
      await act('embed', embed);
      stream.scrollTop = stream.scrollHeight;
    }
  );
  dialog.className = 'embedEditor';
  const form = $('editor');
  form.oninput = updateEmbed;
  form.onchange = (event) => {
    const el = event.target;
    if (el.type !== 'file') return;
    const file = el.files[0];
    delete el.dataset.src;
    delete el.dataset.loading;
    $('err').textContent = '';
    if (file) {
      if (file.size > 300 * 1024 || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
        $('err').textContent = tr(
          'Choose PNG, JPG, WebP or GIF up to 300 KB.',
          'اختر صورة PNG أو JPG أو WebP أو GIF حتى ٣٠٠ كيلوبايت.'
        );
        el.value = '';
      } else {
        el.dataset.loading = 'true';
        const reader = new FileReader();
        reader.onloadend = () => {
          if ($('editor') !== form || file !== el.files[0]) return;
          delete el.dataset.loading;
          el.dataset.src = reader.result || '';
          updateEmbed();
        };
        reader.readAsDataURL(file);
      }
    }
    updateEmbed();
  };
  updateEmbed();
};
