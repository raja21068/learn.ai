// Tiny static server with gzip, to measure speed the way GitHub Pages serves it. Usage: node tools/serve.cjs [port]
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const root = path.resolve(process.env.SITE_ROOT || path.join(__dirname, '..')), port = +process.argv[2] || 8767;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain', '.xml': 'application/xml' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
  const ext = path.extname(f), body = fs.readFileSync(f), h = { 'content-type': (T[ext] || 'application/octet-stream') + (/text|javascript|json|xml/.test(T[ext] || '') ? '; charset=utf-8' : ''), 'cache-control': 'max-age=600' };
  if (/\.(html|js|css|json|svg|xml|txt|webmanifest)$/.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '')) { h['content-encoding'] = 'gzip'; res.writeHead(200, h); res.end(zlib.gzipSync(body)); } else { res.writeHead(200, h); res.end(body); }
}).listen(port, () => console.log('serving on', port));
