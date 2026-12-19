/* The blog continues the portfolio's trace (yadnyeshkolte.pages.dev).
   Both pages keep the same record in sessionStorage under one key, so the
   trace id, the clock and every bar carry over when you move between them.
   Time spent here is added to the db.query span. Nothing leaves the browser.
   Keep KEY and the record's shape in step with src/lib/trace.ts there. */
(() => {
  'use strict';

  const KEY = 'get-yadnyesh:trace';
  const SPANS = ['dns', 'tls', 'work', 'route', 'pods', 'git', 'query', 'ok'];
  const COLORS = {
    dns: 'var(--c-dns)', tls: 'var(--c-tls)', work: 'var(--c-work)', route: 'var(--c-route)',
    pods: 'var(--c-pods)', git: 'var(--c-git)', query: 'var(--c-query)', ok: 'var(--c-ok)',
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  const hex = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('');

  function load() {
    let t = null;
    try { t = JSON.parse(sessionStorage.getItem(KEY)); } catch (_) { t = null; }
    if (!t || typeof t.traceId !== 'string' || typeof t.total !== 'number' || !t.ms) {
      t = { traceId: hex(8), ms: {}, firstSeen: {}, total: 0 };
    }
    t.firstSeen = t.firstSeen || {};
    for (const id of SPANS) if (typeof t.ms[id] !== 'number') t.ms[id] = 0;
    if (t.firstSeen.query === undefined) t.firstSeen.query = t.total;
    t.active = 'query';
    return t;
  }
  function save() {
    try { sessionStorage.setItem(KEY, JSON.stringify(trace)); } catch (_) { /* private mode */ }
  }

  let trace = load();
  let pageMs = 0; // time on this page, for the headline

  const fmt = (ms) => {
    const s = ms / 1000;
    if (s < 60) return `${s.toFixed(s < 10 ? 2 : 1)}s`;
    const m = Math.floor(s / 60);
    return `${m}m ${String(Math.floor(s % 60)).padStart(2, '0')}s`;
  };
  const clock = (ms) => {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const c = Math.floor((ms % 1000) / 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
  };
  // Bars span the whole track and move with a transform, so nothing re-lays out.
  const bar = (startPct, widthPct) => {
    const x = Math.min(Math.max(startPct, 0), 99);
    const w = Math.max(Math.min(widthPct, 100 - x), 1) / 100;
    return `translateX(${x}%) scaleX(${w})`;
  };
  const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };

  /* ---------- the post's own sections, nested under db.query ---------- */

  const heads = [...document.querySelectorAll('.prose h2[id]')];
  const subMs = heads.map(() => 0);
  let here = -1;
  const tocs = [...document.querySelectorAll('[data-toc]')];
  for (const ol of tocs) {
    if (!heads.length) { ol.remove(); continue; }
    for (const h of heads) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${h.id}`;
      a.innerHTML = '<span class="sub-label"></span><span class="sub-ms">pending</span><span class="sub-track" aria-hidden="true"><span class="sub-bar"></span></span>';
      a.querySelector('.sub-label').textContent = h.textContent.trim();
      li.append(a);
      ol.append(li);
    }
  }
  if (heads.length) {
    // A heading is "passed" once it crosses the middle of the viewport; the
    // last passed heading is the section being read. Same line as the portfolio.
    const passed = heads.map(() => false);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const i = heads.indexOf(e.target);
        passed[i] = e.boundingClientRect.top < e.rootBounds.bottom;
      }
      here = passed.lastIndexOf(true);
      for (const ol of tocs) {
        [...ol.children].forEach((li, i) => li.classList.toggle('is-here', i === here));
      }
      // Keep the section being read in view in the rail, without moving the page.
      const rail = document.querySelector('.rail');
      const li = here >= 0 && rail && rail.querySelector(`[data-toc] > li:nth-child(${here + 1})`);
      if (li && rail.scrollHeight > rail.clientHeight) {
        const r = li.getBoundingClientRect();
        const box = rail.getBoundingClientRect();
        if (r.top < box.top + 80 || r.bottom > box.bottom - 160) {
          rail.scrollTo({ top: rail.scrollTop + r.top - box.top - box.height / 3, behavior: still.matches ? 'auto' : 'smooth' });
        }
      }
    }, { rootMargin: '0px 0px -50% 0px', threshold: 0 });
    heads.forEach((h) => io.observe(h));
  }

  /* ---------- paint ---------- */

  const rows = [...document.querySelectorAll('[data-span]')];
  const stack = document.querySelector('[data-stack]');
  if (stack) {
    for (const id of SPANS) {
      const s = document.createElement('span');
      s.style.background = COLORS[id];
      s.dataset.id = id;
      stack.append(s);
    }
  }
  const title = document.querySelector('[data-stretch]');

  function paint() {
    const total = Math.max(trace.total, 1);
    for (const li of rows) {
      const id = li.dataset.span;
      const seen = trace.firstSeen[id] !== undefined;
      li.classList.toggle('is-pending', !seen);
      li.classList.toggle('is-seen', seen && id !== 'query');
      setText(li.querySelector('.wf-ms'), seen ? fmt(trace.ms[id]) : 'pending');
      if (!seen) continue;
      const left = (trace.firstSeen[id] / total) * 100;
      const width = (trace.ms[id] / total) * 100;
      li.querySelector('.wf-bar').style.transform = bar(left, width);
      if (id === 'query') li.querySelector('.wf-cap').style.transform = `translateX(${Math.min(left + width, 100)}%)`;
    }
    if (stack) {
      let at = 0;
      for (const s of stack.children) {
        const w = (trace.ms[s.dataset.id] / total) * 100;
        s.style.transform = `translateX(${at}%) scaleX(${w / 100})`;
        at += w;
      }
    }
    if (heads.length) {
      const max = Math.max(...subMs, 1);
      for (const ol of tocs) {
        [...ol.children].forEach((li, i) => {
          setText(li.querySelector('.sub-ms'), subMs[i] ? fmt(subMs[i]) : 'pending');
          li.querySelector('.sub-bar').style.transform = `scaleX(${subMs[i] / max})`;
        });
      }
    }
    document.querySelectorAll('[data-clock]').forEach((el) => setText(el, clock(trace.total)));
    document.querySelectorAll('[data-query-ms]').forEach((el) => setText(el, fmt(trace.ms.query)));
    document.querySelectorAll('[data-trace-id]').forEach((el) => setText(el, `trace ${trace.traceId.slice(0, 12)}`));
    if (title) {
      // 62% → 125% over 18 s in nine steps, as on the portfolio; fixed when
      // motion is reduced.
      const step = Math.floor(Math.min(pageMs / 18000, 1) * 9) / 9;
      const v = still.matches ? '100%' : `${Math.round(62 + step * 63)}%`;
      if (title.style.getPropertyValue('--stretch') !== v) title.style.setProperty('--stretch', v);
    }
  }

  /* ---------- the clock ---------- */

  // Ten ticks a second, as on the portfolio; hidden tabs don't count.
  let last = performance.now();
  let n = 0;
  setInterval(() => {
    const now = performance.now();
    const dt = now - last;
    last = now;
    if (document.visibilityState !== 'visible' || dt > 1000) return;
    trace.ms.query += dt;
    trace.total += dt;
    pageMs += dt;
    if (here >= 0) subMs[here] += dt;
    paint();
    if (++n % 10 === 0) save();
  }, 100);
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
    if (document.visibilityState === 'hidden') save();
  });
  addEventListener('pagehide', save);
  // Coming back with the back button: the other page may have moved the trace on.
  addEventListener('pageshow', (e) => {
    if (e.persisted) { trace = load(); last = performance.now(); paint(); }
  });
  paint();
  save();

  /* ---------- mobile trace bar ---------- */

  const tbtn = document.querySelector('.tbar-btn');
  const sheet = document.getElementById('tbar-sheet');
  if (tbtn && sheet) {
    const hint = tbtn.querySelector('.tbar-hint');
    const setOpen = (open) => {
      sheet.hidden = !open;
      tbtn.setAttribute('aria-expanded', String(open));
      hint.textContent = open ? 'Close' : 'Sections';
    };
    tbtn.addEventListener('click', () => setOpen(sheet.hidden));
    sheet.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  }

  /* ---------- code blocks: language and copy ---------- */

  for (const block of document.querySelectorAll('.prose div.highlighter-rouge')) {
    const m = block.className.match(/language-([\w+#-]+)/);
    const lang = m ? m[1] : 'text';
    if (lang === 'mermaid') continue;
    // The bundled Martian Mono subset has no box-drawing glyphs, so ASCII
    // diagrams would mix two fonts and lose their alignment.
    if (/[\u2500-\u257f\u2190-\u21ff\u25a0-\u25ff]/.test(block.textContent)) block.classList.add('is-diagram');
    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = '<span class="code-lang"></span><button type="button" class="code-copy">copy</button>';
    head.querySelector('.code-lang').textContent = lang === 'plaintext' ? 'text' : lang;
    const btn = head.querySelector('.code-copy');
    btn.addEventListener('click', async () => {
      const code = block.querySelector('pre code') || block.querySelector('pre');
      try {
        await navigator.clipboard.writeText(code.innerText.replace(/\n$/, ''));
        btn.textContent = 'copied';
        btn.classList.add('is-done');
      } catch (_) {
        btn.textContent = 'press ctrl+c';
      }
      setTimeout(() => { btn.textContent = 'copy'; btn.classList.remove('is-done'); }, 1600);
    });
    block.prepend(head);
  }

  /* ---------- search: grep over the posts ---------- */

  const wrap = document.querySelector('[data-search]');
  if (!wrap) return;
  const input = wrap.querySelector('[data-search-input]');
  const list = wrap.querySelector('[data-search-hits]');
  const status = wrap.querySelector('[data-search-status]');
  const indexUrl = wrap.dataset.index;
  let index = null;
  let opener = null;

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mark = (text, words) => {
    let out = esc(text);
    for (const w of words) {
      const re = new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    }
    return out;
  };

  async function open() {
    opener = document.activeElement;
    wrap.hidden = false;
    input.focus();
    input.select();
    if (!index) {
      status.textContent = 'Reading the index…';
      try {
        // The index stores escaped HTML; decode it once so snippets read as text.
        const decode = (t) => new DOMParser().parseFromString(t || '', 'text/html').documentElement.textContent;
        index = (await (await fetch(indexUrl)).json()).map((p) => ({
          ...p, title: decode(p.title), content: decode(p.content).replace(/<[^>]+>/g, ' '), snippet: decode(p.snippet),
        }));
        status.textContent = `Type to search titles, tags and text in ${index.length} posts.`;
      } catch (_) {
        status.textContent = 'The search index did not load. Try again, or browse by category below.';
      }
    }
    run();
  }
  function close() {
    wrap.hidden = true;
    if (opener && opener.focus) opener.focus();
  }
  function run() {
    if (!index) return;
    const q = input.value.trim().toLowerCase();
    list.textContent = '';
    if (!q) { status.textContent = `Type to search titles, tags and text in ${index.length} posts.`; return; }
    const words = q.split(/\s+/).filter(Boolean);
    const hits = [];
    for (const p of index) {
      const hay = `${p.title} ${p.tags} ${p.categories} ${p.content}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) continue;
      const inTitle = words.filter((w) => p.title.toLowerCase().includes(w)).length;
      hits.push({ p, score: inTitle * 10 + (`${p.tags} ${p.categories}`.toLowerCase().includes(words[0]) ? 3 : 0) });
    }
    hits.sort((a, b) => b.score - a.score);
    status.textContent = `${hits.length} ${hits.length === 1 ? 'match' : 'matches'}`;
    for (const { p } of hits.slice(0, 20)) {
      const at = p.content.toLowerCase().indexOf(words[0]);
      const from = Math.max(at - 60, 0);
      const snip = at < 0 ? p.snippet : `${from ? '…' : ''}${p.content.slice(from, from + 180)}…`;
      const li = document.createElement('li');
      const date = new Date(p.date.replace(' ', 'T').replace(/ ([+-]\d\d)(\d\d)$/, '$1:$2'));
      li.innerHTML = `<a href="${esc(p.url)}"><span class="hit-title">${mark(p.title, words)}</span><span class="hit-meta">${esc(p.categories)}${isNaN(date) ? '' : `, ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}</span><span class="hit-snip">${mark(snip, words)}</span></a>`;
      list.append(li);
    }
  }

  document.querySelectorAll('[data-search-open]').forEach((b) => b.addEventListener('click', open));
  wrap.querySelector('[data-search-close]').addEventListener('click', close);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  input.addEventListener('input', run);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = list.querySelector('a');
      if (first) location.href = first.href;
    } else if (e.key === 'ArrowDown') {
      const first = list.querySelector('a');
      if (first) { e.preventDefault(); first.focus(); }
    }
  });
  list.addEventListener('keydown', (e) => {
    const links = [...list.querySelectorAll('a')];
    const i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' && i < links.length - 1) { e.preventDefault(); links[i + 1].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !wrap.hidden) { e.preventDefault(); close(); return; }
    const typing = e.target.closest('input, textarea, select, [contenteditable="true"]');
    if (e.key === '/' && !typing && wrap.hidden && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      open();
    }
  });
})();
