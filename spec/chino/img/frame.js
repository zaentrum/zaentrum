// The frame every chino drawing shares, so a change to the top bar, the tabs or
// the rail is made once. Load it at the end of a drawing's page, after icons.js.
// It draws the frame by hand, on the design system's tokens (screens.css has the
// look). The design system has these parts itself since 0.5.0: TopBar with
// UserMenu and Avatar, Rail and TabBar. This file doesn't use them yet.
//
//   <div class="computer" data-view="movies">…</div>
//       the web's frame: the rail of icons down the left with "movies" current, the
//       mark >c and the top bar: the search at its start, after the mark (a product with a
//       rail leads its bar with the search; the portal has it before the bell), then the
//       bell and the avatar at its end.
//       data-query="sin" shows typed text in the search field; data-count="0" hides
//       the bell's count; data-bar="none" for no frame (the player, zap). The page is
//       80 px narrower than the frame: what a drawing places by coordinates against
//       the frame moves with it.
//   <div class="phone" data-view="movies">…</div>
//       the top bar and the five tabs, home, movies, shows, watchlist and zap, the same in
//       the phone app and on the web (chapter 2, section 2.4.1; downloads are in the avatar's
//       menu). data-tabs="nozap" for the phone app while the server can't be reached, when
//       zap isn't offered (four tabs); data-tabs="none" for no tabs. data-tabs="web" is
//       the same as the default.
//       data-bar="back" data-title="settings" for a back arrow and a title;
//       data-bar="none" for no top bar (the player, zap).
//   <div class="phone side" …> the phone held sideways, 780 × 360: the same bar,
//       slimmer, and the five tabs as a rail down the left edge.
//   <div class="tv" data-frame="computer" data-view="movies">…</div>
//       the TV's frame (chapter 2, section 2.5): the computer's frame at a TV's size, the rail
//       of icons with settings at its foot, the mark >c over it, and the top bar with the search,
//       the bell and the avatar; their backgrounds run to the screen's edges and what is in them
//       keeps inside the safe area, whose outline is drawn. data-focus="movies" (a view, or
//       settings) gives that item of the rail the TV's focus. The page is the rest, beside the
//       rail and under the bar.
//   <div class="tv" data-view="movies">…</div>
//       the older TV drawing of the withdrawn 2.C7: one rail with the avatar, the
//       search, the views, the bell and settings, and no top bar, and the safe area's
//       outline. The other chapters' TV drawings still use it until they are drawn
//       again in the frame above.
//       data-rail="none" (with class "full") for a screen without the rail.
//   data-view="none" marks no view as current.
//   data-frame="portal" on a computer or a phone draws the portal's frame instead: the design
//       system's top bar with zaentrum, the search for apps (an icon on a phone), the bell and
//       the avatar, and no rail or tabs (the portal's own spec draws its spaces under it).
//
// data-co-parts="logo:1:top,views:2:top,bell:3:top" on a frame numbers the parts
// frame.js draws itself: logo, views, search, bell, avatar, tabs, back, rail,
// settings, current (the current view) (name:number:side).
//
// data-co-in=".nc-illu__title 3, .nc-btn 4 right" numbers parts inside an element by a selector
// (the parts a <ds-*> tag draws itself).
//
// data-co="2" on any element inside a frame numbers that part of the drawing; the
// text under the figure says what each number is. The number sits in the margin
// left of the screen, level with the element, with a line to it;
// data-co-side="right" puts it in the right margin. Two numbers on one side at
// the same height push each other down, so number things at different heights,
// or put one on the right.
(function () {
  // the design system's components first: <ds-*> tags become the package's markup (ds.js)
  if (window.DS) DS.expand(document.body);
  else if (document.querySelector('body *')) for (const e of document.querySelectorAll('*')) if (e.tagName.toLowerCase().startsWith('ds-')) { console.error('load ds.js before frame.js'); break; }
  const icon = (name, cls = '') => `<i data-i="${name}" class="${cls}"></i>`;
  const chevron = window.DS ? DS.svg.chevron : '<svg viewBox="0 0 14 18"><path d="M2 2 L11 9 L2 16" fill="none" stroke="#58A6FF" stroke-width="3"/></svg>';
  const logo = `<span class="logo">${chevron}chino</span>`;
  const views = ['home', 'movies', 'shows', 'watchlist', 'zap'];
  const bell = (count) => `<span class="icon-b bell">${icon('bell')}${count === '0' ? '' : `<span class="count">${count || 2}</span>`}</span>`;
  const make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
  const lift = () => {};

  // the computer: the web's own frame, as it is built: the views as icons alone in a rail down the
  // left, the mark >c over it at the bar's start, settings at the rail's foot, and the top bar with the
  // search, the bell and the avatar. The page takes the rest, beside the rail and under the bar.
  const RAIL = 80, BAR = 64, DRAWN_BAR = 56; // the web's rail and bar; drawings were laid out under a 56 px bar
  // the portal (data-frame="portal"): the design system's top bar alone, drawn by hand as the rest of the frame is:
  // the product's name zaentrum, the search for apps, the bell and the avatar; no rail and no tabs (spec/portal)
  const portalBar = (wide) => `<header class="tb portal"><span class="logo">${chevron}zaentrum</span>${wide
    ? `<div class="end"><div class="nc-input nc-input--md search-field">${window.DS ? `<span class="nc-input__affix nc-input__affix--prefix">${DS.svg.searchAffix}</span>` : ''}<input class="nc-input__control" placeholder="search apps…" value=""></div>`
    : `<span class="icon-b search">${icon('search')}</span>`}${bell('0')}<span class="av">au</span>${wide ? '</div>' : ''}</header>`;
  for (const f of document.querySelectorAll('.computer[data-frame="portal"], .phone[data-frame="portal"]')) {
    const wide = f.classList.contains('computer');
    const page = document.createElement('div');
    page.className = wide ? 'ppage' : 'scroll';
    while (f.firstChild) page.appendChild(f.firstChild);
    f.append(make(portalBar(wide)));
    f.append(page);
    f.classList.add('framed');
  }

  for (const f of document.querySelectorAll('.computer:not([data-frame="portal"])')) {
    const view = f.dataset.view || 'home';
    if (f.dataset.bar === 'none') { lift(f); continue; }
    // what the drawing placed by coordinates against the frame stays where it was drawn, moved with the page
    const fr0 = f.getBoundingClientRect();
    const placed = [...f.querySelectorAll('*')].filter((el) => el.offsetParent === f && getComputedStyle(el).position === 'absolute' && !el.classList.contains('nc-toaster'))
      .map((el) => { const r = el.getBoundingClientRect(); return [el, r.left - fr0.left, r.top - fr0.top]; });
    const q = f.dataset.query;
    const affix = window.DS ? `<span class="nc-input__affix nc-input__affix--prefix">${DS.svg.searchAffix}</span>` : icon('search', 's16');
    const field = `<div class="nc-input nc-input--md search-field${q ? ' filled' : ''}">${affix}<input class="nc-input__control" placeholder="${f.dataset.placeholder || 'search movies, shows and people…'}" value="${q || ''}"></div>`;
    const page = document.createElement('div');
    page.className = 'cpage';
    while (f.firstChild) page.appendChild(f.firstChild);
    const it = (v, i) => `<span class="it it-${v}${v === view ? ' on' : ''}" aria-label="${v}" title="${v}">${icon(i)}</span>`;
    f.classList.add('railed');
    f.append(make(`<header class="tb"><span class="mark logo" aria-label="chino, home">${chevron}<b>c</b></span>${field}<div class="end">${bell(f.dataset.count)}<span class="av">au</span></div></header>`));
    f.append(make(`<nav class="crail" aria-label="views">${it('home', 'house')}${it('movies', 'film')}${it('shows', 'tv')}${it('watchlist', 'bookmark')}${it('zap', 'zap')}<span class="gap"></span>${it('settings', 'settings')}</nav>`));
    f.append(page);
    // a dialog covers the whole screen, the bar and the rail too
    for (const m of page.querySelectorAll('.nc-modal')) f.appendChild(m);
    const fr1 = f.getBoundingClientRect();
    for (const [el, x0, y0] of placed) {
      if (el.classList.contains('nc-modal') || !el.isConnected) continue;
      const r = el.getBoundingClientRect();
      // moved with the page: right by the rail, and down by what the bar grew for what sits under it
      const dx = x0 + RAIL - (r.left - fr1.left), dy = y0 + (y0 >= DRAWN_BAR ? BAR - DRAWN_BAR : 0) - (r.top - fr1.top);
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) el.style.translate = `${Math.round(dx)}px ${Math.round(dy)}px`;
    }
    lift(f);
  }

  for (const f of document.querySelectorAll('.phone:not([data-frame="portal"])')) {
    const view = f.dataset.view || 'home';
    const side = f.classList.contains('side'); // held sideways: 780 × 360, the tabs become a rail on the left
    const scroll = document.createElement('div');
    scroll.className = 'scroll';
    while (f.firstChild) scroll.appendChild(f.firstChild);
    const col = side ? document.createElement('div') : f;
    if (side) { col.className = 'side-col'; f.appendChild(col); }
    col.appendChild(scroll);
    if (f.dataset.bar === 'back') {
      col.prepend(make(`<header class="tb back"><span class="icon-b">${icon('arrow-left')}</span><span class="title">${f.dataset.title || ''}</span></header>`));
    } else if (f.dataset.bar !== 'none') {
      col.prepend(make(`<header class="tb">${logo}<span class="icon-b search">${icon('search')}</span>${bell(f.dataset.count)}<span class="av">au</span></header>`));
    }
    // a dialog covers the whole screen, the bar and the tabs too, as the design system's dialog covers the window
    for (const m of f.querySelectorAll('.scroll .nc-modal')) f.appendChild(m);
    if (f.dataset.tabs !== 'none') {
      const tabs = [['home', 'house'], ['movies', 'film'], ['shows', 'tv'], ['watchlist', 'bookmark'], ['zap', 'zap']]
        .filter(([v]) => !(f.dataset.tabs === 'nozap' && v === 'zap'));
      // the tabs are icons alone, as the apps have them; the name is for a screen reader
      const items = tabs.map(([v, i]) => `<span class="${v === view ? 'on' : ''}" aria-label="${v}">${icon(i)}</span>`).join('');
      if (side) f.prepend(make(`<nav class="siderail tabs">${items}</nav>`));
      else f.appendChild(make(`<nav class="tabs"${tabs.length === 5 ? '' : ` style="grid-template-columns: repeat(${tabs.length}, 1fr)"`}>${items}</nav>`));
    }
    lift(f);
  }

  // the TV (data-frame="computer"): the computer's frame at a TV's size, inside the safe area (section 2.5)
  for (const f of document.querySelectorAll('.tv[data-frame="computer"]')) {
    const view = f.dataset.view || 'home', focus = f.dataset.focus;
    const page = document.createElement('div');
    page.className = 'tpage';
    while (f.firstChild) page.appendChild(f.firstChild);
    const it = (v, i) => `<span class="it it-${v}${v === view ? ' on' : ''}${v === focus ? ' focus' : ''}" aria-label="${v}">${icon(i)}</span>`;
    const affix = window.DS ? `<span class="nc-input__affix nc-input__affix--prefix">${DS.svg.searchAffix}</span>` : icon('search', 's16');
    const field = `<div class="nc-input nc-input--md search-field">${affix}<input class="nc-input__control" placeholder="search movies, shows and people…" value=""></div>`;
    f.classList.add('railed');
    // the mark's cell runs to the screen's edges, as the rail does; the mark itself sits inside the safe area
    f.append(make(`<header class="tb"><span class="mark"><span class="logo" aria-label="chino, home">${chevron}<b>c</b></span></span>${field}<div class="end">${bell(f.dataset.count)}<span class="av">au</span></div></header>`));
    f.append(make(`<nav class="crail" aria-label="views">${it('home', 'house')}${it('movies', 'film')}${it('shows', 'tv')}${it('watchlist', 'bookmark')}${it('zap', 'zap')}<span class="gap"></span>${it('settings', 'settings')}</nav>`));
    f.append(page);
    f.append(make('<div class="safe"></div>'));
    lift(f);
  }

  for (const f of document.querySelectorAll('.tv:not([data-frame="computer"])')) {
    const view = f.dataset.view || 'home';
    if (f.dataset.rail !== 'none') {
      const count = f.dataset.count === '0' ? '' : `<span class="count">${f.dataset.count || 2}</span>`;
      const it = (v, i) => `<span class="it it-${v}${v === view ? ' cur' : ''}">${icon(i)}${v === 'notifications' ? count : ''}</span>`;
      f.appendChild(make(`<nav class="rail"><span class="av">au</span>${it('search', 'search')}${it('home', 'house')}${it('movies', 'film')}${it('shows', 'tv')}
        ${it('watchlist', 'bookmark')}${it('zap', 'zap')}<span class="gap"></span>${it('notifications', 'bell')}${it('settings', 'settings')}</nav>`));
    }
    f.appendChild(make('<div class="safe"></div>'));
    lift(f);
  }

  for (const el of document.querySelectorAll('i[data-i]')) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'i ' + el.className);
    if (el.getAttribute('style')) svg.setAttribute('style', el.getAttribute('style'));
    svg.innerHTML = (window.ICONS || {})[el.dataset.i] || '';
    if (!window.ICONS?.[el.dataset.i]) console.error(`no icon "${el.dataset.i}" in icons.js`);
    el.replaceWith(svg);
  }

  
  const parts = { logo: '.tb .logo', views: '.crail, .tb .views', search: '.tb .search-field, .tb .search, .rail .it-search',
                  bell: '.tb .bell, .rail .it-notifications', avatar: '.tb .av, .rail .av', tabs: '.tabs',
                  back: '.tb.back .icon-b', rail: '.rail, .crail', settings: '.rail .it-settings, .crail .it-settings',
                  current: '.crail .it.on, .tb .views .on, .tabs .on, .rail .it.cur' };
  for (const f of document.querySelectorAll('[data-co-parts]')) {
    for (const entry of f.dataset.coParts.split(',')) {
      const [name, n, side] = entry.trim().split(':');
      const el = parts[name] && f.querySelector(parts[name]);
      if (!el) { console.error(`data-co-parts: no "${name}" in this frame`); continue; }
      el.dataset.co = n;
      if (side) el.dataset.coSide = side;
    }
  }

  // data-co-in=".nc-illu__title 3, .nc-btn 4 right" on any element numbers parts inside it by a selector,
  // such as the parts a <ds-*> tag draws itself (an empty state's title, a banner's button): each entry is
  // a selector, then the number, then optionally the side
  for (const host of document.querySelectorAll('[data-co-in]')) {
    for (const entry of host.dataset.coIn.split(',')) {
      const words = entry.trim().split(/\s+/);
      const side = ['left', 'right', 'top', 'bottom'].includes(words[words.length - 1]) ? words.pop() : '';
      const n = words.pop(), sel = words.join(' ');
      const el = sel && host.querySelector(sel);
      if (!el || !/^\d+$/.test(n || '')) { console.error(`data-co-in: no "${sel}" with a number inside`); continue; }
      el.dataset.co = n;
      if (side) el.dataset.coSide = side;
    }
  }

  // the numbers, once the fonts have set the text where it stays: in the margin
  // beside the screen, level with what they mark, with a line to it
  const place = () => {
    const used = new Map();
    for (const el of document.querySelectorAll('[data-co]')) {
      const frame = el.closest('.computer, .phone, .tv'), shot = el.closest('.shot');
      if (!frame || !shot) continue;
      shot.style.position = 'relative';
      const s = shot.getBoundingClientRect(), f = frame.getBoundingClientRect(), r = el.getBoundingClientRect();
      const side = ['right', 'top', 'bottom'].includes(el.dataset.coSide) ? el.dataset.coSide : 'left';
      const ys = used.get(frame) || { left: [], right: [], top: [], bottom: [] };
      used.set(frame, ys);
      if (side === 'top' || side === 'bottom') {
        // above or below the screen, over the middle of the part, with a line down or up to it
        let x = Math.round(r.left - s.left + Math.min(r.width, 60) / 2 - 11);
        while (ys[side].some((u) => Math.abs(u - x) < 26)) x += 26;
        ys[side].push(x);
        const y = Math.round(side === 'top' ? f.top - s.top - 26 : f.bottom - s.top + 4);
        const from = side === 'top' ? y + 22 : Math.round(Math.min(r.bottom, f.bottom - 16) - s.top + 2);
        const to = side === 'top' ? Math.round(Math.max(r.top, f.top + 16) - s.top - 2) : y;
        if (to - from > 2) shot.appendChild(make(`<i class="co-line ${side}" style="left:${x + 10}px;top:${from}px;height:${to - from}px"></i>`));
        shot.appendChild(make(`<b class="co" style="left:${x}px;top:${y}px">${el.dataset.co}</b>`));
        continue;
      }
      let y = Math.round(r.top - s.top + Math.min(r.height, 44) / 2 - 11);
      while (ys[side].some((u) => Math.abs(u - y) < 24)) y += 24;
      ys[side].push(y);
      const x = Math.round(side === 'left' ? f.left - s.left - 26 : f.right - s.left + 4);
      // a part cut off by the screen's edge is met where it is still in view
      const from = side === 'left' ? x + 22 : Math.round(Math.min(r.right, f.right - 16) - s.left + 2);
      const to = side === 'left' ? Math.round(Math.max(r.left, f.left + 16) - s.left - 2) : x;
      if (to - from > 2) shot.appendChild(make(`<i class="co-line ${side}" style="left:${from}px;top:${y + 11}px;width:${to - from}px"></i>`));
      shot.appendChild(make(`<b class="co" style="left:${x}px;top:${y}px">${el.dataset.co}</b>`));
    }
  };
  document.fonts.ready.then(place);
})();
