/* Projects and portfolio (#/projects, #/projects/<id>, #/portfolio). State is local; the portfolio exports as one HTML file. */
(() => {
  'use strict';
  const KEY = 'learnai-projects-v1', NAME = 'learnai-name-v1';
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const all = () => window.PROJECTS || [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) { return {}; } };
  const write = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_) {} };
  const blank = p => ({ steps: p.steps.map(() => false), rubric: p.rubric.map(() => false), notes: '', link: '', learned: '', done: null });
  const get = (s, p) => { const x = s[p.id] || blank(p); x.steps = p.steps.map((_, i) => !!x.steps[i]); x.rubric = p.rubric.map((_, i) => !!x.rubric[i]); return x; };
  const progress = (p, x) => ({ steps: x.steps.filter(Boolean).length, rubric: x.rubric.filter(Boolean).length });
  const isFinished = (p, x) => { const g = progress(p, x); return g.steps === p.steps.length && g.rubric === p.rubric.length && x.learned.trim().length >= 20; };
  const safeLink = u => { try { const t = new URL(u); return t.protocol === 'https:' || t.protocol === 'http:' ? t.href : ''; } catch (_) { return ''; } };

  function listPage(app) {
    const s = read();
    app.innerHTML = `<section class="container section-sm proj-page"><nav class="crumbs"><a href="#/">Home</a> / <span>Projects</span></nav><span class="kicker">Build something real</span><h1 class="h1">Projects</h1>
      <p class="lede">Each project has objectives, steps, a rubric you score yourself, and a showcase. Finished projects go into a portfolio you can export. Progress is saved in this browser.</p>
      <div class="proj-grid">${all().map(p => { const x = get(s, p), g = progress(p, x), fin = isFinished(p, x);
        return `<a class="proj-card${fin ? ' fin' : ''}" href="#/projects/${p.id}"><span class="proj-lvl">${esc(p.level)} · about ${p.hours} h</span><h3>${esc(p.title)}</h3><p>${esc(p.goal)}</p><span class="proj-prog">${fin ? 'Finished ✓' : g.steps + '/' + p.steps.length + ' steps'}</span></a>`; }).join('')}</div>
      <p><a class="btn" href="#/portfolio">View my portfolio</a></p></section>`;
  }
  function projectPage(app, id, courseURL) {
    const p = all().find(q => q.id === id); if (!p) { app.innerHTML = '<section class="container section-sm"><p>Project not found.</p></section>'; return; }
    const s = read(), x = get(s, p), save = () => { x.done = isFinished(p, x) ? (x.done || new Date().toISOString()) : null; s[p.id] = x; write(s); };
    const g = progress(p, x);
    app.innerHTML = `<section class="container section-sm proj-page"><nav class="crumbs"><a href="#/">Home</a> / <a href="#/projects">Projects</a> / <span>${esc(p.title)}</span></nav>
      <span class="kicker">${esc(p.level)} · about ${p.hours} h${courseURL ? ` · <a href="${courseURL}">related course</a>` : ''}</span><h1 class="h1">${esc(p.title)}</h1><p class="lede">${esc(p.goal)}</p>
      <h2 class="h2">Objectives</h2><ul>${p.objectives.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
      <h2 class="h2">Steps <small id="pg-steps">${g.steps}/${p.steps.length}</small></h2><ol class="proj-steps">${p.steps.map((st, i) => `<li><label><input type="checkbox" data-step="${i}"${x.steps[i] ? ' checked' : ''}> <b>${esc(st[0])}</b></label><p>${esc(st[1])}</p></li>`).join('')}</ol>
      <h2 class="h2">Evaluation rubric <small id="pg-rub">${g.rubric}/${p.rubric.length}</small></h2><p class="muted">Score yourself honestly. Tick an item only when you can show evidence for it.</p><ul class="proj-rubric">${p.rubric.map((r, i) => `<li><label><input type="checkbox" data-rub="${i}"${x.rubric[i] ? ' checked' : ''}> ${esc(r)}</label></li>`).join('')}</ul>
      <h2 class="h2">Showcase</h2><label class="proj-f">Link to your project (optional)<input id="pj-link" type="url" placeholder="https://" value="${esc(x.link)}"></label>
      <label class="proj-f">What I learned (at least 20 characters)<textarea id="pj-learned" rows="4">${esc(x.learned)}</textarea></label>
      <label class="proj-f">Notes (private)<textarea id="pj-notes" rows="3">${esc(x.notes)}</textarea></label>
      <p id="pj-status" class="proj-status"></p></section>`;
    const status = () => { const f = isFinished(p, x); document.getElementById('pj-status').innerHTML = f ? 'Finished ✓ It now appears in your <a href="#/portfolio">portfolio</a>.' : 'Finish all steps and the rubric, and write what you learned, to add this to your portfolio.'; };
    app.onchange = e => { const t = e.target; if (t.dataset.step != null) x.steps[+t.dataset.step] = t.checked; else if (t.dataset.rub != null) x.rubric[+t.dataset.rub] = t.checked; else return;
      save(); const q = progress(p, x); document.getElementById('pg-steps').textContent = q.steps + '/' + p.steps.length; document.getElementById('pg-rub').textContent = q.rubric + '/' + p.rubric.length; status(); };
    app.oninput = e => { const t = e.target; if (t.id === 'pj-link') x.link = t.value.trim(); else if (t.id === 'pj-learned') x.learned = t.value; else if (t.id === 'pj-notes') x.notes = t.value; else return; save(); status(); };
    status();
  }
  const finished = () => { const s = read(); return all().filter(p => isFinished(p, get(s, p))).map(p => ({ p, x: get(s, p) })); };
  function portfolioHTML(name, items) {
    const card = ({ p, x }) => { const l = safeLink(x.link); return `<article><h2>${esc(p.title)}</h2><p class="m">${esc(p.level)} · ${x.done ? esc(x.done.slice(0, 10)) : ''}</p><p>${esc(p.goal)}</p><h3>What I learned</h3><p>${esc(x.learned)}</p>${l ? `<p><a href="${esc(l)}" rel="noopener">${esc(l)}</a></p>` : ''}</article>`; };
    return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(name || 'Portfolio') + ' · portfolio</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#1d1f1e;background:#f3eddd}article{background:#fbf8f0;border:1px solid #ddd5c3;border-radius:12px;padding:20px;margin:16px 0}h1{font-family:Georgia,serif}.m{color:#6b655c;font-size:14px}a{color:#a82c22}footer{color:#6b655c;font-size:13px;margin-top:30px}</style><body><h1>' + esc(name || 'My portfolio') + '</h1><p>Projects completed with learn/ai.</p>' + (items.length ? items.map(card).join('') : '<p>No finished projects yet.</p>') + '<footer>Self-reported work. Each project was scored by the learner against a published rubric.</footer></body></html>';
  }
  function portfolioPage(app) {
    const items = finished(), name = localStorage.getItem(NAME) || '';
    app.innerHTML = `<section class="container section-sm proj-page"><nav class="crumbs"><a href="#/projects">Projects</a> / <span>Portfolio</span></nav><span class="kicker">Showcase</span><h1 class="h1">My portfolio</h1>
      <label class="proj-f">Name shown on the portfolio<input id="pf-name" value="${esc(name)}" placeholder="Your name"></label>
      ${items.length ? `<div class="proj-grid">${items.map(({ p, x }) => `<article class="proj-card fin"><span class="proj-lvl">${esc(p.level)}</span><h3>${esc(p.title)}</h3><p>${esc(x.learned)}</p>${safeLink(x.link) ? `<a href="${esc(safeLink(x.link))}" target="_blank" rel="noopener">${esc(safeLink(x.link))}</a>` : ''}</article>`).join('')}</div>
      <p><button class="btn" id="pf-export" type="button">Download portfolio as one HTML file</button></p><p class="muted">You can host that file anywhere, for example GitHub Pages or a school web space. It contains only what you see here.</p>` : '<p class="muted">Nothing here yet. Finish a <a href="#/projects">project</a> (all steps, the whole rubric, and a short reflection) and it appears here.</p>'}</section>`;
    const nm = document.getElementById('pf-name'); nm.oninput = () => localStorage.setItem(NAME, nm.value);
    const b = document.getElementById('pf-export');
    if (b) b.onclick = () => { const blob = new Blob([portfolioHTML(nm.value, items)], { type: 'text/html' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'portfolio.html'; document.body.appendChild(a); a.click(); a.remove(); };
  }
  window.Projects = { listPage, projectPage, portfolioPage, portfolioHTML, isFinished, get, blank, safeLink, all };
})();
