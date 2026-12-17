// Phase 0+1: build output (course pages, sitemap, robots, service worker) and backup round-trip.
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process'), assert = require('assert');
const root = path.resolve(__dirname, '..');
cp.execFileSync(process.execPath, [path.join(root, 'tools', 'build.cjs')], { stdio: 'pipe' });
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };

const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
ok(locs.length >= 15, 'sitemap lists home + courses (' + locs.length + ')');
ok(new Set(locs).size === locs.length, 'sitemap has no duplicates');
for (const u of locs.slice(1)) {
  const id = u.split('/course/')[1].replace('/', '');
  const f = path.join(root, 'course', id, 'index.html'); ok(fs.existsSync(f), 'page for ' + id); if (!fs.existsSync(f)) continue;
  const h = fs.readFileSync(f, 'utf8');
  ok(/<title>[^<]+free course/.test(h), id + ' has own title');
  ok(h.includes('rel="canonical" href="' + u + '"'), id + ' canonical');
  ok(/"@type":"Course"/.test(h), id + ' JSON-LD Course');
  ok(h.includes('../../assets/app.js'), id + ' asset paths relative');
  ok(h.includes("#/course/" + id), id + ' hands over to app');
  ok(/<noscript>[\s\S]*<ol>/.test(h), id + ' has crawlable lesson list');
}
ok(/Sitemap: https:\/\/raja21068/.test(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8')), 'robots points at sitemap');

const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
ok(!/__VERSION__|__SHELL__/.test(sw), 'sw placeholders filled');
const shell = JSON.parse(sw.match(/const SHELL_FILES = (\[.*\]);/)[1]);
for (const f of shell) if (f !== './') ok(fs.existsSync(path.join(root, f)), 'sw shell file exists: ' + f);
ok(shell.includes('assets/offline.js') && shell.includes('assets/app.js'), 'shell holds app code');
const man = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
for (const i of man.icons) ok(fs.existsSync(path.join(root, i.src)), 'manifest icon ' + i.src);

// backup round trip with a fake browser
const store = {}; const ls = { get length() { return Object.keys(store).length; }, key: i => Object.keys(store)[i], getItem: k => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
const win = { addEventListener() {}, navigator: {} }; const ctx = vm.createContext({ window: win, localStorage: ls, document: { readyState: 'complete', querySelector: () => null, addEventListener() {}, documentElement: { classList: { toggle() {} } } }, navigator: { onLine: true }, location: { protocol: 'file:' }, Blob: function () {}, URL: {}, setTimeout });
vm.runInContext(fs.readFileSync(path.join(root, 'assets/offline.js'), 'utf8'), ctx);
ls.setItem('learnai-progress-v2', '{"done":{"a":1}}'); ls.setItem('learnai-evidence-v1', '[1]'); ls.setItem('other-site-key', 'x');
const snap = win.LearnAIBackup.snapshot();
ok(Object.keys(snap.data).length === 2 && !('other-site-key' in snap.data), 'backup only includes learn/ai keys');
Object.keys(store).forEach(k => delete store[k]);
ok(win.LearnAIBackup.restore(JSON.parse(JSON.stringify(snap)), 'overwrite') === 2 && store['learnai-progress-v2'] === '{"done":{"a":1}}', 'restore brings progress back');
let threw = false; try { win.LearnAIBackup.restore({ app: 'x', data: {} }); } catch (_) { threw = true; } ok(threw, 'restore rejects foreign files');
store['learnai-x'] = 'keep'; win.LearnAIBackup.restore({ app: 'learn-ai', data: { 'learnai-x': 'new', 'evil': 'y' } }, 'merge'); ok(store['learnai-x'] === 'keep' && !('evil' in store), 'merge keeps existing and ignores foreign keys');
console.log(fails ? 'FAILED ' + fails : 'PASS offline-build');
process.exit(fails ? 1 : 0);
