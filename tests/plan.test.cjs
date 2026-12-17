const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..'); let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const win = { COURSE_META: null }; const store = {};
vm.runInContext('1', vm.createContext({}));
const ctx = vm.createContext({ window: win, localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } } });
vm.runInContext(fs.readFileSync(path.join(root, 'assets/course-meta.js'), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'assets/plan.js'), 'utf8'), ctx);
const P = win.StudyPlan, meta = win.COURSE_META.courses, known = id => !!meta[id];
// prerequisites come before the course that needs them, no duplicates
for (const g of P.GOALS) {
  const o = P.order(g.targets, id => meta[id].prereq, known);
  ok(new Set(o).size === o.length, g.id + ' no duplicates');
  o.forEach((id, i) => meta[id].prereq.forEach(p => ok(o.indexOf(p) >= 0 && o.indexOf(p) < i, g.id + ': ' + p + ' before ' + id)));
  g.targets.forEach(t => ok(o.includes(t), g.id + ' keeps target ' + t));
}
ok(P.order(['llm-engineering'], id => meta[id].prereq, known).join() === 'prompt-engineering,python,machine-learning,deep-learning,llm-engineering', 'llm path pulls in prereqs in order');
// schedule: 120 min at 2 h/week = exactly week 1; 121 min spills to week 2; finished courses cost 0
const s = P.schedule([{ remainingMin: 120 }, { remainingMin: 1 }, { remainingMin: 0 }], 2, 0); const sum = s.pop();
ok(s[0].weekFrom === 1 && s[0].weekTo === 1, '120 min fits week 1');
ok(s[1].weekFrom === 2 && s[1].weekTo === 2, 'next course starts week 2');
ok(s[2].weekFrom === 0, 'finished course has no weeks');
ok(sum.total === 2 && sum.totalMin === 121, 'total weeks and minutes');
ok(P.weeksFor(600, 10) === 1 && P.weeksFor(601, 10) === 2 && P.weeksFor(0, 4) === 1, 'weeksFor rounds up, min 1');
// goal and hours persist, and clear
ok(P.summary() === null, 'no plan at first');
console.log(fails ? 'FAILED ' + fails : 'PASS plan'); process.exit(fails ? 1 : 0);
