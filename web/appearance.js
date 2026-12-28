// Local palettes inspired by the desktop theme picker.
const palettes = {
  'Vice City': ['#59309a', '#db4288', '#fb9a41'],
  'Mint Apple': ['#73d9bc', '#acdba1', '#ffe2a9'],
  'Citrus Sherbert': ['#f9df78', '#ffb474', '#ff897f'],
  'Retro Raincloud': ['#acadde', '#91acd2', '#70a8cd'],
  Hanami: ['#91c9a1', '#f7c1d3', '#f897b4'],
  Sunrise: ['#ee8bab', '#f9b388', '#fae1bb'],
  'Cotton Candy': ['#ed9acd', '#bfaded', '#81c7fa'],
  'LoFi Vibes': ['#82a8dd', '#7fdcca', '#eff197'],
  'Desert Khaki': ['#e5c7a4', '#f3e3c2', '#b9ac91'],
  Sunset: ['#19265a', '#9d4f88', '#f08448'],
  'Chroma Glow': ['#5620b1', '#bc2bbb', '#039a9c'],
  Forest: ['#071717', '#155643', '#bea44e'],
  'Crimson Moon': ['#120b1b', '#631427', '#b81e3a'],
  'Midnight Blurple': ['#090f2e', '#25256c', '#5554ca'],
  Mars: ['#32182d', '#853442', '#d05c39'],
  Dusk: ['#351c4d', '#594676', '#7183a1'],
  'Under the Sea': ['#052f41', '#047074', '#50ba98'],
  'Retro Storm': ['#3d185f', '#363483', '#119da4'],
  'Neon Nights': ['#009095', '#323965', '#dc218e'],
  'Strawberry Lemonade': ['#631b47', '#bd355b', '#fb9042'],
  Aurora: ['#061334', '#134a65', '#28b37e'],
  Sepia: ['#37211c', '#74523c', '#b08d60'],
  'Blurple Twilight': ['#16134b', '#4442a3', '#6386e3']
};
function gradientCss(colors) {
  return 'linear-gradient(148deg,' + colors.join(',') + ')';
}
function applyTheme(root) {
  const { theme, gradient } = preferences;
  if (
    !Array.isArray(gradient) ||
    gradient.length !== 3 ||
    !gradient.every((c) => /^#[0-9a-f]{6}$/i.test(c))
  )
    preferences.gradient = ['#6152d9', '#c44794', '#d97e42'];
  const colors =
    theme === 'custom'
      ? preferences.gradient
      : Object.hasOwn(palettes, theme)
        ? palettes[theme]
        : null;
  const bright = Object.keys(palettes).slice(1, 9).includes(theme);
  root.dataset.theme =
    theme === 'auto'
      ? scheme.matches
        ? 'light'
        : 'dark'
      : colors
        ? bright
          ? 'light'
          : 'dark'
        : theme;
  root.classList.toggle('gradient', !!colors);
  if (colors) {
    root.style.setProperty('--wall', gradientCss(colors));
    root.style.setProperty('--tint', colors[1]);
    root.style.setProperty('--base', colors[0]);
  }
}
actions.appearance = () => {
  const swatch = (value, label, style = '') =>
    `<label class="swatch ${style ? '' : value}" title="${label}"><input type="radio" name="theme" aria-label="${label}" value="${value}" ${preferences.theme === value ? 'checked' : ''}><span style="${style}">${icon('check', 17)}</span>${style ? '' : label}</label>`;
  const basic = [
    ['light', 'Light', 'فاتح'],
    ['ash', 'Ash', 'رمادي'],
    ['dark', 'Dark', 'داكن'],
    ['onyx', 'Onyx', 'أسود'],
    ['auto', 'Sync', 'تلقائي']
  ];
  const hue = Object.entries(palettes);
  hue.splice(1, 0, ['custom', preferences.gradient]);
  popup(
    prefTitle(),
    `<div class="settingsLayout"><aside>
    <div class="row">${avatar(member(uid).user, 32)}<b>${html(titleOf(member(uid)))}</b></div><hr>
    ${menuItem('editProfile', 'pen', editTitle(), uid)}
    ${menuItem('notifications', 'bell', notificationTitle())}
    ${menuItem('themeSection', 'sliders', prefTitle(), 'themeSection', 'selected')}
    ${menuItem('themeSection', 'star', tr('Theme', 'الثيم'), 'themeSection')}
    ${menuItem('themeSection', 'chat', tr('Messages', 'الرسائل'), 'messagesSection')}
    <hr>${menuItem('settings', 'gear', settingsTitle())}</aside>
    <div class="settingsBody"><h3 id="themeSection">${tr('Theme', 'الثيم')}</h3>
    <div class="themes">${basic.map(([id, en, arabic]) => swatch(id, tr(en, arabic))).join('')}</div><hr>
    <h4>${tr('Color Themes', 'الثيمات المتدرجة')} <span id="chosenTheme"></span></h4>
    <div class="themes gradients">${hue.map(([name, colors]) => swatch(name, name === 'custom' ? tr('Custom Theme', 'ثيم مخصص') : name, 'background:' + gradientCss(colors))).join('')}</div>
    <div id="customColors" ${preferences.theme !== 'custom' ? 'hidden' : ''}>${preferences.gradient.map((v, i) => `<input aria-label="${tr('Color', 'لون')} ${i + 1}" type="color" name="custom" value="${v}">`).join('')}</div>
    <div class="sampleChat"><div class="row">${avatar(s.bot, 36)}<div><b>${html(s.bot.username)}</b> <span class="badge">APP</span><div class="copy">${tr('Welcome to ', 'أهلًا بك في ')}<b>${html(s.name)}</b> 👋</div></div></div><div class="mockInput">${icon('plus')} ${tr('Message #general', 'رسالة إلى ‎#general')}<span class="grow"></span>${icon('smile')}</div></div>
    <h3 id="messagesSection">${tr('Messages', 'الرسائل')}</h3>
    <label for="density">${tr('UI Density', 'كثافة الواجهة')}</label><select name="density" id="density">
    ${[
      ['compact', 'Compact', 'مدمجة'],
      ['default', 'Default', 'افتراضية'],
      ['spacious', 'Spacious', 'واسعة']
    ]
      .map(
        ([id, en, a]) =>
          `<option value="${id}" ${preferences.density === id ? 'selected' : ''}>${tr(en, a)}</option>`
      )
      .join('')}</select>
    <label for="font">${tr('Chat font size', 'حجم خط الدردشة')} · <output id="fontSize">${preferences.font}</output> px</label>
    <input id="font" name="font" type="range" min="13" max="22" value="${preferences.font}">
    ${checkRow('compact', tr('Compact messages', 'رسائل مدمجة'), preferences.compact)}</div></div>`
  );
  dialog.className = 'appearance';
  $('editor').oninput = (e) => {
    const f = new FormData(e.currentTarget);
    Object.assign(preferences, {
      theme: f.get('theme'),
      density: f.get('density'),
      font: Number(f.get('font')),
      compact: f.has('compact'),
      gradient: f.getAll('custom')
    });
    $('fontSize').textContent = preferences.font;
    $('customColors').hidden = preferences.theme !== 'custom';
    document.querySelector('[value=custom]+span').style.background = gradientCss(
      preferences.gradient
    );
    applyAppearance();
    showName();
  };
  const showName = () =>
    ($('chosenTheme').textContent =
      $('editor').querySelector('[name=theme]:checked')?.ariaLabel || '');
  showName();
  dialog.querySelector('.settingsBody').scrollTop = 0;
  dialog.querySelector('[data-act=close]').focus({ preventScroll: true });
};
actions.themeSection = (id) => $(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
