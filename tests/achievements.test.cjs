const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..'); let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
class Storage { constructor() { this.m = {}; } getItem(k) { return k in this.m ? this.m[k] : null; } setItem(k, v) { this.m[k] = String(v); } }
const win = {}; win.localStorage = new Storage();
const ctx = vm.createContext({ window: win, Storage, localStorage: win.localStorage, crypto: undefined, TextEncoder });
vm.runInContext(fs.readFileSync(path.join(root, 'assets/achievements.js'), 'utf8'), ctx);
const A = win.Achievements;
const days = ds => Object.fromEntries(ds.map(d => [d, 1]));
// streak rules
ok(A.streak(days(['2026-12-15', '2026-12-16', '2026-12-17']), '2026-12-17') === 3, 'three days ending today');
ok(A.streak(days(['2026-12-15', '2026-12-16']), '2026-12-17') === 2, 'yesterday still keeps the streak open');
ok(A.streak(days(['2026-12-14', '2026-12-15']), '2026-12-17') === 0, 'a missed day breaks the streak');
ok(A.streak({}, '2026-12-17') === 0, 'empty is zero');
ok(A.streak(days(['2026-12-30', '2026-12-31', '2027-01-01']), '2027-01-01') === 3, 'streak crosses the new year');
ok(A.bestStreak(days(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-10', '2026-12-11'])) === 3, 'best streak');
ok(A.weekActive(days(['2026-12-17', '2026-12-12', '2026-12-10']), '2026-12-17') === 2, 'week counts only last 7 days');
// badges only from real numbers
const st = [{ done: 4, total: 4 }, { done: 6, total: 18 }];
const s = A.summary(days(['2026-12-17']), st, '2026-12-17');
ok(s.lessons === 10 && s.coursesDone === 1 && s.streakNow === 1, 'summary numbers');
const e = A.earned(s); ok(e.includes('first') && e.includes('ten') && e.includes('course') && !e.includes('fifty') && !e.includes('streak3'), 'badges earned: ' + e);
ok(A.earned(A.summary({}, [{ done: 0, total: 5 }], '2026-12-17')).length === 0, 'nothing earned at zero');
// logging: counts a day only when a watched value changes
const ls = win.localStorage, today = A.dayStr();
ls.setItem('learnai-progress-v2', '{"done":{}}'); ok(A.read()[today] === 1, 'change logs today');
ls.setItem('learnai-progress-v2', '{"done":{}}'); ok(A.read()[today] === 1, 'same value logs nothing');
ls.setItem('learnai-theme', 'dark'); ok(A.read()[today] === 1, 'theme change is not study');
ls.setItem('learnai-progress-v2', '{"done":{"a":true}}'); ok(A.read()[today] === 2, 'real change logs again');
win.__learnaiNoLog = true; ls.setItem('learnai-progress-v2', '{"done":{"b":true}}'); win.__learnaiNoLog = false; ok(A.read()[today] === 2, 'restore is not counted as study');
console.log(fails ? 'FAILED ' + fails : 'PASS achievements'); process.exit(fails ? 1 : 0);
