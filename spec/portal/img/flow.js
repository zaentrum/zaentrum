/* The drawing of an automation's flow, for flows.html: written from a flow's steps
   and connections as the portal's canvas shows them. Runs before the kit (ds.js), as op.js does.
     <op-flow data="floor" zoom="0.8" at="24,40" [selected="read-floor"] [still]
              [states="look:done:8 s,encode:failed:1 s"] [cos="measured:5:bottom"]></op-flow>
       data: a flow of FLOWS below; zoom and at: how it is moved and scaled in its box;
       still: grey, takes no change; states: a run on it, step:state:how long;
       cos: numbers on steps, step:number:side; "wire" is the connection named in FLOWS.
     <op-map data="floor" [view="x,y,w,h"]></op-map>   the overview in the corner
     <op-lines from="1" [on="21"] [bad="28"] [notes="..."]>…code…</op-lines>
       numbered lines with the language's colours; on: the line the cursor stands in, bad: the fault's
     <op-list data="floor" [states]></op-list>          the same flow as a list */
const KIND = {
  hand: ['play', 'by hand'], schedule: ['calendar-clock', 'schedule'], measured: ['gauge', 'each measuring'], point: ['circle-help', 'decision point'], fact: ['radio', 'a fact'],
  action: ['send', 'action'], choose: ['share-2', 'choice'], each: ['refresh-cw', 'for each'], parallel: ['rows-3', 'side by side'], wait: ['hourglass', 'wait'],
  ask: ['message-square', 'question'], tell: ['bell', 'notice'], script: ['scroll-text', 'script'], flow: ['boxes', 'automation'], model: ['sparkles', 'model'],
  run: ['boxes', 'an automation'], broken: ['circle-alert', 'a failed run'],
  answer: ['check', 'answer'], end: ['square', 'end'],
};
const STARTS = ['hand', 'schedule', 'measured', 'point', 'fact'];
// these have no exit at their head: each of their exits is a row with its name
const BARE = ['choose', 'ask', 'answer', 'end'];
const W = 168;
// a step: id: [kind, title, what it calls or asks, x, y, exits by name, in which frame, width and height of a frame, remark, branch]
const FLOWS = {
  floor: {
    wire: 'which-side:below',
    steps: {
      'measured': ['measured', 'measured', '', 0, 60],
      'before-encode': ['point', 'before-encode', 'before the first encode', 0, 420],
      'read-floor': ['action', 'read-floor', 'portal storage', 216, 60, 'late|failed'],
      'read-automations': ['action', 'read-automations', 'portal automations', 432, 60, 'late|failed'],
      'which-side': ['choose', 'which-side', 'read-floor · floor.state', 648, 60, 'below|above|otherwise'],
      'hold-back': ['each', 'hold-back', 'read-automations', 864, -20, 'failed', '', 408, 172],
      'fills': ['choose', 'fills', 'item · fills', 16, 44, 'fills the library|otherwise', 'hold-back'],
      'pause': ['action', 'pause', 'portal automations pause', 224, 44, 'late|failed', 'hold-back', 0, 0, 1],
      'let-go': ['each', 'let-go', 'read-automations', 864, 182, 'failed', '', 408, 172],
      'fills-too': ['choose', 'fills-too', 'item · fills', 16, 44, 'fills the library|otherwise', 'let-go'],
      'resume': ['action', 'resume', 'portal automations resume', 224, 44, 'late|failed', 'let-go'],
      'not-measured': ['end', 'not-measured', 'failed · no answer', 864, 500, '', '', 0, 0, 1],
      'read-room': ['action', 'read-room', 'portal storage', 216, 420, 'late|failed', '', 0, 0, 1],
      'room': ['choose', 'room', 'read-room · floor.state', 432, 420, 'below|above|otherwise'],
      'later': ['answer', 'later', 'later · below-floor', 648, 340],
      'now': ['answer', 'now', 'now', 648, 430],
    },
    wires: ['measured:next:read-floor', 'before-encode:next:read-room', 'read-floor:next:read-automations', 'read-automations:next:which-side',
      'which-side:below:hold-back', 'which-side:above:let-go', 'which-side:otherwise:not-measured', 'fills:fills the library:pause', 'fills-too:fills the library:resume', 'read-room:next:room', 'room:below:later', 'room:above:now', 'room:otherwise:not-measured'],
  },
  campaign: {
    wire: '',
    steps: {
      'nightly': ['schedule', 'nightly', '22:00 every day', 0, 0],
      'by-hand': ['hand', 'by-hand', '', 0, 100],
      'look': ['parallel', 'look', '', 216, 0, 'failed', '', 200, 316],
      'read-disk': ['action', 'read-disk', 'portal storage', 16, 58, 'late|failed', 'look', 0, 0, 0, 'disk'],
      'read-titles': ['action', 'read-titles', 'catalog rules', 16, 186, 'late|failed', 'look', 0, 0, 1, 'titles'],
      'enough-room': ['choose', 'enough-room', 'read-disk · floor.state', 464, 0, 'below the floor|otherwise'],
      'batch': ['each', 'batch', 'read-titles · items', 680, 0, 'failed', '', 632, 180],
      'encode': ['action', 'encode', 'catalog reencode', 16, 48, 'late|failed', 'batch'],
      'packaged': ['wait', 'packaged', 'step ended · package', 232, 48, 'late|failed', 'batch', 0, 0, 1],
      'hold-back': ['script', 'hold-back', 'catalog titles', 448, 48, 'failed', 'batch'],
      'more-tonight': ['choose', 'more-tonight', 'batch · left', 1360, 0, 'more titles|otherwise'],
      'tell-full': ['tell', 'tell-full', 'free · state', 680, 250, 'failed'],
      'tell-failed': ['tell', 'tell-failed', 'reason', 1000, 250, 'failed'],
      'stop': ['end', 'stop', 'failed · refused', 1216, 250],
    },
    wires: ['nightly:next:look', 'by-hand:next:look', 'look:next:enough-room', 'look:failed:tell-failed:356', 'enough-room:below the floor:tell-full', 'enough-room:otherwise:batch', 'encode:next:packaged', 'packaged:late:hold-back',
      'batch:next:more-tonight', 'batch:failed:tell-failed:222', 'more-tonight:more titles:look:-26', 'tell-failed:next:stop'],
  },
};
const say = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const statesOf = (s) => Object.fromEntries((s || '').split(',').filter(Boolean).map((x) => { const [id, state, ...took] = x.split(':'); return [id, { state, took: took.join(':') }]; }));
const MARK = { done: 'success', failed: 'error', running: 'information', waiting: 'information' };

all('op-flow', (el, at) => {
  const f = FLOWS[at('data')], states = statesOf(at('states')), run = el.hasAttribute('states');
  const cos = Object.fromEntries(at('cos').split(',').filter(Boolean).map((s) => { const [c, n, side] = s.split(':'); return [c, `${n}:${side || ''}`]; }));
  const spots = {};
  for (const [id, [kind, , what, x, y, exits = '', into = '', fw = 0, fh = 0]] of Object.entries(f.steps)) {
    const up = into ? spots[into] : { x: 0, y: 0 }, rows = exits ? exits.split('|') : [], frame = fw > 0;
    const top = STARTS.includes(kind) && !what ? 44 : 60;
    const h = frame ? fh : top + rows.length * 18 + (rows.length ? 4 : 0);
    spots[id] = { x: up.x + x, y: up.y + y, w: frame ? fw : W, h, rows, frame, top };
  }
  const out = (id, exit) => { const s = spots[id], i = s.rows.indexOf(exit);
    if (exit === 'next') return [s.x + s.w, s.y + 23];
    return [s.x + s.w, s.frame ? s.y + s.h - 13 : s.y + 64 + i * 18]; };
  let wires = '', marked = '';
  for (const w of f.wires) {
    const [from, exit, to, via] = w.split(':'), [x1, y1] = out(from, exit), x2 = spots[to].x, y2 = spots[to].y + 23;
    const taken = run && states[from] && (exit === 'failed' ? states[from].state === 'failed' : states[from].state !== 'failed') && states[to];
    const cls = `wire${exit === 'failed' ? ' bad' : ''}${run ? (taken ? ' taken' : ' dim') : ''}${f.wire === `${from}:${exit}` ? ' picked' : ''}`;
    let d;
    if (via !== undefined) { const v = +via, a = x1 + 20, b = x2 - 20, r = 8, s1 = v > y1 ? 1 : -1, s2 = y2 > v ? 1 : -1, dir = b > a ? 1 : -1;
      d = `M${x1} ${y1}H${a - r}Q${a} ${y1} ${a} ${y1 + s1 * r}V${v - s1 * r}Q${a} ${v} ${a + dir * r} ${v}H${b - dir * r}Q${b} ${v} ${b} ${v + s2 * r}V${y2 - s2 * r}Q${b} ${y2} ${b + r} ${y2}H${x2}`;
    } else { const c = Math.max(20, Math.abs(x2 - x1) / 2); d = `M${x1} ${y1}C${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}`; }
    wires += `<path class="${cls}" d="${d}"/><path class="tip${cls.slice(4)}" d="M${x2 - 7} ${y2 - 4}L${x2} ${y2}L${x2 - 7} ${y2 + 4}"/>`;
    if (f.wire === `${from}:${exit}`) marked = `<span class="hit"${co(cos.wire)} style="left:${(x1 + x2) / 2 - 6}px;top:${(y1 + y2) / 2 - 6}px"></span>`;
  }
  let cards = '';
  for (const [id, [kind, title, what, , , , , , , remark, branch]] of Object.entries(f.steps)) {
    const s = spots[id], st = states[id], start = STARTS.includes(kind);
    const cls = ['fc', s.frame && 'frame', start && 'start', at('selected') === id && 'sel', run && !st && 'off', st && st.state === 'failed' && 'err'].filter(Boolean).join(' ');
    const mark = st ? `<span class="ran"><ds-status state="${MARK[st.state]}" appearance="text">${st.took || st.state}</ds-status></span>` : (remark ? `<span class="rem"><i data-i="message-square" class="s14"></i></span>` : '');
    const rows = s.rows.map((r) => `<div class="ex${r === 'failed' ? ' bad' : ''}">${r}<i class="port"></i></div>`).join('');
    if (branch) cards += `<span class="lane" style="left:${s.x}px;top:${s.y - 17}px">${branch}</span>`;
    cards += `<div class="${cls}"${co(cos[id])} style="left:${s.x}px;top:${s.y}px;width:${s.w}px;height:${s.h}px">${start ? '' : '<i class="port in"></i>'}${BARE.includes(kind) ? '' : '<i class="port out"></i>'}`
      + `<div class="k"><i data-i="${KIND[kind][0]}" class="s14"></i>${KIND[kind][1]}${s.frame ? `<b>${title}</b>${what ? `<span class="w">${what}</span>` : ''}` : ''}${mark}</div>`
      + (s.frame ? `<div class="foot">${rows}</div>` : `<div class="n">${title}</div>${what ? `<div class="w">${what}</div>` : ''}${rows}`) + `</div>`;
    if (s.frame && at('item') && at('item').startsWith(`${id}:`)) cards += `<div class="item" style="left:${s.x + 300}px;top:${s.y + 9}px;width:150px"><i data-i="chevron-left" class="s14"></i>item ${at('item').slice(id.length + 1)}<i data-i="chevron-right" class="s14"></i></div>`;
  }
  const [px, py] = at('at', '24,24').split(',');
  put(el, `<div class="flow${el.hasAttribute('still') ? ' still' : ''}"><div class="plane" style="transform:translate(${px}px,${py}px) scale(${at('zoom', '1')})"><svg class="wires" width="10" height="10">${wires}</svg>${cards}${marked}</div></div>`);
});

all('op-over', (el, at) => put(el, `<div class="over"${co(at('co'))}><ds-iconbutton icon="minus" label="zoom" variant="ghost" size="sm"></ds-iconbutton><span class="z">${at('z')} %</span><ds-iconbutton icon="plus" label="zoom" variant="ghost" size="sm"></ds-iconbutton><ds-button size="sm" variant="ghost">all in view</ds-button>${el.hasAttribute('read') ? '' : '<ds-button size="sm" variant="ghost">tidy</ds-button>'}</div>`));

all('op-palette', (el, at) => {
  const parts = [['start', ['hand', 'schedule', 'fact', 'measured', 'point', 'run', 'broken']], ['flow', ['choose', 'each', 'parallel', 'wait', 'ask', 'tell', 'script', 'answer', 'end']],
    ['portal', ['storage', 'automations', 'automations pause', 'automations resume']], ['catalog', ['failed', 'retry', 'rules', 'reencode']]];
  put(el, `<div class="pal"${co(at('co'))}><ds-input size="sm" icon="search" placeholder="search steps"></ds-input>${parts.map(([name, list]) =>
    `<h2>${name}</h2>${list.map((k) => `<div class="p"><i data-i="${(KIND[k] || KIND.action)[0]}" class="s14"></i>${KIND[k] ? KIND[k][1] : k}</div>`).join('')}`).join('')}</div>`);
});

all('op-map', (el, at) => {
  const f = FLOWS[at('data')], spots = {}; let html = '';
  for (const [id, [, , , x, y, , into = '', fw = 0, fh = 0]] of Object.entries(f.steps)) { const up = into ? spots[into] : { x: 0, y: 0 };
    spots[id] = { x: up.x + x, y: up.y + y }; html += `<rect x="${spots[id].x}" y="${spots[id].y}" width="${fw || W}" height="${fh || 64}" class="${fw ? 'fr' : ''}"/>`; }
  const v = at('view').split(',');
  put(el, `<svg class="map"${co(at('co'))} viewBox="${at('box')}">${html}${v.length === 4 ? `<rect class="view" x="${v[0]}" y="${v[1]}" width="${v[2]}" height="${v[3]}"/>` : ''}</svg>`);
});

// the editor's frame: title, state of the draft, view, the buttons that are off; marks: a bare one numbers its three parts, publish:n the button
all('op-editor', (el, at) => {
  const i = at('state').indexOf(':'), off = at('off').split(','), num = el.hasAttribute('marks') && !at('marks'), one = at('marks').startsWith('publish:') ? at('marks').slice(8) : '';
  const tab = (v) => `<ds-tab${at('view') === v ? ' selected' : ''}>${v}</ds-tab>`, dis = (b) => (off.includes(b) ? ' disabled' : '');
  put(el, `<div class="ed"><header class="ed-head"><div class="name"${num ? co('1') : ''}><h1>${at('title')}</h1><ds-status state="${at('state').slice(0, i)}" appearance="text">${at('state').slice(i + 1)}</ds-status></div>`
    + `<span${num ? co('2:top') : ''}><ds-tabs>${tab('drawing')}${tab('list')}${tab('code')}${tab('both')}</ds-tabs></span>`
    + `<div class="acts"${num ? co('3:right') : ''}><ds-iconbutton icon="undo-2" label="undo" variant="ghost"></ds-iconbutton><span class="redo"><ds-iconbutton icon="undo-2" label="redo" variant="ghost"></ds-iconbutton></span><ds-button${dis('test')}>test</ds-button><span${one ? co(`${one}:right`) : ''}><ds-button variant="primary"${dis('publish')}>publish</ds-button></span><ds-menubutton label="more" size="md"></ds-menubutton></div></header><div class="ed-body">${el.innerHTML}</div></div>`);
});

all('op-list', (el, at) => {
  const f = FLOWS[at('data')], states = statesOf(at('states')), run = el.hasAttribute('states'), leads = {}; let n = 0;
  for (const w of f.wires) { const [from, exit, to] = w.split(':'); (leads[from] ||= []).push([exit, to]); }
  const only = at('only') ? at('only').split(',') : Object.keys(f.steps);
  put(el, `<ol class="steps">${only.map((id) => { const [kind, title, what, , , , into] = f.steps[id], st = states[id], start = STARTS.includes(kind);
    return `<li class="${into ? 'in' : ''}${run && !st ? ' off' : ''}"><span class="no">${start ? '' : ++n}</span><div><div class="k"><i data-i="${KIND[kind][0]}" class="s14"></i>${KIND[kind][1]}${st ? `<span class="ran"><ds-status state="${MARK[st.state]}" appearance="text">${st.took || st.state}</ds-status></span>` : ''}</div>`
      + `<div class="n">${title}</div>${what ? `<div class="w">${what}</div>` : ''}${run ? '' : (leads[id] || []).map(([e, to]) => `<div class="to">${e} <i data-i="arrow-right" class="s14"></i> ${to}</div>`).join('')}</div></li>`; }).join('')}</ol>`);
});

all('op-lines', (el, at) => {
  const on = +at('on'), bad = +at('bad'), marks = at('marks').split(',').filter(Boolean).map((m) => [m.split(':')[0], m.slice(m.indexOf(':') + 1)]);
  const cos = Object.fromEntries(at('cos').split(',').filter(Boolean).map((s) => { const [c, n, side] = s.split(':'); return [c, `${n}:${side || ''}`]; }));
  const colour = (l) => { const m = /^(\s*(?:- )?)([\w-]+)(:)(.*)$/.exec(l), note = /(^|\s)#.*$/.exec(l), body = note ? l.slice(0, note.index) : l, tail = note ? `<i class="rm">${say(l.slice(note.index))}</i>` : '';
    if (!m || (note && note.index < m[0].indexOf(m[2]))) return (body ? say(body) : '') + tail;
    const rest = body.slice(m[1].length + m[2].length + 1);
    return `${say(m[1])}<i class="ky">${say(m[2])}</i>:${/^\s*"/.test(rest) ? `<i class="st">${say(rest)}</i>` : `<i class="vl">${say(rest)}</i>`}${tail}`; };
  const lines = el.textContent.replace(/^\n/, '').replace(/\n\s*$/, '').split('\n'); let n = +at('from', '1');
  put(el, `<div class="lines">${lines.map((l) => { const fold = /^~(\d+)~(.*)$/.exec(l), i = n; n += fold ? +fold[1] : 1;
    const text = fold ? `<i data-i="chevron-right" class="s14"></i>${colour(fold[2])} <span class="folded">…</span>` : colour(l), m = marks.find(([k]) => +k === i);
    const c = co(cos[i]), end = c.includes('right');
    return `<div class="ln${i === on ? ' on' : ''}${i === bad ? ' wrong' : ''}"${end ? '' : c}><span class="nr">${i}</span><span class="tx"${end ? c : ''}>${text || ' '}</span>${m ? `<span class="nt">${m[1]}</span>` : ''}</div>`; }).join('')}</div>`);
});
