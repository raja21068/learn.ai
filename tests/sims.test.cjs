const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..'); let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
const win = {}; vm.runInContext(fs.readFileSync(path.join(root, 'assets/sims.js'), 'utf8'), vm.createContext({ window: win }));
const S = win.Sims;
// BPE: the classic low/lower/newest example learns 'es', 'est', 'low'
const corpus = 'low low low low low lower lower newest newest newest newest newest newest widest widest widest';
const m = S.trainBPE(corpus, 10);
ok(m[0] === 'e s' || m[0] === 's t', 'first merge is the most frequent pair: ' + m[0]);
ok(m.includes('es t'), 'learns est: ' + m.join(','));
ok(S.encodeBPE('newest', m).length < 'newest'.length + 1, 'merges shorten the word');
ok(S.encodeBPE('newest', []).join('') === 'newest</w>' && S.encodeBPE('newest', []).length === 7, 'no merges = letters + end marker');
ok(S.trainBPE('abc', 5).length === 0, 'nothing to merge when no pair repeats');
ok(S.encodeBPE('zzz', m).join('').replace('</w>', '') === 'zzz', 'unknown word still encodes losslessly');
// BM25
const r = S.bm25('how does an agent know when to stop', S.RAG_DOCS);
ok(/agent/i.test(S.RAG_DOCS[r[0].i]), 'agent question retrieves the agent passage');
ok(S.bm25('zzzz qqqq', S.RAG_DOCS).every(x => x.score === 0), 'no shared words scores zero');
ok(/embedding/i.test(S.RAG_DOCS[S.bm25('vectors similar meaning', S.RAG_DOCS)[0].i]), 'embeddings query finds embeddings passage');
// attention
const A = S.attention(['the', 'cat', 'sat', 'down'], 1);
ok(A.every(row => Math.abs(row.reduce((a, b) => a + b, 0) - 1) < 1e-9), 'every attention row sums to 1');
const sharp = S.attention(['the', 'cat', 'sat'], 0.2), flat = S.attention(['the', 'cat', 'sat'], 3);
ok(Math.max(...sharp[0]) > Math.max(...flat[0]), 'low temperature is sharper than high');
ok(JSON.stringify(S.attention(['a', 'b'], 1)) === JSON.stringify(S.attention(['a', 'b'], 1)), 'deterministic');
// embeddings
ok(S.nearest('cat', 1)[0].w === 'dog', 'cat is nearest to dog (got ' + S.nearest('cat', 1)[0].w + ')');
ok(['queen', 'prince'].includes(S.nearest('king', 1)[0].w), 'king near royalty');
ok(!S.nearest('apple', 5).some(x => x.w === 'apple'), 'never returns the word itself');
// agent loop
const full = S.agentRun(10, false); ok(full.status === 'finished' && full.trace[full.trace.length - 1].kind === 'finish', 'finishes with enough steps');
const cut = S.agentRun(2, false); ok(cut.status === 'stopped' && cut.trace.filter(t => t.kind !== 'stop').length === 2, 'step limit stops it');
const fail = S.agentRun(10, true); ok(fail.trace.some(t => t.kind === 'error') && fail.status === 'finished', 'tool failure is retried and run still finishes');
for (let n = 1; n <= 12; n++) ok(S.agentRun(n, true).trace.filter(t => t.kind !== 'stop').length <= n, 'never exceeds the limit ' + n);
console.log(fails ? 'FAILED ' + fails : 'PASS sims'); process.exit(fails ? 1 : 0);
