// Loads every course data script in a stub browser so build tools can read titles, lessons and minutes.
const fs = require('fs'), vm = require('vm'), path = require('path');
module.exports = function loadCourses(root) {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const srcs = [...html.matchAll(/<script src="(assets\/[^"]+)"><\/script>/g)].map(m => m[1]).filter(s => !/\/app\.js$/.test(s));
  const noop = () => {};
  const el = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : (k === 'style' || k === 'dataset' || k === 'classList') ? new Proxy({}, { get: () => noop, set: () => true }) : el(), apply: () => el(), set: () => true });
  const win = {};
  const ctx = vm.createContext(Object.assign(win, { window: win, self: win, console, setTimeout, clearTimeout, requestAnimationFrame: noop,
    document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: () => el(), addEventListener: noop, body: el(), documentElement: el(), readyState: 'loading', head: el() },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, navigator: { userAgent: 'node' }, location: { hash: '', href: '' },
    addEventListener: noop, matchMedia: () => ({ matches: false, addEventListener: noop }), fetch: () => Promise.reject(new Error('offline')) }));
  for (const s of srcs) { try { vm.runInContext(fs.readFileSync(path.join(root, s), 'utf8'), ctx, { filename: s }); } catch (e) { /* data-only scan: ignore UI scripts */ } }
  const out = [];
  for (const c of (win.ALC_DATA && win.ALC_DATA.courses) || []) out.push(c);
  for (const k of Object.keys(win).filter(k => /_COURSE$/.test(k))) out.push(win[k]);
  const seen = new Set();
  return out.filter(c => c && c.id && Array.isArray(c.lessons) && !seen.has(c.id) && seen.add(c.id));
};
