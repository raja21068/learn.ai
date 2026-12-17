/* Client side of py-worker.js: one warm worker, a run time limit, and a clean restart after a timeout.
   run(code, test) resolves { ok, out, err } like the old main-thread runner. Returns null when workers are unavailable (file://). */
(() => {
  'use strict';
  const LIMIT_MS = 10000;
  let w = null, readyP = null, seq = 0, pending = null;
  const spawn = () => {
    w = new Worker(document.currentScript ? document.currentScript.src.replace(/py-runner\.js.*$/, 'py-worker.js') : 'assets/py-worker.js');
    w.onmessage = e => { const d = e.data;
      if (d.type === 'msg' && window.__pyMsg) window.__pyMsg(d.m);
      else if (d.type === 'started' && pending && pending.id === d.id) pending.start();
      else if (d.type === 'done' && pending && pending.id === d.id) pending.finish(d.res); };
    readyP = new Promise((res, rej) => { const h = e => { if (e.data.type === 'ready') { w.removeEventListener('message', h); res(); } else if (e.data.type === 'done' && e.data.res && !e.data.res.ok && /Could not load/.test(e.data.res.err || '')) { rej(new Error(e.data.res.err)); } }; w.addEventListener('message', h); w.postMessage({ type: 'init' }); });
    readyP.catch(() => { w && w.terminate(); w = null; readyP = null; });
  };
  const SRC = document.currentScript && document.currentScript.src;
  const supported = () => typeof Worker === 'function' && location.protocol !== 'file:';
  function run(code, test) {
    if (!supported()) return null;
    if (!w) spawn();
    return readyP.then(() => new Promise(resolve => {
      const id = ++seq; let timer = null; const cur = w;
      const finish = r => { clearTimeout(timer); pending = null; resolve(r); };
      pending = { id, finish, start: () => { timer = setTimeout(() => { cur.terminate(); if (w === cur) { w = null; readyP = null; }
        finish({ ok: false, out: '', err: 'Time limit reached (' + LIMIT_MS / 1000 + ' s). Your code may contain an infinite loop. The runner was reset; edit your code and run it again.' }); }, LIMIT_MS); } };
      cur.postMessage({ id, code, test });
    }), e => ({ ok: false, out: '', err: e.message }));
  }
  window.PyRunner = { run, supported, LIMIT_MS };
})();
