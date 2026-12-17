const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..'); let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
(async () => {
  // fake worker: answers init with ready, a normal run with done, and a "hang" run never finishes
  class FakeWorker { constructor() { this.l = []; FakeWorker.last = this; this.terminated = false; }
    addEventListener(t, f) { this.l.push(f); } removeEventListener(t, f) { this.l = this.l.filter(x => x !== f); }
    set onmessage(f) { this.om = f; } emit(d) { this.l.slice().forEach(f => f({ data: d })); this.om && this.om({ data: d }); }
    terminate() { this.terminated = true; }
    postMessage(m) { setTimeout(() => { if (m.type === 'init') this.emit({ type: 'ready' }); else { this.emit({ type: 'started', id: m.id }); if (!/hang/.test(m.code)) this.emit({ type: 'done', id: m.id, res: { ok: true, out: 'ran:' + m.code } }); } }, 1); } }
  const mk = proto => { const w = {}; const ctx = vm.createContext({ window: w, Worker: FakeWorker, document: { currentScript: { src: 'http://x/assets/py-runner.js' } }, location: { protocol: proto }, setTimeout, clearTimeout });
    vm.runInContext(fs.readFileSync(path.join(root, 'assets/py-runner.js'), 'utf8').replace('const LIMIT_MS = 10000', 'const LIMIT_MS = 60'), ctx); return w; };
  ok(mk('file:').PyRunner.run('1') === null, 'file:// falls back (returns null)');
  const w = mk('https:'); ok(w.PyRunner.supported(), 'https supported');
  const r1 = await w.PyRunner.run('print(1)'); ok(r1.ok && r1.out === 'ran:print(1)', 'normal run returns result');
  const first = FakeWorker.last;
  const r2 = await w.PyRunner.run('hang'); ok(!r2.ok && /Time limit/.test(r2.err), 'hung run is stopped with a clear message'); ok(first.terminated, 'hung worker terminated');
  const r3 = await w.PyRunner.run('print(2)'); ok(r3.ok && FakeWorker.last !== first, 'a fresh worker serves the next run');
  console.log(fails ? 'FAILED ' + fails : 'PASS py-runner'); process.exit(fails ? 1 : 0);
})();
