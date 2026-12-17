/* Runs learner Python in a disposable worker so an infinite loop can be stopped. Not a security sandbox. */
'use strict';
let py = null;
const post = m => self.postMessage(m);
async function boot() {
  if (py) return py;
  importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
  py = await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' });
  return py;
}
self.onmessage = async e => {
  const d = e.data;
  try {
    if (d.type === 'init') { await boot(); post({ type: 'ready' }); return; }
    const p = await boot(); let buf = '';
    p.setStdout({ batched: s => { if (buf.length < 200000) buf += s + '\n'; } }); p.setStderr({ batched: s => { if (buf.length < 200000) buf += s + '\n'; } });
    await p.loadPackagesFromImports(d.code + '\n' + (d.test || ''), { messageCallback: m => post({ type: 'msg', m }) });
    post({ type: 'started', id: d.id });
    const ns = p.globals.get('dict')();
    try { await p.runPythonAsync(d.code, { globals: ns }); if (d.test) await p.runPythonAsync(d.test, { globals: ns }); post({ type: 'done', id: d.id, res: { ok: true, out: buf } }); }
    catch (err) { post({ type: 'done', id: d.id, res: { ok: false, out: buf, err: String(err.message || err).trim().split('\n').filter(x => !/^\s*File "\/lib\//.test(x)).slice(-4).join('\n') } }); }
    finally { ns.destroy(); }
  } catch (err) { post({ type: 'done', id: d.id, res: { ok: false, out: '', err: 'Could not load Python. Check your internet connection. (' + String(err.message || err) + ')' } }); }
};
