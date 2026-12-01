/*
 * A tiny runtime for the dashboard page.
 * It loads the data, keeps the filters (and mirrors them in the URL so a view can be shared),
 * works out the derived tables ("calcs") and redraws every chart when a filter or the width changes.
 */
(function () {
  const DEFAULTS = {
    pmin: 0,
    pmax: 400,
    nb: '',
    rt: '',
    host: '',
    segs: ['Solo Travellers', 'Couples / Honeymoon', 'Groups / Family / Friends', 'Other']
  };
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ---------- filters, read from and written to the URL ----------
  function readUrl() {
    const p = clone(DEFAULTS);
    const q = new URLSearchParams(location.search);
    if (q.has('pmin')) p.pmin = Math.max(0, Math.min(400, Number(q.get('pmin')) || 0));
    if (q.has('pmax')) p.pmax = Math.max(0, Math.min(400, Number(q.get('pmax')) || 400));
    for (const k of ['nb', 'rt', 'host']) if (q.has(k)) p[k] = q.get(k);
    if (q.has('segs')) p.segs = q.get('segs') === '' ? [] : q.get('segs').split('|').filter((s) => DEFAULTS.segs.includes(s));
    return p;
  }
  function writeUrl(p) {
    const q = new URLSearchParams();
    for (const k of Object.keys(DEFAULTS)) {
      const v = p[k], d = DEFAULTS[k];
      if (JSON.stringify(v) === JSON.stringify(d)) continue;
      q.set(k, Array.isArray(v) ? v.join('|') : String(v));
    }
    const s = q.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
  }
  let params = readUrl();

  // ---------- data ----------
  const sources = {listings: {status: 'loading', data: []}, districts: {status: 'loading', data: null}};
  function unpackListings(json) {
    const {columns, categories, rows} = json;
    return rows.map((row) => {
      const o = {};
      columns.forEach((c, i) => { o[c] = categories[c] ? categories[c][row[i]] : row[i]; });
      return o;
    });
  }

  // ---------- calcs, drawings and listeners ----------
  const calcs = [], cache = {}, draws = [], onDatas = [], made = new WeakMap();
  function compute() {
    const ready = Object.values(sources).every((s) => s.status === 'ok');
    for (const c of calcs) {
      if (!ready) { cache[c.id] = {status: Object.values(sources).some((s) => s.status === 'error') ? 'error' : 'loading', data: []}; continue; }
      try {
        cache[c.id] = {status: 'ok', data: c.fn(...c.inputs.map((i) => (sources[i] ? sources[i].data : cache[i].data)))};
      } catch (e) {
        console.error('calc ' + c.id, e);
        cache[c.id] = {status: 'error', data: []};
      }
    }
  }
  function callDraw(fn, el) {
    if (typeof fn === 'function') return fn(el);
    if (!made.has(el)) { el.replaceChildren(); made.set(el, fn.mount ? fn.mount(el) : undefined); }
    if (fn.update) fn.update(el, made.get(el));
  }
  function runDraws(only) {
    for (const [name, fn] of draws) {
      if (only && name !== only) continue;
      document.querySelectorAll('[data-draw="' + name + '"]').forEach((el) => {
        try { callDraw(fn, el); } catch (e) { console.error('draw ' + name, e); }
      });
    }
  }
  function run() {
    compute();
    onDatas.forEach((f) => { try { f(); } catch (e) { console.error('onData', e); } });
    runDraws();
  }

  window.dash = {
    calc(id, o) { calcs.push({id, inputs: o.inputs, fn: o.fn}); },
    data(id) {
      if (sources[id]) return sources[id];
      return cache[id] || {status: 'loading', data: []};
    },
    params() { return params; },
    setParams(o) { params = Object.assign({}, params, o); writeUrl(params); run(); },
    resetParams() { params = clone(DEFAULTS); writeUrl(params); run(); },
    onData(fn) { onDatas.push(fn); },
    draw(name, fn) { if (fn) draws.push([name, fn]); else runDraws(name); }
  };

  // redraw when the page width changes, not its height
  let lastW = 0, t = 0;
  new ResizeObserver((entries) => {
    const w = Math.round(entries[0].contentRect.width);
    if (w === lastW) return;
    lastW = w;
    clearTimeout(t);
    t = setTimeout(run, 80);
  }).observe(document.documentElement);

  // back and forward restore the filters from the URL
  window.addEventListener('popstate', () => { params = readUrl(); run(); });

  async function load() {
    const get = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); };
    try {
      const [l, d] = await Promise.all([get('data/listings.json'), get('data/districts.json')]);
      sources.listings = {status: 'ok', data: unpackListings(l)};
      sources.districts = {status: 'ok', data: d};
    } catch (e) {
      console.error(e);
      sources.listings = {status: 'error', data: []};
      sources.districts = {status: 'error', data: null};
    }
    run();
  }

  // the page's scripts register their calcs and drawings first, then everything runs
  document.addEventListener('DOMContentLoaded', () => { run(); load(); });
})();
