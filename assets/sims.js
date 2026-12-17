/* Browser-only simulators: tokenizer (BPE), RAG retrieval (BM25), attention, embeddings, agent loop.
   Everything runs locally. Toy data is labelled as toy. Pure functions are exposed for tests. */
(() => {
  'use strict';
  const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const words = t => (String(t).toLowerCase().match(/[a-z0-9']+/g) || []);

  // ---------- 1. byte-pair encoding ----------
  function trainBPE(text, nMerges) {
    let vocab = new Map();
    words(text).forEach(w => { const k = [...w, '</w>'].join(' '); vocab.set(k, (vocab.get(k) || 0) + 1); });
    const merges = [];
    for (let m = 0; m < nMerges; m++) {
      const pairs = new Map();
      for (const [k, f] of vocab) { const s = k.split(' '); for (let i = 0; i < s.length - 1; i++) { const p = s[i] + ' ' + s[i + 1]; pairs.set(p, (pairs.get(p) || 0) + f); } }
      let best = null, bc = 1; for (const [p, c] of pairs) if (c > bc || (c === bc && best !== null && c > 1 && p < best)) { best = p; bc = c; }
      if (!best) break; merges.push(best);
      const a = best.split(' '), nv = new Map();
      for (const [k, f] of vocab) { const s = k.split(' '), out = []; for (let i = 0; i < s.length; i++) { if (i < s.length - 1 && s[i] === a[0] && s[i + 1] === a[1]) { out.push(a[0] + a[1]); i++; } else out.push(s[i]); } const nk = out.join(' '); nv.set(nk, (nv.get(nk) || 0) + f); }
      vocab = nv;
    }
    return merges;
  }
  function encodeBPE(word, merges) {
    let s = [...word.toLowerCase(), '</w>'];
    merges.forEach(m => { const a = m.split(' '), out = []; for (let i = 0; i < s.length; i++) { if (i < s.length - 1 && s[i] === a[0] && s[i + 1] === a[1]) { out.push(a[0] + a[1]); i++; } else out.push(s[i]); } s = out; });
    return s;
  }

  // ---------- 2. BM25 retrieval ----------
  function bm25(query, docs, k1 = 1.5, b = 0.75) {
    const toks = docs.map(words), N = docs.length, avg = toks.reduce((a, t) => a + t.length, 0) / (N || 1) || 1;
    const df = {}; toks.forEach(t => new Set(t).forEach(w => { df[w] = (df[w] || 0) + 1; }));
    const q = [...new Set(words(query))];
    return toks.map((t, i) => { const tf = {}; t.forEach(w => { tf[w] = (tf[w] || 0) + 1; });
      let s = 0; q.forEach(w => { if (!tf[w]) return; const idf = Math.log(1 + (N - df[w] + .5) / (df[w] + .5)); s += idf * tf[w] * (k1 + 1) / (tf[w] + k1 * (1 - b + b * t.length / avg)); });
      return { i, score: s }; }).sort((x, y) => y.score - x.score || x.i - y.i);
  }
  const RAG_DOCS = ['A token is a piece of text, often a word or part of a word, that a language model reads as one unit.',
    'Attention lets each token look at every other token and decide how much to use from each one.',
    'Gradient descent updates model weights a small step at a time in the direction that lowers the loss.',
    'Overfitting happens when a model memorises training data and then performs poorly on new data.',
    'Retrieval augmented generation fetches relevant passages and gives them to the model so its answer can be grounded in sources.',
    'An agent repeatedly chooses an action, runs a tool, and reads the result until the task is finished or a step limit is reached.',
    'A confusion matrix counts how often each true class was predicted as each class.',
    'Embeddings turn words or documents into vectors so that similar meanings are close together.'];

  // ---------- 3. attention (toy embeddings) ----------
  const hashVec = (w, d) => { const v = []; let h = 2166136261; for (let i = 0; i < w.length; i++) { h ^= w.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    for (let j = 0; j < d; j++) { h ^= j + 1; h = Math.imul(h, 16777619) >>> 0; v.push((h % 2000) / 1000 - 1); } return v; };
  function attention(tokens, temp = 1, d = 8) {
    const V = tokens.map(t => hashVec(t, d)), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
    return V.map(q => { const sc = V.map(k => dot(q, k) / Math.sqrt(d) / temp), m = Math.max(...sc), e = sc.map(x => Math.exp(x - m)), z = e.reduce((a, b) => a + b, 0); return e.map(x => x / z); });
  }

  // ---------- 4. embeddings (hand-built toy vectors) ----------
  const EMB = { cat: [9, 0, 0, 0, 2, 7], dog: [9, 0, 0, 0, 4, 8], lion: [9, 0, 0, 3, 7, 8], horse: [9, 0, 0, 1, 8, 9], apple: [0, 9, 0, 0, 1, 0], bread: [0, 9, 0, 0, 2, 0], pizza: [0, 9, 1, 0, 2, 0], soup: [0, 8, 0, 0, 2, 0], laptop: [0, 0, 9, 0, 3, 0], phone: [0, 0, 9, 0, 1, 1], robot: [1, 0, 8, 0, 5, 6], server: [0, 0, 9, 0, 6, 0], king: [0, 0, 0, 9, 3, 2], queen: [0, 0, 0, 9, 3, 2], prince: [0, 0, 0, 8, 2, 3], car: [0, 0, 5, 0, 7, 9], train: [0, 0, 4, 0, 9, 9] };
  const cos = (a, b) => { let d = 0, x = 0, y = 0; a.forEach((v, i) => { d += v * b[i]; x += v * v; y += b[i] * b[i]; }); return d / (Math.sqrt(x * y) || 1); };
  const nearest = (w, n = 3) => Object.keys(EMB).filter(k => k !== w).map(k => ({ w: k, s: cos(EMB[w], EMB[k]) })).sort((a, b) => b.s - a.s).slice(0, n);
  const proj = v => [v[0] * 1 - v[2] * .6 + v[3] * .2 + v[5] * .1, v[1] * 1 - v[3] * .5 + v[2] * .2 + v[4] * .1];

  // ---------- 5. agent loop (scripted, deterministic) ----------
  function agentRun(maxSteps, toolFails) {
    const plan = [['think', 'I need the population of Japan, then to halve it.'], ['search', 'population of Japan'], ['think', 'Found about 125 million. Now halve it.'], ['calculator', '125 / 2'], ['think', 'Result is 62.5 million. I can answer.'], ['finish', 'About 62.5 million.']];
    const trace = []; let steps = 0, failedOnce = false;
    for (let i = 0; i < plan.length; i++) {
      if (steps >= maxSteps) { trace.push({ n: steps + 1, kind: 'stop', text: 'Step limit reached (' + maxSteps + '). The agent was stopped before finishing.' }); return { trace, status: 'stopped' }; }
      const [kind, text] = plan[i]; steps++;
      if (kind === 'search' && toolFails && !failedOnce) { failedOnce = true; trace.push({ n: steps, kind: 'error', text: 'search failed: timeout. The agent retries.' }); i--; continue; }
      trace.push({ n: steps, kind, text });
    }
    return { trace, status: 'finished' };
  }

  // ---------- UI ----------
  const SIMS = [
    { id: 'tokenizer', title: 'Tokenizer (BPE)', blurb: 'Learn merge rules from text and watch words split into sub-word tokens.' },
    { id: 'rag', title: 'RAG retrieval', blurb: 'Search a small library with BM25 and see the prompt a RAG app would send.' },
    { id: 'attention', title: 'Attention', blurb: 'See how each word weights every other word, and what temperature does.' },
    { id: 'embeddings', title: 'Embedding explorer', blurb: 'Pick a word and find its nearest neighbours in a toy vector space.' },
    { id: 'agent', title: 'Agent loop', blurb: 'Step through plan, act, observe, with tool failures and a step limit.' }];
  const heat = p => `background:rgba(200,55,43,${(0.08 + p * 0.92).toFixed(2)});color:${p > .5 ? '#fff' : 'inherit'}`;
  function index(app) {
    app.innerHTML = `<section class="container section-sm sim-page"><nav class="crumbs"><a href="#/">Home</a> / <span>Simulators</span></nav><span class="kicker">Play with the ideas</span><h1 class="h1">AI simulators</h1>
      <p class="lede">Small, honest models of how AI systems work. They run in your browser, with no network. They use toy data, so the numbers show the idea, not a real model’s behaviour.</p>
      <div class="proj-grid">${SIMS.map(s => `<a class="proj-card" href="#/sim/${s.id}"><h3>${esc(s.title)}</h3><p>${esc(s.blurb)}</p></a>`).join('')}</div></section>`;
  }
  const shell = (app, s, body) => { app.innerHTML = `<section class="container section-sm sim-page"><nav class="crumbs"><a href="#/">Home</a> / <a href="#/sim">Simulators</a> / <span>${esc(s.title)}</span></nav><h1 class="h1">${esc(s.title)}</h1><p class="lede">${esc(s.blurb)}</p>${body}</section>`; };
  function sim(app, id) {
    const s = SIMS.find(x => x.id === id); if (!s) return index(app);
    if (id === 'tokenizer') {
      shell(app, s, `<label class="proj-f">Training text<textarea id="t-train" rows="3">low lower lowest newer newest wider widest low low lower newer</textarea></label>
        <label class="proj-f">Merges: <b id="t-n">8</b><input id="t-m" type="range" min="0" max="30" value="8"></label>
        <label class="proj-f">Try a word or sentence<input id="t-in" value="lowest newer"></label><div id="t-out"></div><p class="muted">BPE starts from single letters and repeatedly merges the most frequent neighbouring pair. Real models do this on bytes with huge text.</p>`);
      const go = () => { const m = +app.querySelector('#t-m').value; app.querySelector('#t-n').textContent = m; const merges = trainBPE(app.querySelector('#t-train').value, m);
        app.querySelector('#t-out').innerHTML = `<p><b>Learned merges:</b> ${merges.length ? merges.map(x => `<code>${esc(x.replace(' ', '+'))}</code>`).join(' ') : 'none'}</p>` + words(app.querySelector('#t-in').value).map(w => `<p>${esc(w)} → ${encodeBPE(w, merges).map(t => `<span class="tok">${esc(t.replace('</w>', '·'))}</span>`).join('')}</p>`).join(''); };
      app.oninput = go; go();
    } else if (id === 'rag') {
      shell(app, s, `<label class="proj-f">Question<input id="r-q" value="how does an agent know when to stop"></label><div id="r-out"></div><details><summary>Library (${RAG_DOCS.length} passages)</summary><ol>${RAG_DOCS.map(d => `<li>${esc(d)}</li>`).join('')}</ol></details>`);
      const go = () => { const q = app.querySelector('#r-q').value, r = bm25(q, RAG_DOCS).slice(0, 3), hit = r.filter(x => x.score > 0);
        app.querySelector('#r-out').innerHTML = hit.length ? `<h2 class="h2">Top passages</h2><ol>${hit.map(x => `<li><b>${x.score.toFixed(2)}</b> ${esc(RAG_DOCS[x.i])}</li>`).join('')}</ol><h2 class="h2">Prompt sent to the model</h2><pre class="mono">Answer using only the passages below. If they do not contain the answer, say "not found".\n\n${esc(hit.map((x, n) => '[' + (n + 1) + '] ' + RAG_DOCS[x.i]).join('\n'))}\n\nQuestion: ${esc(q)}</pre>` : '<p>No passage shares a word with the question, so a good RAG app answers “not found”.</p>'; };
      app.oninput = go; go();
    } else if (id === 'attention') {
      shell(app, s, `<label class="proj-f">Sentence (up to 8 words)<input id="a-in" value="the cat sat on the mat"></label><label class="proj-f">Temperature: <b id="a-t">1.0</b><input id="a-tmp" type="range" min="0.2" max="3" step="0.1" value="1"></label><div id="a-out"></div>
        <p class="muted">Toy version: word vectors come from a hash, not training, so the pattern is arbitrary. What is real is the mechanism: scores, softmax, rows that sum to 1. Low temperature makes attention sharper, high makes it flatter.</p>`);
      const go = () => { const toks = words(app.querySelector('#a-in').value).slice(0, 8), t = +app.querySelector('#a-tmp').value; app.querySelector('#a-t').textContent = t.toFixed(1); const A = attention(toks, t);
        app.querySelector('#a-out').innerHTML = toks.length ? `<table class="attn"><tr><th></th>${toks.map(w => `<th>${esc(w)}</th>`).join('')}</tr>${A.map((row, i) => `<tr><th>${esc(toks[i])}</th>${row.map(p => `<td style="${heat(p)}" title="${p.toFixed(3)}">${p.toFixed(2)}</td>`).join('')}</tr>`).join('')}</table><p class="muted">Each row: how much that word (query) attends to every word (key).</p>` : ''; };
      app.oninput = go; go();
    } else if (id === 'embeddings') {
      shell(app, s, `<label class="proj-f">Word<select id="e-w">${Object.keys(EMB).map(w => `<option>${w}</option>`).join('')}</select></label><div id="e-out"></div><div id="e-plot"></div><p class="muted">Toy vectors with 6 hand-set features (animal, food, tech, royal, size, speed). Real embeddings have hundreds of learned dimensions.</p>`);
      const go = () => { const w = app.querySelector('#e-w').value, nn = nearest(w, 3); app.querySelector('#e-out').innerHTML = `<p>Nearest to <b>${esc(w)}</b>: ${nn.map(x => `<span class="tok">${esc(x.w)} ${x.s.toFixed(2)}</span>`).join('')}</p>`;
        const pts = Object.keys(EMB).map(k => ({ k, p: proj(EMB[k]) })), xs = pts.map(q => q.p[0]), ys = pts.map(q => q.p[1]), mx = Math.min(...xs), Mx = Math.max(...xs), my = Math.min(...ys), My = Math.max(...ys);
        const X = v => 30 + (v - mx) / (Mx - mx || 1) * 440, Y = v => 230 - (v - my) / (My - my || 1) * 200;
        app.querySelector('#e-plot').innerHTML = `<svg viewBox="0 0 500 260" class="emb-plot" role="img" aria-label="Words plotted in two dimensions">${pts.map(q => `<g><circle cx="${X(q.p[0])}" cy="${Y(q.p[1])}" r="${q.k === w ? 7 : nn.some(x => x.w === q.k) ? 6 : 4}" fill="${q.k === w ? '#c8372b' : nn.some(x => x.w === q.k) ? '#1d1f1e' : '#9a9387'}"/><text x="${X(q.p[0]) + 8}" y="${Y(q.p[1]) + 4}" font-size="11" fill="currentColor">${q.k}</text></g>`).join('')}</svg>`; };
      app.onchange = go; go();
    } else if (id === 'agent') {
      shell(app, s, `<label class="proj-f">Step limit: <b id="g-n">8</b><input id="g-m" type="range" min="1" max="10" value="8"></label><label><input type="checkbox" id="g-f"> Make the search tool fail once</label><div id="g-out"></div><p class="muted">A scripted run of: “What is half of Japan’s population?” It shows the loop shape, not a live model.</p>`);
      const go = () => { const m = +app.querySelector('#g-m').value; app.querySelector('#g-n').textContent = m; const r = agentRun(m, app.querySelector('#g-f').checked);
        app.querySelector('#g-out').innerHTML = `<ol class="trace">${r.trace.map(t => `<li class="tr-${t.kind}"><b>${esc(t.kind)}</b> ${esc(t.text)}</li>`).join('')}</ol><p><b>${r.status === 'finished' ? 'Finished' : 'Stopped by the step limit'}</b></p>`; };
      app.oninput = go; app.onchange = go; go();
    }
  }
  const render = (app, id) => id ? sim(app, id) : index(app);
  window.Sims = { render, trainBPE, encodeBPE, bm25, attention, nearest, agentRun, RAG_DOCS, EMB, SIMS };
})();
