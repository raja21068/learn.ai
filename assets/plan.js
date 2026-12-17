/* Study plan (#/plan): pick a goal and weekly hours, get a dated course sequence built from real lesson minutes.
   Stored only in this browser (localStorage 'learnai-plan-v1'). Pure helpers are exposed for tests. */
(() => {
  'use strict';
  const KEY = 'learnai-plan-v1';
  const GOALS = [
    { id: 'zero',     label: 'Learn AI from zero',            targets: ['python', 'machine-learning', 'ai-foundations'] },
    { id: 'aieng',    label: 'Become an AI engineer',         targets: ['python', 'machine-learning', 'prompt-engineering', 'deep-learning', 'llm-engineering', 'ai-agents'] },
    { id: 'mleng',    label: 'Become a machine-learning engineer', targets: ['python', 'machine-learning', 'deep-learning', 'statistical-learning'] },
    { id: 'apps',     label: 'Build AI applications',         targets: ['python', 'prompt-engineering', 'llm-engineering', 'ai-agents'] },
    { id: 'research', label: 'Become an AI researcher',       targets: ['python', 'statistical-learning', 'machine-learning', 'deep-learning', 'llm-engineering', 'ai-agents'] }
  ];
  const TRACKS = [
    { id: 'foundation', label: 'Foundation track', sub: 'Beginner', courses: ['python', 'machine-learning', 'ai-foundations'] },
    { id: 'core',       label: 'Core track',       sub: 'Intermediate', courses: ['prompt-engineering', 'deep-learning', 'statistical-learning'] },
    { id: 'advanced',   label: 'Advanced track',   sub: 'Advanced', courses: ['llm-engineering', 'ai-agents'] }
  ];
  const HOURS = [2, 4, 6, 10, 15];
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // add every prerequisite first (depth-first), keep the order the goal lists, no duplicates
  function order(targets, prereqOf, known) {
    const out = [], seen = new Set();
    const visit = id => { if (seen.has(id) || !known(id)) return; seen.add(id); (prereqOf(id) || []).forEach(visit); out.push(id); };
    targets.forEach(visit); return out;
  }
  // schedule courses back to back at hoursPerWeek; remaining minutes only (finished lessons cost nothing)
  function schedule(items, hoursPerWeek, startMs) {
    const perWeek = Math.max(1, hoursPerWeek) * 60; let t = 0;
    return items.map(it => {
      const s = t, e = t + it.remainingMin; t = e;
      const w0 = Math.floor(s / perWeek) + 1, w1 = Math.max(w0, Math.ceil(e / perWeek));
      return Object.assign({}, it, { weekFrom: it.remainingMin ? w0 : 0, weekTo: it.remainingMin ? w1 : 0,
        startDate: startMs + (s / perWeek) * 7 * 864e5, endDate: startMs + (e / perWeek) * 7 * 864e5 });
    }).concat([{ total: Math.ceil(t / perWeek), totalMin: t }]);
  }
  const weeksFor = (min, hrs) => Math.max(1, Math.ceil(min / (Math.max(1, hrs) * 60)));

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { return null; } };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_) {} };
  const fmtDate = ms => new Date(ms).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const fmtH = m => m >= 60 ? (Math.round(m / 6) / 10) + ' h' : m + ' min';

  function render(app, api) {
    const meta = (window.COURSE_META && window.COURSE_META.courses) || {};
    const known = id => !!api.getCourse(id);
    let st = load() || { goal: null, hours: 4, start: Date.now() };
    const info = id => { const c = api.getCourse(id); const total = api.minutes(c);
      const doneMin = c.lessons.reduce((a, l) => a + (api.isDone(c, l) ? (l.minutes || 5) : 0), 0);
      return { id, title: c.short || c.title, lessons: c.lessons.length, done: api.countDone(c), totalMin: total, remainingMin: total - doneMin, url: api.courseURL(c),
        next: (c.lessons.find(l => !api.isDone(c, l)) || c.lessons[0]), course: c }; };

    const tracks = TRACKS.map(t => { const its = t.courses.filter(known).map(info); const min = its.reduce((a, i) => a + i.remainingMin, 0);
      return `<article class="plan-track plan-track-${t.id}"><h3>${esc(t.label)}</h3><p class="plan-sub">${esc(t.sub)}</p><ul>${its.map(i => `<li><a href="${i.url}">${esc(i.title)}</a> <span>${fmtH(i.totalMin)}</span></li>`).join('')}</ul>
        <p class="plan-total">About <b>${weeksFor(min, st.hours)} weeks</b> at ${st.hours} h a week</p></article>`; }).join('');

    let planHtml = '<p class="plan-empty">Choose a goal to see your plan.</p>';
    const goal = GOALS.find(g => g.id === st.goal);
    if (goal) {
      const ids = order(goal.targets, id => (meta[id] && meta[id].prereq) || [], known);
      const sched = schedule(ids.map(info), st.hours, st.start); const sum = sched.pop();
      const end = st.start + sum.total * 7 * 864e5;
      planHtml = `<div class="plan-sum"><b>${sum.total ? sum.total + ' weeks' : 'Done'}</b>${sum.total ? ` · finish around <b>${fmtDate(end)}</b> · ${fmtH(sum.totalMin)} of study left` : ''}</div>
        <ol class="plan-list">${sched.map(i => `<li class="${i.remainingMin ? '' : 'is-done'}"><div><a href="${i.url}"><b>${esc(i.title)}</b></a><span>${i.done}/${i.lessons} lessons · ${fmtH(i.remainingMin)} left</span></div>
          <div class="plan-when">${i.remainingMin ? `Week ${i.weekFrom}${i.weekTo > i.weekFrom ? '–' + i.weekTo : ''}<small>${fmtDate(i.startDate)} → ${fmtDate(i.endDate)}</small>` : 'Complete ✓'}</div>
          <a class="btn" href="${i.remainingMin ? api.lessonURL(i.course, i.next) : i.url}">${i.remainingMin ? (i.done ? 'Continue' : 'Start') : 'Review'}</a></li>`).join('')}</ol>`;
    }
    app.innerHTML = `<section class="container section-sm plan-page"><nav class="crumbs"><a href="#/">Home</a> / <span>My plan</span></nav>
      <span class="kicker">Your study plan</span><h1 class="h1">What do you want to become?</h1>
      <p class="lede">Pick a goal and how many hours you can study each week. The plan orders courses so prerequisites come first and counts only the lessons you have not finished. It is saved in this browser.</p>
      <div class="plan-goals" role="radiogroup" aria-label="Goal">${GOALS.map(g => `<button type="button" role="radio" aria-checked="${g.id === st.goal}" class="plan-goal${g.id === st.goal ? ' on' : ''}" data-goal="${g.id}">${esc(g.label)}</button>`).join('')}</div>
      <label class="plan-hours">Hours per week <select aria-label="Hours per week">${HOURS.map(h => `<option value="${h}"${h === st.hours ? ' selected' : ''}>${h} hours</option>`).join('')}</select></label>
      <div class="plan-body">${planHtml}</div>
      <h2 class="h2" style="margin-top:36px">Three tracks</h2><div class="plan-tracks">${tracks}</div>
      ${goal ? '<p><button type="button" class="linklike" data-reset>Clear my plan</button></p>' : ''}</section>`;
    app.onclick = e => {
      const g = e.target.closest('[data-goal]'); if (g) { st.goal = g.dataset.goal; if (!st.start) st.start = Date.now(); save(st); render(app, api); return; }
      if (e.target.closest('[data-reset]')) { localStorage.removeItem(KEY); render(app, api); }
    };
    app.onchange = e => { if (e.target.matches('.plan-hours select')) { st.hours = +e.target.value; save(st); render(app, api); } };
  }
  const summary = () => { const s = load(); const g = s && GOALS.find(x => x.id === s.goal); return g ? { goal: g.label, hours: s.hours } : null; };
  window.StudyPlan = { render, order, schedule, weeksFor, GOALS, TRACKS, summary };
})();
