/* Writes the catalog console's markup into the frames of a drawing: the classes
   of the design system (ds/) and of the console (console.css), as the console
   draws them, from a few lines of data. */
(() => {
  const icon = (name) => window.ICONS[name];
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  const STATES = {
    done: 'success', failed: 'warning', running: 'information', waiting: 'information', 'files gone': 'error',
    missing: 'warning', 'not aired': 'neutral',
  };
  const status = (text) => {
    const state = STATES[text.replace(/ \d+$/, '')] || 'neutral';
    return `<span class="nc-status nc-status--${state} nc-status--chip" data-state="${state}">` +
      `<span class="nc-status__icon" aria-hidden="true">${icon('state-' + state)}</span>` +
      `<span class="nc-status__text">${text}</span></span>`;
  };
  const badge = (text, tone) => `<span class="nc-badge nc-badge--${tone}"><span class="nc-badge__label">${text}</span></span>`;
  const button = (label, { kind = 'ghost', size = 'sm', lead, tail, cls = '', off = false } = {}) =>
    `<button type="button" class="nc-btn nc-btn--${kind} nc-btn--${size} ${cls}"${off ? ' disabled' : ''}>` +
    (lead ? `<span class="nc-btn__slot">${icon(lead)}</span>` : '') +
    `<span class="nc-btn__label">${label}</span>` +
    (tail ? `<span class="nc-btn__slot">${icon(tail)}</span>` : '') + `</button>`;
  const select = (value, size = 'md') =>
    `<div class="nc-select nc-select--${size}"><select class="nc-select__control"><option>${value}</option></select>` +
    `<span class="nc-select__chevron" aria-hidden="true"><svg viewBox="0 0 12 12" width="0.75rem" height="0.75rem">` +
    `<path d="M2.5 4.5 L6 8 L9.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5"></path></svg></span></div>`;

  // ---- the shell ----
  const VIEWS = [
    ['movies', 'film'], ['series', 'tv'], ['missing', 'circle-dashed'], ['collections', 'layers'], ['other', 'shapes'],
  ];
  // catalog admin's: [group, views]; a view's third value is the number it carries
  const ADMIN = [
    ['work', [['needs attention', 'triangle-alert'], ['scans', 'folder-search'], ['activity', 'activity'], ['processing', 'workflow'], ['rules', 'list-checks'], ['leftovers', 'folder-x']]],
    ['setup', [['libraries', 'folders'], ['storages', 'hard-drive'], ['settings', 'settings']]],
  ];
  const topbar = (phone, app) => `
    <header class="nc-topbar nc-topbar--search-end nc-topbar--${phone ? 'narrow' : 'wide'} sh__top">
      <div class="nc-topbar__names">
        <a class="nc-topbar__home">${icon('nc-chevron')}<span class="nc-topbar__product">zaentrum</span></a>
        ${phone ? '' : '<span class="nc-topbar__app"><span class="nc-topbar__slash">/</span><span class="nc-topbar__app-name">' + app + '</span></span>'}
      </div>
      <span class="nc-topbar__space"></span>
      ${phone ? '' : `<div class="nc-topbar__search"><div class="nc-topbar__field">${icon('nc-topbar__glyph')}<input class="nc-topbar__input" type="text" placeholder="search apps…"></div></div>`}
      <div class="nc-topbar__end">
        ${phone ? `<button type="button" class="nc-topbar__button">${icon('nc-topbar__glyph')}</button>` : ''}
        <div class="nc-topbar__user"><div class="nc-usermenu"><button type="button" class="nc-usermenu__trigger">
          <span class="nc-avatar nc-avatar--md"><span class="nc-avatar__initials">a</span></span></button></div></div>
      </div>
    </header>`;
  const nav = (view, phone, app, groups, count) => phone
    ? `<nav class="nc-applayout__bar"><button type="button" class="nc-applayout__toggle"><span class="nc-applayout__where">
         <span class="nc-applayout__app">${app}</span><span class="nc-applayout__slash">/</span><span class="nc-applayout__view">${view}</span>
       </span>${icon('nc-applayout__arrow')}</button></nav>`
    : `<nav class="nc-sidenav nc-applayout__nav"><div class="nc-sidenav__panel">${groups.map(([group, views]) => `<div class="nc-sidenav__group">
        <div class="nc-sidenav__group-name">${group}</div><ul class="nc-sidenav__list">
        ${views.map(([name, i]) => `<li class="nc-sidenav__cell${name === view ? ' nc-sidenav__cell--current' : ''}">
          <a class="nc-sidenav__view${name === view ? ' nc-sidenav__view--current' : ''}"><span class="nc-sidenav__icon">${icon(i)}</span><span class="nc-sidenav__name">${name}</span>${count && name === view ? `<span class="kat__navcount">${count}</span>` : ''}</a></li>`).join('')}
        </ul></div>`).join('')}</div></nav>`;
  /* admin: catalog admin's navigation, its current view with a number (count) */
  const shell = (frame, view, body, { heading = true, admin = false, count = 0 } = {}) => {
    const phone = frame.classList.contains('phone');
    const app = admin ? 'catalog admin' : 'catalog';
    frame.innerHTML = `<div class="sh">${topbar(phone, app)}
      <div class="nc-applayout nc-applayout--${phone ? 'narrow' : 'wide'} kat__app">${nav(view, phone, app, admin ? ADMIN : [['work', VIEWS]], count)}
        <div class="nc-applayout__content"><main class="kat">
          ${heading ? `<div class="kat__head"><h1 class="nc-heading nc-heading--h1"><span class="nc-heading__chevron">&gt;</span>${app}</h1></div>` : ''}
          <div class="kat__body">${body}</div>
        </main></div>
      </div></div>`;
  };

  // ---- a list ----
  const filterbar = (phone, search, facets, count) => `
    <div class="nc-filterbar nc-filterbar--md${phone ? ' nc-filterbar--narrow' : ''}"><div class="nc-filterbar__row">
      <label class="nc-filterbar__search"><div class="nc-input nc-input--md"><span class="nc-input__affix nc-input__affix--prefix">${icon('nc-topbar__glyph')}</span>
        <input class="nc-input__control" type="search" placeholder="${search}"></div></label>
      ${phone ? button('filters', { kind: 'default', size: 'md' }) + `<div class="nc-filterbar__end"><span class="nc-filterbar__count">${count}</span></div>` : `
      <div class="nc-filterbar__facets">${facets.map(([name, value]) => `<label class="nc-filterbar__facet"><span class="nc-filterbar__facet-label">${name}</span>${select(value)}</label>`).join('')}</div>
      <div class="nc-filterbar__end"><span class="nc-filterbar__count">${count}</span>${button('clear all', { size: 'md', off: true })}</div>`}
    </div></div>`;
  const toolbar = (phone, layout, sort) => `
    <div class="kat__tools">
      ${sort ? `<div class="nc-field kat__sort"><label class="nc-field__label">sort</label>${select(sort, 'sm')}</div>` : ''}
      <div class="nc-toolbar${phone ? ' nc-toolbar--narrow' : ''}">
        ${layout ? ['table', 'posters'].map((l) => button(l, { lead: l === 'table' ? 'rows3' : 'layout-grid', cls: 'kat__switch' + (l === layout ? ' kat__switch--on' : '') })).join('') : ''}
        ${button('download <span class="nc-keep-case">CSV</span>', { lead: 'download', cls: 'kat__download' })}
      </div>
    </div>`;
  /* columns: [name, right?, sorts?, wraps?], 'desc' for the column the list is sorted by; a name that
     wraps is two words, one to a line where there is no room for both */
  const words = (name) => name.split(' ').map((w) => `<span class="nc-dt__th-part">${w}</span>`).join(' ');
  const table = (columns, rows) => `
    <div class="nc-dt nc-dt--dense nc-dt--sticky"><table class="nc-dt__table">
      <thead class="nc-dt__head"><tr>${columns.map(([name, right, sorts, wraps]) => `<th class="nc-dt__th${wraps ? ' nc-dt__th--wrap' : ''}" style="text-align:${right ? 'right' : 'left'}">${
        sorts ? `<button type="button" class="nc-dt__sort${sorts === 'desc' ? ' nc-dt__sort--active' : ''}"><span>${wraps ? words(name) : name}</span>${icon('nc-dt__sortglyph')}</button>` : wraps ? words(name) : name}</th>`).join('')}</tr></thead>
      <tbody class="nc-dt__body">${rows.map((cells) => `<tr class="nc-dt__row">${cells.map((c, i) =>
        `<${i ? 'td' : 'th'} class="nc-dt__cell${i ? '' : ' nc-dt__primary'}" style="text-align:${columns[i][1] ? 'right' : 'left'}">${c}</${i ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  const num = (v) => `<span class="kat__num">${v}</span>`;
  const link = (text) => `<a class="kat__break" href="#">${text}</a>`;
  const poster = (text) => `<span class="kat__titlewithposter"><div class="kat__poster"></div>${link(text)}</span>`;
  const date = (day, ago) => `<span class="nc-cell-date"><time class="nc-cell-date__abs">${day}</time><span class="nc-cell-date__rel">${ago}</span></span>`;
  const view = (inner) => `<div class="kat__view">${inner}</div>`;
  const heading = (text) => `<h2 class="nc-heading nc-heading--h2">${text}</h2>`;
  const more = (text) => `<div class="kat__more"><span class="nc-text nc-text--dim">${text}</span></div>`;

  // ---- a series' page ----
  const facts = (pairs) => `<div class="nc-facts nc-facts--beside kat__facts-row"><dl class="nc-facts__list">${pairs.map(([n, v]) =>
    `<div class="nc-facts__item"><dt class="nc-facts__name">${n}</dt><dd class="nc-facts__value${v === '—' ? ' nc-facts__value--empty' : ''}">${v}</dd></div>`).join('')}</dl></div>`;
  const head = ({ title, year, state, pairs }) => `
    <div>${button('series', { lead: 'arrow-left' })}</div>
    <div class="kat__obj-head"><div class="kat__obj-meta">
      <h1 class="nc-heading nc-heading--h1"><span class="nc-heading__chevron">&gt;</span>${title}</h1>
      <div class="kat__obj-actions">${badge('series', 'blue')}${badge(year, 'neutral')}${status(state)}</div>
      ${facts(pairs)}
      <div class="kat__obj-actions">${button('details', { tail: 'arrow-down' })}${button('enrich', { kind: 'default', lead: 'sparkles' })}${
        button('identify', { kind: 'default', lead: 'search' })}${button('edit', { kind: 'default', lead: 'pencil' })}${button('delete', { lead: 'trash2' })}${
        button('package', { kind: 'default', lead: 'package' })}${button('re-encode', { kind: 'default', lead: 'file-video' })}${button('validate', { kind: 'default', lead: 'circle-check' })}</div>
    </div></div>
    <div class="nc-divider nc-divider--horizontal"></div>`;
  /* an episode: {n, title, min} is there; {n, title, day, absent: 'missing' | 'not aired'} is not */
  const episode = (e) => {
    const inner = `<span class="kat__episode-number">${e.n}</span><span class="kat__episode-picture"></span>` +
      `<span class="kat__episode-title">${esc(e.title)}${e.badge ? ' ' + badge(e.badge, 'amber') : ''}</span>` +
      `<span class="kat__episode-length">${e.absent ? e.day || '' : e.min + ' min'}</span>` +
      `<span class="kat__episode-status">${status(e.absent || 'done')}</span>`;
    return e.absent ? `<li><div class="kat__episode kat__episode--absent">${inner}</div></li>` : `<li><a class="kat__episode" href="#">${inner}</a></li>`;
  };
  /* a season: {name, pairs, episodes} is open with episodes, closed without */
  const season = (s) => `<section class="kat__season"><h3 class="kat__season-head">
      <button type="button" class="kat__season-button" aria-expanded="${!!s.episodes}">
        <span class="kat__season-name">${icon(s.episodes ? 'chevron-down' : 'chevron-right')}${s.name}</span>
        <span class="kat__season-facts">${s.pairs.map(([n, v]) => `<span class="kat__season-fact"><span class="kat__muted">${n}</span> <span>${v}</span></span>`).join('')}</span>
      </button></h3>
    ${s.episodes ? `<ul class="kat__episodes">${s.episodes.map(episode).join('')}</ul>` : ''}</section>`;
  const seasons = (list) => `<div><div class="kat__seasons-tools">${button('expand all')}${button('collapse all')}</div>
    <div class="kat__seasons">${list.map(season).join('')}</div></div>`;
  // the series' own tabs, a count beside a name where it has one, and under them
  // the facts of the tab overview
  const tabs = (names, facts) => `<div class="kat__series-own">${heading('series')}</div><div class="kat__tabs"><div class="nc-tabs"><div class="nc-tabs__list">${
    names.map(([t, n], i) => `<button type="button" class="nc-tabs__tab${i ? '' : ' nc-tabs__tab--active'}">${
      n === undefined ? t : `<span class="kat__tablabel">${t}<span class="kat__tabcount">${n}</span></span>`}</button>`).join('')}</div></div></div>
    <div class="kat__facet"><div class="kat__view"><div class="nc-facts nc-facts--beside"><dl class="nc-facts__list">${
      facts.map(([name, value]) => `<div class="nc-facts__item"><dt class="nc-facts__name">${name}</dt><dd class="nc-facts__value">${value}</dd></div>`).join('')}</dl></div></div></div>`;

  // ---- posters ----
  const posters = (cards) => `<div class="kat__listbox"><ul class="kat__posters">${cards.map((c) => `<li><a class="kat__card">
      <span class="kat__card-frame">${c.mark ? `<span class="kat__card-mark">${status(c.mark)}</span>` : ''}</span>
      <span class="kat__card-title">${c.title}</span><span class="kat__card-year">${c.year}</span></a></li>`).join('')}</ul></div>`;

  window.draw = {
    shell, icon, button, view, heading, more, filterbar, toolbar, table, num, link, poster, date, head, seasons, tabs, posters, status,
  };
})();
