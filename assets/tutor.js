/* Study coach (#/tutor). Tier 1 (default): answers from the course text with citations, and quizzes you. No network, no model.
   Tier 3 (opt-in): your own API key, kept in this browser, sends only your question and the retrieved passages. */
(() => {
  'use strict';
  const SET = 'learnai-tutor-v1';
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const strip = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
  const STOP = new Set('a an the is are was were be to of in on and or for with what why how does do did it its this that i you me my can as at by from not if'.split(' '));
  const toks = t => (String(t).toLowerCase().match(/[a-z0-9]+/g) || []);
  const keys = t => toks(t).filter(w => !STOP.has(w) && w.length > 1);

  // one searchable document per lesson
  function buildIndex(courses) {
    const docs = [];
    courses.forEach(c => c.lessons.forEach(l => {
      const text = [l.goal, ...(l.sections || []).map(s => (s.h ? s.h + '. ' : '') + strip(s.html))].filter(Boolean).join(' ');
      docs.push({ course: c, lesson: l, title: l.title, text, words: keys(l.title + ' ' + text) });
    }));
    return docs;
  }
  const sentences = t => (t.match(/[^.!?]+[.!?]+/g) || [t]).map(s => s.trim()).filter(s => s.length > 25);
  // rank lessons by BM25 over lesson text (title words count double), then pick the best sentences inside the top lessons
  function answer(question, docs, n = 3) {
    const q = [...new Set(keys(question))]; if (!q.length) return [];
    const N = docs.length, avg = docs.reduce((a, d) => a + d.words.length, 0) / (N || 1) || 1, df = {};
    docs.forEach(d => new Set(d.words).forEach(w => { df[w] = (df[w] || 0) + 1; }));
    const ranked = docs.map(d => { const tf = {}; d.words.forEach(w => { tf[w] = (tf[w] || 0) + 1; }); const tt = new Set(keys(d.title));
      let s = 0; q.forEach(w => { if (!tf[w]) return; const idf = Math.log(1 + (N - df[w] + .5) / (df[w] + .5)); s += idf * tf[w] * 2.5 / (tf[w] + 1.5 * (.25 + .75 * d.words.length / avg)) * (tt.has(w) ? 2 : 1); });
      return { d, score: s }; }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, n);
    return ranked.map(({ d, score }) => ({ course: d.course, lesson: d.lesson, score,
      sentences: sentences(d.text).map(s => ({ s, hit: q.filter(w => keys(s).includes(w)).length })).filter(x => x.hit).sort((a, b) => b.hit - a.hit).slice(0, 2).map(x => x.s) }));
  }
  const settings = () => { try { return JSON.parse(localStorage.getItem(SET) || '{}') || {}; } catch (_) { return {}; } };
  const putSettings = s => { try { localStorage.setItem(SET, JSON.stringify(s)); } catch (_) {} };

  function buildPrompt(question, hits) {
    return 'You are a patient tutor. Answer the student using only the passages below. Give a hint first if they ask about code. If the passages do not contain the answer, say so.\n\n' +
      hits.map((h, i) => '[' + (i + 1) + '] ' + h.lesson.title + ': ' + h.sentences.join(' ')).join('\n') + '\n\nQuestion: ' + question;
  }
  async function askModel(s, prompt) {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': s.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: s.model || 'claude-haiku-5-5', max_tokens: 600, messages: [{ role: 'user', content: prompt }] }) });
    if (!r.ok) throw new Error('The model service returned ' + r.status + '. Check the key and model name.');
    const j = await r.json(); return (j.content || []).map(c => c.text || '').join('\n');
  }

  function render(app, api) {
    const docs = buildIndex(api.courses), s0 = settings();
    app.innerHTML = `<section class="container section-sm tutor-page"><nav class="crumbs"><a href="#/">Home</a> / <span>Study coach</span></nav><span class="kicker">Ask, then practise</span><h1 class="h1">Study coach</h1>
      <p class="lede">Ask a question and the coach finds the lessons that explain it, quoting the course text. Then it can quiz you. It works offline and sends nothing anywhere.</p>
      <form id="tq" class="tutor-ask"><input id="tq-in" placeholder="For example: what is overfitting?" aria-label="Your question" autocomplete="off"><button class="btn primary" type="submit">Ask</button></form>
      <div id="tq-out" aria-live="polite"></div>
      <h2 class="h2">Quiz me</h2><div class="tutor-quiz-pick"><select id="tz-c" aria-label="Course">${api.courses.filter(c => c.lessons.some(l => (l.quiz || []).length)).map(c => `<option value="${esc(c.id)}">${esc(c.short || c.title)}</option>`).join('')}</select><button class="btn" id="tz-go" type="button">Ask me a question</button></div><div id="tz-out" aria-live="polite"></div>
      <details class="tutor-adv"><summary>Optional: use your own AI key</summary>
        <p class="muted">Off by default. If you turn it on, the coach sends <b>only your question and the lesson passages it found</b> to the model service. Your key is stored in this browser (readable by anyone who uses this browser profile). Use a key with a spending limit, and never share a browser profile that holds it. Not tested against a live service in this build.</p>
        <label><input type="checkbox" id="ts-on"${s0.on ? ' checked' : ''}> Use my own model for answers</label>
        <label class="proj-f">API key<input id="ts-key" type="password" autocomplete="off" value="${esc(s0.key || '')}"></label><label class="proj-f">Model<input id="ts-model" value="${esc(s0.model || 'claude-haiku-5-5')}"></label><button class="btn sm" id="ts-clear" type="button">Remove key</button></details></section>`;
    const out = app.querySelector('#tq-out');
    app.querySelector('#tq').onsubmit = async e => { e.preventDefault(); const q = app.querySelector('#tq-in').value.trim(); if (!q) return;
      const hits = answer(q, docs);
      if (!hits.length) { out.innerHTML = '<p>I could not find that in the course text. Try other words, or browse the <a href="#/">courses</a>.</p>'; return; }
      out.innerHTML = hits.map(h => `<article class="tutor-hit"><h3><a href="${api.lessonURL(h.course, h.lesson)}">${esc(h.lesson.title)}</a> <small>${esc(h.course.short || h.course.title)}</small></h3>${h.sentences.length ? h.sentences.map(x => `<blockquote>${esc(x)}</blockquote>`).join('') : `<p>${esc(h.lesson.goal || '')}</p>`}</article>`).join('') + '<div id="tq-ai"></div>';
      const s = settings(); if (s.on && s.key) { const box = out.querySelector('#tq-ai'); box.textContent = 'Asking your model…'; try { box.innerHTML = '<h3>Model answer</h3><p>' + esc(await askModel(s, buildPrompt(q, hits))).replace(/\n/g, '<br>') + '</p>'; } catch (err) { box.textContent = err.message; } } };
    const save = () => putSettings({ on: app.querySelector('#ts-on').checked, key: app.querySelector('#ts-key').value.trim(), model: app.querySelector('#ts-model').value.trim() });
    ['ts-on', 'ts-key', 'ts-model'].forEach(id => app.querySelector('#' + id).addEventListener('change', save));
    app.querySelector('#ts-clear').onclick = () => { localStorage.removeItem(SET); app.querySelector('#ts-key').value = ''; app.querySelector('#ts-on').checked = false; };
    app.querySelector('#tz-go').onclick = () => {
      const c = api.courses.find(x => x.id === app.querySelector('#tz-c').value); const pool = []; c.lessons.forEach(l => (l.quiz || []).forEach((q, i) => pool.push({ l, q, i })));
      const it = pool[Math.floor(Math.random() * pool.length)], z = app.querySelector('#tz-out');
      z.innerHTML = `<div class="tutor-q"><p><b>${esc(it.q.q)}</b></p>${it.q.options.map((o, i) => `<button type="button" class="tutor-opt" data-i="${i}">${esc(o)}</button>`).join('')}<div id="tz-fb"></div></div>`;
      z.onclick = e => { const b = e.target.closest('.tutor-opt'); if (!b) return; const ok = +b.dataset.i === it.q.correct; z.querySelectorAll('.tutor-opt').forEach(x => { x.disabled = true; if (+x.dataset.i === it.q.correct) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong'); z.querySelector('#tz-fb').innerHTML = `<p>${ok ? 'Correct.' : 'Not quite.'} ${esc(it.q.why || '')}</p><p><a href="${api.lessonURL(c, it.l)}">Review: ${esc(it.l.title)}</a></p>`; };
    };
  }
  window.StudyCoach = { render, buildIndex, answer, buildPrompt, strip };
})();
