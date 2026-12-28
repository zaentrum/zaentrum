/* The <op-*> tags of operations.html and flows.html; operations.html says what each is. */
// the package's own markup for what ds.js has no tag for (the design system 0.5.0's Worklist, DataTable, Code
// and ProgressBar); runs before the kit, so that the <ds-*> tags inside are expanded with the rest
const put = (el, html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); el.replaceWith(t.content); };
const co = (v) => { if (!v) return ''; const [n, side] = v.split(':'); return ` data-co="${n}"${side ? ` data-co-side="${side}"` : ''}`; };
const all = (tag, fn) => { for (const el of [...document.querySelectorAll(tag)]) fn(el, (a, d = '') => el.getAttribute(a) ?? d); };

all('op-d', (el, at) => put(el, `<span class="nc-cell-date">${at('abs') ? `<span class="nc-cell-date__abs">${at('abs')}</span>` : ''}<span class="nc-cell-date__rel">${el.innerHTML}</span></span>`));
all('op-kv', (el, at) => put(el, `<span class="mono" style="margin-right:14px"><span style="color:var(--fg-muted)">${at('k')}</span> ${el.innerHTML}</span>`));
all('op-code', (el) => put(el, `<pre class="nc-code nc-code--block"><code>${el.innerHTML}</code></pre>`));
all('op-progress', (el, at) => { const v = +at('value'), m = +at('max'), p = Math.floor(v / m * 100);
  put(el, `<div class="nc-progress nc-progress--running" data-state="running"><span class="nc-progress__track"><progress class="nc-progress__native" value="${v}" max="${m}"></progress><span class="nc-progress__fill" style="width:${p}%"></span></span><div class="nc-progress__foot"><span class="nc-progress__value"><span class="nc-progress__words">${v} of ${m}</span></span><div class="nc-progress__end" role="status"></div></div></div>`); });
all('op-facts', (el, at) => put(el, `<dl class="facts"${co(at('co'))}>${[...el.children].map((f) => `<dt${co(f.getAttribute('co'))}>${f.getAttribute('label')}</dt><dd>${f.innerHTML}</dd>`).join('')}</dl>`));
all('op-loading', (el, at) => put(el, Array.from({ length: +at('rows') }, () => '<div class="sk" style="height:56px"></div>').join('')));

all('op-table', (el, at) => {
  const cols = at('cols').split('|'), pop = +at('pop', '0') || cols.length;
  const cos = Object.fromEntries(at('cos').split(',').filter(Boolean).map((s) => { const [c, n, side] = s.split(':'); return [c, `${n}:${side || ''}`]; }));
  const cell = (c) => { let h = c.innerHTML;
    if (c.hasAttribute('list')) h = c.getAttribute('list').split('|').map((x) => `<div>${x}</div>`).join('');
    if (c.hasAttribute('sub')) h = `<div class="nc-cell-status">${h}<span class="nc-cell-status__detail">${c.getAttribute('sub')}</span></div>`;
    if (c.hasAttribute('sub2')) h = `<span class="nc-cell-id"><span class="nc-cell-id__title">${h}</span><span class="nc-cell-id__text">${c.getAttribute('sub2')}</span></span>`;
    return h; };
  const head = cols.slice(0, pop).map((c, i) => `<th scope="col" class="nc-dt__th" style="text-align:left"><span${co(cos[i + 1])}>${c}</span></th>`).join('');
  const body = [...el.children].map((r) => { const cs = [...r.children];
    const pops = cs.slice(pop).map((c, i) => `<div class="nc-dt__popin">${cols[pop + i] ? `<span class="nc-dt__popin-label">${cols[pop + i]}</span>` : ''}<span class="nc-dt__popin-value">${cell(c)}</span></div>`).join('');
    return `<tr class="nc-dt__row">${cs.slice(0, pop).map((c, i) => i === 0
      ? `<th scope="row" class="nc-dt__cell nc-dt__primary" style="text-align:left"${co(c.getAttribute('dco'))}>${cell(c)}${pops ? `<div class="nc-dt__popins">${pops}</div>` : ''}</th>`
      : `<td class="nc-dt__cell" style="text-align:left"${co(c.getAttribute('dco'))}>${cell(c)}</td>`).join('')}</tr>`; }).join('');
  const foot = at('count') ? `<div class="nc-dt__growing">${el.hasAttribute('more') ? '<ds-button size="sm">show more</ds-button>' : ''}<span class="nc-dt__growing-count">${at('count')}</span></div>` : '';
  put(el, `<div class="nc-dt${pop < cols.length ? ' nc-dt--narrow' : ''}"${co(at('dco'))}><table role="grid" class="nc-dt__table"><thead class="nc-dt__head"><tr>${head}</tr></thead><tbody class="nc-dt__body">${body}</tbody></table>${foot}</div>`);
});

all('op-tabs', (el, at) => { const n = (k) => (at(k) ? ` <ds-badge tone="amber">${at(k)}</ds-badge>` : '');
  const tab = (i, word, k) => `<ds-tab${at('on') === String(i) ? ' selected' : ''}>${word}${n(k)}</ds-tab>`;
  put(el, `<div class="nc-worklist__tabs"${co(at('co'))}><ds-tabs>${tab(1, 'automations', 'one')}${tab(2, 'decision points', 'two')}${tab(3, 'model adapters', 'three')}</ds-tabs></div>`); });

all('op-page', (el, at) => {
  const acts = el.querySelector(':scope > op-actions'), actions = acts ? acts.innerHTML : '';
  if (acts) acts.remove();
  const [state, word] = at('status').split(':');
  const head = at('title') ? `<header class="nc-worklist__header"><div class="nc-worklist__titles"><h1 class="nc-worklist__title">${at('title')}${word ? `<ds-status state="${state}">${word}</ds-status>` : ''}</h1></div>${actions ? `<div class="nc-worklist__header-actions">${actions}</div>` : ''}</header>` : '';
  put(el, `<div class="pg op"><section class="nc-worklist">${head}${el.innerHTML}</section></div>`);
});
