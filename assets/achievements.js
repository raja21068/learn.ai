/* Streaks, badges and completion records, all derived from real changes to saved progress.
   Opening a page earns nothing: a day counts only when a progress key actually changed that day.
   Everything stays in this browser (localStorage 'learnai-activity-v1'). */
(() => {
  'use strict';
  const ACT = 'learnai-activity-v1', NAME = 'learnai-name-v1';
  const WATCH = new Set(['learnai-progress-v2', 'learnai-practice-v1', 'learnai-evidence-v1', 'learnai-mastery-v1', 'learnai-confidence-v1', 'learnai-predict-v1', 'learnai-learning-v1', 'free-ai-learning-center-completed-v1']);
  const dayStr = d => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return dayStr(new Date(y, m - 1, d + n)); };
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---- pure helpers (tested) ----
  // current streak: consecutive active days ending today, or yesterday (so today is still open)
  function streak(days, today) {
    let cur = days[today] ? today : addDays(today, -1), n = 0;
    while (days[cur]) { n++; cur = addDays(cur, -1); } return n;
  }
  function bestStreak(days) {
    const ks = Object.keys(days).filter(k => days[k]).sort(); let best = 0, run = 0, prev = null;
    ks.forEach(k => { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; }); return best;
  }
  function weekActive(days, today) { // days active in the 7 days ending today
    let n = 0; for (let i = 0; i < 7; i++) if (days[addDays(today, -i)]) n++; return n;
  }
  const BADGES = [
    { id: 'first',   title: 'First step',       how: 'Finish 1 lesson',          test: s => s.lessons >= 1 },
    { id: 'ten',     title: 'Getting going',    how: 'Finish 10 lessons',        test: s => s.lessons >= 10 },
    { id: 'fifty',   title: 'Committed',        how: 'Finish 50 lessons',        test: s => s.lessons >= 50 },
    { id: 'course',  title: 'Course complete',  how: 'Finish every lesson of one course', test: s => s.coursesDone >= 1 },
    { id: 'three',   title: 'Three courses',    how: 'Complete 3 courses',       test: s => s.coursesDone >= 3 },
    { id: 'streak3', title: '3-day streak',     how: 'Study 3 days in a row',    test: s => s.best >= 3 },
    { id: 'streak7', title: '7-day streak',     how: 'Study 7 days in a row',    test: s => s.best >= 7 },
    { id: 'days30',  title: '30 study days',    how: 'Study on 30 different days', test: s => s.activeDays >= 30 }
  ];
  const earned = s => BADGES.filter(b => b.test(s)).map(b => b.id);
  const summary = (days, courseStats, today) => ({
    lessons: courseStats.reduce((a, c) => a + c.done, 0), coursesDone: courseStats.filter(c => c.total && c.done >= c.total).length,
    streakNow: streak(days, today), best: bestStreak(days), week: weekActive(days, today), activeDays: Object.keys(days).filter(k => days[k]).length });

  // ---- activity log: records a day only when a watched key's value changes ----
  const read = () => { try { return JSON.parse(localStorage.getItem(ACT) || '{}') || {}; } catch (_) { return {}; } };
  const origSet = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    try { if (this === window.localStorage && WATCH.has(k) && !window.__learnaiNoLog && this.getItem(k) !== String(v)) { const d = read(), t = dayStr(); d[t] = (d[t] || 0) + 1; origSet.call(this, ACT, JSON.stringify(d)); } } catch (_) {}
    return origSet.apply(this, arguments);
  };

  // ---- pages ----
  const css = 'ach-grid';
  function achievementsPage(app, api) {
    const days = read(), today = dayStr();
    const stats = api.courses.map(c => ({ id: c.id, title: c.short || c.title, done: api.countDone(c), total: c.lessons.length }));
    const s = summary(days, stats, today), got = new Set(earned(s));
    const goal = +(localStorage.getItem('learnai-weekly-goal-v1') || 3);
    const dots = Array.from({ length: 14 }, (_, i) => { const d = addDays(today, i - 13); return `<i class="${days[d] ? 'on' : ''}" title="${d}${days[d] ? ' · active' : ''}"></i>`; }).join('');
    const finished = stats.filter(c => c.total && c.done >= c.total);
    app.innerHTML = `<section class="container section-sm ach-page"><nav class="crumbs"><a href="#/">Home</a> / <span>Achievements</span></nav>
      <span class="kicker">Your progress</span><h1 class="h1">Streaks and badges</h1>
      <p class="lede">A day counts when your saved progress changes: finishing a lesson, answering a check, doing a review. Opening a page earns nothing. Everything is stored in this browser.</p>
      <div class="ach-stats"><div><b>${s.streakNow}</b><span>day streak</span></div><div><b>${s.best}</b><span>best streak</span></div><div><b>${s.lessons}</b><span>lessons done</span></div><div><b>${s.coursesDone}</b><span>courses done</span></div></div>
      <h2 class="h2">Last 14 days</h2><div class="ach-dots" aria-label="Activity in the last 14 days">${dots}</div>
      <p class="ach-goal">Weekly goal: <label><select id="wk-goal" aria-label="Days per week">${[2, 3, 4, 5, 7].map(n => `<option value="${n}"${n === goal ? ' selected' : ''}>${n} days</option>`).join('')}</select></label> · this week <b>${s.week}/${goal}</b> ${s.week >= goal ? '✓ goal met' : ''}</p>
      <h2 class="h2">Badges</h2><div class="${css}">${BADGES.map(b => `<div class="ach-badge${got.has(b.id) ? ' on' : ''}"><b>${esc(b.title)}</b><span>${esc(b.how)}</span><em>${got.has(b.id) ? 'Earned' : 'Locked'}</em></div>`).join('')}</div>
      <h2 class="h2">Completion records</h2>${finished.length ? `<ul class="ach-records">${finished.map(c => `<li><span>${esc(c.title)}</span><a class="btn" href="#/record/${esc(c.id)}">Open record</a></li>`).join('')}</ul>` : '<p class="muted">Finish every lesson of a course to get a printable record.</p>'}
      </section>`;
    app.onchange = e => { if (e.target.id === 'wk-goal') { origSet.call(localStorage, 'learnai-weekly-goal-v1', e.target.value); achievementsPage(app, api); } };
  }
  async function digest(text) {
    try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16); } catch (_) { return 'unavailable'; }
  }
  function recordPage(app, api, id) {
    const c = api.courses.find(x => x.id === id); if (!c) { app.innerHTML = '<section class="container section-sm"><p>Course not found.</p></section>'; return; }
    const done = api.countDone(c), full = done >= c.lessons.length;
    const name = localStorage.getItem(NAME) || '';
    app.innerHTML = `<section class="container section-sm record-page"><nav class="crumbs no-print"><a href="#/achievements">Achievements</a> / <span>Record</span></nav>
      <div class="record-card"><p class="kicker">learn/ai · completion record</p><h1>${esc(c.title)}</h1>
      ${full ? `<p class="record-name"><input id="rec-name" value="${esc(name)}" placeholder="Your name" aria-label="Your name"></p>
      <p>completed <b>${done} of ${c.lessons.length}</b> lessons on <b>${new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</b>.</p>
      <p class="record-hash">Reference <code id="rec-hash">…</code></p>
      <p class="record-note">This is a self-study record kept in your own browser. There is no server, so nobody can verify it, and it is not a certificate from any institution.</p>` : `<p>You have finished ${done} of ${c.lessons.length} lessons. Finish all lessons to unlock this record.</p>`}
      </div><p class="no-print">${full ? '<button class="btn" id="rec-print" type="button">Print or save as PDF</button>' : ''}</p></section>`;
    if (!full) return;
    const upd = async () => { const nm = document.getElementById('rec-name').value; origSet.call(localStorage, NAME, nm);
      document.getElementById('rec-hash').textContent = await digest(['learn-ai', c.id, done, nm, dayStr()].join('|')); };
    document.getElementById('rec-name').oninput = upd; document.getElementById('rec-print').onclick = () => window.print(); upd();
  }
  window.Achievements = { streak, bestStreak, weekActive, summary, earned, BADGES, dayStr, addDays, achievementsPage, recordPage, read };
})();
