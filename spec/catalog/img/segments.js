/* The drawings of the tab segments: an episode's head, the picture, the two
   bars and the table, from a few lines of data. The stills are drawn, of no
   real film. */
(() => {
  const icon = (name) => window.ICONS[name];
  const button = (label, { kind = 'default', size = 'sm', lead, tail, cls = '', name = '' } = {}) =>
    `<button type="button" class="nc-btn nc-btn--${kind} nc-btn--${size} ${cls}"${name ? ` aria-label="${name}"` : ''}>` +
    (lead ? `<span class="nc-btn__slot">${icon(lead)}</span>` : '') +
    (label ? `<span class="nc-btn__label">${label}</span>` : '') +
    (tail ? `<span class="nc-btn__slot">${icon(tail)}</span>` : '') + '</button>';
  const badge = (text, tone) => `<span class="nc-badge nc-badge--${tone}"><span class="nc-badge__label">${text}</span></span>`;
  const input = (value) => `<div class="nc-input nc-input--sm kat__time"><input class="nc-input__control" value="${value}"></div>`;

  /* a time in tenths of a second, as the tab writes it */
  const time = (t) => {
    const all = Math.round(t * 10);
    const h = Math.floor(all / 36000);
    const m = Math.floor(all / 600) % 60;
    const s = (all % 600) / 10;
    return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${s.toFixed(1).padStart(4, '0')}`;
  };

  // ---- stills ----
  const hills = (seed, y, fill) => {
    let d = `M0 180 L0 ${y}`;
    for (let x = 0; x <= 320; x += 20) d += ` L${x} ${(y - 12 * Math.sin(x / 47 + seed) - 6 * Math.sin(x / 19 + seed * 3)).toFixed(1)}`;
    return `<path d="${d} L320 180 Z" fill="${fill}"/>`;
  };
  const water = (seed, y, stroke) => Array.from({ length: 9 }, (_, i) =>
    `<path d="M${(i * 53 + seed * 31) % 290} ${y + 6 + i * 6} h${18 + ((i * 17 + seed * 7) % 40)}" stroke="${stroke}" stroke-width="1.4" opacity=".5"/>`).join('');
  const SKY = [['#1c2f4a', '#c98a5e'], ['#223a55', '#8fb0c0'], ['#101c30', '#45618a'], ['#3a3552', '#d59c7c']];
  const SCENES = {
    sea: (n) => `<rect width="320" height="180" fill="url(#g)"/><circle cx="${60 + (n * 67) % 200}" cy="70" r="13" fill="#f4dcae" opacity=".85"/>
      ${hills(n, 98, '#1a2638')}<rect y="104" width="320" height="76" fill="#1d3247"/>${water(n, 106, '#9db8c4')}`,
    boat: (n) => `<rect width="320" height="180" fill="url(#g)"/>${hills(n + 2, 92, '#22324a')}<rect y="100" width="320" height="80" fill="#1b2e43"/>${water(n, 104, '#8ea9b8')}
      <g transform="translate(${70 + (n * 41) % 130} 96)"><path d="M0 12 H70 L58 30 H12 Z" fill="#0c131f"/><rect x="24" y="-2" width="20" height="14" fill="#141f30"/><rect x="29" y="2" width="5" height="5" fill="#f2c66d"/><path d="M50 12 V-26" stroke="#0c131f" stroke-width="2"/></g>`,
    pier: (n) => `<rect width="320" height="180" fill="url(#g)"/>${hills(n, 84, '#243750')}<rect y="92" width="320" height="88" fill="#20364b"/>${water(n, 96, '#a3bcc6')}
      <path d="M0 150 L190 108 L200 112 L40 180 L0 180 Z" fill="#0f1826"/>${[30, 80, 125, 165].map((x) => `<path d="M${x} ${144 - x * 0.2} v26" stroke="#0a111c" stroke-width="4"/>`).join('')}
      <g fill="#0a111c"><circle cx="${118 + n * 5}" cy="96" r="5"/><path d="M${111 + n * 5} 126 q7 -30 14 0 Z"/></g>`,
    room: (n) => `<rect width="320" height="180" fill="#191820"/><rect x="${36 + n * 9}" y="28" width="86" height="70" fill="url(#g)"/><path d="M${79 + n * 9} 28 v70 M${36 + n * 9} 63 h86" stroke="#191820" stroke-width="4"/>
      <rect y="136" width="320" height="44" fill="#100f16"/><rect x="150" y="122" width="140" height="8" fill="#3a2c26"/><g fill="#0b0b11"><circle cx="${206 - n * 6}" cy="78" r="15"/><path d="M${180 - n * 6} 132 q26 -62 52 0 Z"/></g><circle cx="262" cy="98" r="9" fill="#f2c66d" opacity=".9"/><path d="M262 107 v15" stroke="#5a4634" stroke-width="3"/>`,
    name: () => `<rect width="320" height="180" fill="#0d1624"/>${hills(1, 128, '#142236')}<rect y="132" width="320" height="48" fill="#111d2e"/>${water(3, 134, '#7f9aa9')}
      <text x="160" y="92" fill="#f1ead9" font-family="Inter, sans-serif" font-size="26" font-weight="600" letter-spacing="9" text-anchor="middle">PELLAM BAY</text>`,
  };
  let made = 0;
  const still = (scene, n = 0) => {
    const id = `sky${++made}`;
    const [top, low] = SKY[n % SKY.length];
    return `<svg class="kat__still" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset=".62" stop-color="${low}"/></linearGradient></defs>${SCENES[scene](n).replace(/url\(#g\)/g, `url(#${id})`)}</svg>`;
  };

  // ---- the page above the tab ----
  const TABS = [['overview'], ['steps', 5], ['assets', 2], ['tracks', 4], ['segments', 3], ['chapters', 1], ['trailers', 0], ['cast', 1], ['diagnostics']];
  const head = () => `
    <div class="kat__episode-nav"><div class="kat__way-back">${button('<span class="nc-keep-case">Pellam Bay</span>', { kind: 'ghost', lead: 'arrow-left' })}<span class="kat__muted">/</span>${button('season 1', { kind: 'ghost' })}</div>
      <div class="kat__neighbours">${button('<span class="nc-keep-case">S01E01</span>', { lead: 'chevron-left' })}${button('<span class="nc-keep-case">S01E03</span>', { tail: 'chevron-right' })}</div></div>
    <div class="kat__obj-head kat__obj-head--episode"><div class="kat__obj-still">${still('boat', 1)}</div><div class="kat__obj-meta">
      <h1 class="nc-heading nc-heading--h1"><span class="nc-heading__chevron">&gt;</span>The Harbour Book</h1>
      <div class="kat__obj-actions">${badge('episode', 'blue')}${badge('<span class="nc-keep-case">S01E02</span>', 'neutral')}${badge('2019', 'neutral')}<span class="nc-badge nc-badge--green"><span class="nc-badge__dot"></span><span class="nc-badge__label">packaged</span></span>${window.draw.status('done')}</div>
      <div class="kat__obj-actions">${button('enrich', { lead: 'sparkles' })}${button('identify', { lead: 'search' })}${button('edit', { lead: 'pencil' })}${button('delete', { lead: 'trash2', kind: 'ghost' })}${
        button('package', { lead: 'package' })}${button('re-encode', { lead: 'file-video' })}${button('validate', { lead: 'circle-check' })}</div>
    </div></div>
    <div class="nc-divider nc-divider--horizontal"></div>
    <div class="kat__tabs"><div class="nc-tabs"><div class="nc-tabs__list">${TABS.map(([t, n]) =>
      `<button type="button" class="nc-tabs__tab${t === 'segments' ? ' nc-tabs__tab--active' : ''}">${n === undefined ? t : `<span class="kat__tablabel">${t}<span class="kat__tabcount">${n}</span></span>`}</button>`).join('')}</div></div></div>`;

  // ---- the tab ----
  const swatch = (kind) => `<span class="kat__swatch kat__seg--${kind}"></span>`;
  const at = (t, from, to) => `${((100 * (t - from)) / (to - from)).toFixed(3)}%`;
  const box = (s, from, to) => {
    const a = Math.max(s.start, from);
    const b = Math.min(s.end, to);
    return `left:${at(a, from, to)};width:${((100 * (b - a)) / (to - from)).toFixed(3)}%`;
  };
  const panel = (d) => `
    <div class="kat__play"><div class="kat__screen">${still(d.scene[0], d.scene[1])}</div>
      <div class="kat__panel">
        <div class="kat__pair"><label class="kat__pairname">playhead</label>${input(time(d.playhead))}<span class="kat__pairname">length</span><span class="kat__num">${time(d.length)}</span></div>
        <div class="kat__transport">${button('', { lead: 'skip-back', name: 'previous edge' })}${button('−1 s')}${button('−0.1 s')}${button('', { lead: 'play', name: 'play', cls: 'kat__playbtn' })}${button('+0.1 s')}${button('+1 s')}${button('', { lead: 'skip-forward', name: 'next edge' })}</div>
        <div class="kat__pick">${d.rows.map((r) => button(`${swatch(r.kind)}${r.kind}`, { cls: 'kat__switch' + (r.kind === d.chosen ? ' kat__switch--on' : '') })).join('')}</div>
        <div class="kat__edges">${button('start here', { lead: 'arrow-left-to-line' })}${button('end here', { lead: 'arrow-right-to-line' })}</div>
      </div></div>`;
  /* the whole length; the thin frame on it is what the bar under it shows */
  const whole = (d, from, to) => {
    const ticks = [];
    for (let t = 0; t < d.length - 60; t += d.every) ticks.push(`<span style="left:${at(t, 0, d.length)}">${Math.floor(t / 60)}:00</span>`);
    return `<div class="kat__whole"><div class="kat__bar">${d.rows.filter((r) => r.end !== undefined).map((r) =>
      `<span class="kat__seg kat__seg--${r.kind}" style="${box(r, 0, d.length)}"></span>`).join('')}
      <span class="kat__window" style="left:${at(from, 0, d.length)};width:${((100 * (to - from)) / d.length).toFixed(3)}%"></span>
      <span class="kat__head-line" style="left:${at(d.playhead, 0, d.length)}"></span></div><div class="kat__ticks">${ticks.join('')}</div></div>`;
  };
  /* a pixel is a tenth of a second */
  const near = (d, from, to, handles) => {
    const stills = [];
    const ticks = [];
    for (let t = Math.floor(from / 10) * 10; t < to; t += 10) {
      const [scene, n] = d.scenes[t / 10] || ['sea', (t / 10) % 7];
      stills.push(`<span class="kat__cell" style="left:${(t - from) * 10}px">${still(scene, n)}</span>`);
      if (t >= from && (t - from) * 10 < (to - from) * 10 - 34) ticks.push(`<span style="left:${(t - from) * 10}px">${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}</span>`);
    }
    return `<div class="kat__near"><div class="kat__strip">${stills.join('')}</div>
      <div class="kat__bar kat__bar--near">${d.rows.filter((r) => r.end !== undefined && r.end > from && r.start < to).map((r) =>
        `<span class="kat__seg kat__seg--${r.kind}${r.kind === d.chosen ? ' kat__seg--on' : ''}" style="${box(r, from, to)}">${handles && r.kind === d.chosen
          ? `${r.start >= from ? '<i class="kat__handle"></i>' : ''}<b>${r.kind}</b>${r.end <= to ? '<i class="kat__handle kat__handle--end"></i>' : ''}` : `<b>${r.kind}</b>`}</span>`).join('')}</div>
      <div class="kat__ticks">${ticks.join('')}</div><span class="kat__head-line kat__head-line--near" style="left:${(d.playhead - from) * 10}px"></span></div>`;
  };
  const check = (on, label = '') => `<label class="nc-checkbox${label ? ' nc-checkbox--labelled' : ''}"><span class="nc-checkbox__box"><input type="checkbox" class="nc-checkbox__input"${on ? ' checked' : ''}><span class="nc-checkbox__mark">${
    on ? '<svg viewBox="0 0 12 12" width="0.75rem" height="0.75rem"><path d="M2.5 6.2 L5 8.7 L9.5 3.6" fill="none" stroke="currentColor" stroke-width="1.75"></path></svg>' : ''}</span></span>${label ? `<span class="nc-checkbox__label">${label}</span>` : ''}</label>`;
  const found = (r) => r.found ? `<span class="kat__found"><span><span class="kat__num">${time(r.found[0])} – ${time(r.found[1])}</span><br><span class="kat__muted">${r.found[2]}</span></span>${button('use found', { lead: 'undo-2', kind: 'ghost' })}</span>` : '';
  const field = (r, v) => (r.none ? '<span class="kat__num">—</span>' : input(v === undefined ? '' : time(v)));
  const length = (r) => (r.end === undefined ? '—' : time(r.end - r.start));
  const kindCell = (r) => `<span class="kat__kind">${swatch(r.kind)}${r.kind}</span>`;
  const table = (d) => {
    const names = ['kind', 'none', 'start', 'end', 'length', 'from', 'confidence', 'found'];
    const right = [4, 6];
    return `<div class="nc-dt nc-dt--dense"><table class="nc-dt__table kat__segtable"><thead class="nc-dt__head"><tr>${names.map((n, i) =>
      `<th class="nc-dt__th" style="text-align:${right.includes(i) ? 'right' : 'left'}">${n}</th>`).join('')}</tr></thead><tbody class="nc-dt__body">${d.rows.map((r) =>
      `<tr class="nc-dt__row${r.kind === d.chosen ? ' kat__chosen' : ''}">${[kindCell(r), check(r.none), field(r, r.start), field(r, r.end), `<span class="kat__num">${length(r)}</span>`, r.from || '—',
        `<span class="kat__num">${r.confidence || '—'}</span>`, found(r)].map((c, i) => `<td class="nc-dt__cell" style="text-align:${right.includes(i) ? 'right' : 'left'}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  };
  /* the same rows folded, on a phone */
  const cards = (d) => `<ul class="kat__segcards">${d.rows.map((r) => `<li class="${r.kind === d.chosen ? 'kat__chosen' : ''}">
      <div class="kat__segcard-top">${kindCell(r)}${check(r.none, 'none')}</div>
      ${r.none ? '' : `<div class="kat__segcard-times"><label><span class="nc-dt__popin-label">start</span>${field(r, r.start)}</label><label><span class="nc-dt__popin-label">end</span>${field(r, r.end)}</label></div>`}
      ${[['length', r.end === undefined ? '' : length(r)], ['from', r.from || ''], ['confidence', r.confidence || '']].filter(([, v]) => v).map(([n, v]) =>
        `<div class="nc-dt__popin"><span class="nc-dt__popin-label">${n}</span><span class="nc-dt__popin-value">${v}</span></div>`).join('')}
      ${r.found ? `<div class="nc-dt__popin kat__segcard-found"><span class="nc-dt__popin-label">found</span>${found(r)}</div>` : ''}</li>`).join('')}</ul>`;
  const foot = `<div class="kat__segfoot"><span class="kat__muted">unsaved changes</span>${button('cancel', { kind: 'ghost', size: 'md' })}${button('save changes', { kind: 'primary', size: 'md' })}</div>`;

  /* writes the page into a frame; the enlarged bar is as long as the frame is wide */
  window.drawSegments = (frame, d) => {
    const phone = frame.classList.contains('phone');
    window.draw.shell(frame, 'series', `${head()}<div class="kat__facet"><div class="kat__view kat__segments"></div></div>`, { heading: false });
    // the chosen tab is scrolled into view, as on a phone
    const tab = frame.querySelector('.nc-tabs__tab--active');
    for (const list of frame.querySelectorAll('.kat__tabs, .kat__tabs .nc-tabs, .kat__tabs .nc-tabs__list'))
      list.scrollLeft += tab.getBoundingClientRect().left - list.getBoundingClientRect().left - (list.clientWidth - tab.offsetWidth) / 2;
    const body = frame.querySelector('.kat__segments');
    const to = d.from + body.clientWidth / 10;
    body.innerHTML = panel(d) + `<div class="kat__bars">${whole({ ...d, every: phone ? 600 : 300 }, d.from, to)}${near(d, d.from, to, !phone)}</div>` + (phone ? cards(d) : table(d)) + foot;
  };
})();
