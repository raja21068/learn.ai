// Static build: one crawlable page per course, sitemap.xml, robots.txt, and sw.js with a content-hash cache name.
// Run: node tools/build.cjs   (CI runs it before deploy; outputs are committed-ignored except sw.js template)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.resolve(__dirname, '..');
const SITE = 'https://raja21068.github.io/learn.ai/';
const courses = require('./load-courses.cjs')(root);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mins = c => c.lessons.reduce((a, l) => a + (l.minutes || 5), 0);

// 1. course pages: real HTML for crawlers, then hand over to the app
const outDir = path.join(root, 'course');
fs.rmSync(outDir, { recursive: true, force: true });
const urls = [SITE];
for (const c of courses) {
  const desc = (c.outcome || c.subtitle || c.title) + ' ' + c.lessons.length + ' lessons, about ' + Math.round(mins(c) / 60 * 10) / 10 + ' hours, free, in your browser.';
  const url = SITE + 'course/' + c.id + '/';
  urls.push(url);
  const ld = { '@context': 'https://schema.org', '@type': 'Course', name: c.title, description: desc, url, inLanguage: 'en', isAccessibleForFree: true,
    provider: { '@type': 'Organization', name: 'learn/ai', url: SITE }, educationalLevel: c.level || 'Beginner', timeRequired: 'PT' + mins(c) + 'M' };
  const list = c.lessons.map((l, i) => `<li>${esc(l.title)}${l.minutes ? ' (' + l.minutes + ' min)' : ''}</li>`).join('');
  const fallback = `<main class="container" style="padding:40px 20px;max-width:760px;margin:auto"><p><a href="${SITE}">learn/ai</a></p><h1>${esc(c.title)}</h1><p>${esc(desc)}</p><h2>Lessons</h2><ol>${list}</ol><p><a href="${SITE}#/course/${esc(c.id)}">Open the course</a></p></main>`;
  let h = index.replace(/<title>[^<]*<\/title>/, `<title>${esc(c.title)} — free course · learn/ai</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(c.title)} — learn/ai$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(desc)}$2`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  // relative URLs must still resolve from /course/<id>/ ; then redirect humans into the SPA route
  h = h.replace(/(src|href)="(assets\/|manifest\.webmanifest|sw\.js)/g, '$1="../../$2');
  h = h.replace(/<div id="app"[^>]*>[\s\S]*?<\/div>\s*(?=<footer|<script)/, m => m); // keep shell as is
  h = h.replace('<body>', `<body>\n<script>location.replace('../../#/course/${c.id}')</script>\n<noscript>${fallback}</noscript>`);
  fs.mkdirSync(path.join(outDir, c.id), { recursive: true });
  fs.writeFileSync(path.join(outDir, c.id, 'index.html'), h);
}

// 2. sitemap + robots
const day = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(root, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => `  <url><loc>${u}</loc><lastmod>${day}</lastmod></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);

// 3. service worker: precache the app shell, version = hash of the shell files
const shell = ['./', 'index.html', 'manifest.webmanifest', 'assets/py-worker.js', 'assets/foundations-worker.js', ...[...index.matchAll(/(?:src|href)="(assets\/[^"#?]+)"/g)].map(m => m[1])].filter((v, i, a) => a.indexOf(v) === i && !/^https?:/.test(v));
const h = crypto.createHash('sha1');
for (const f of shell) { const p = path.join(root, f === './' ? 'index.html' : f); if (fs.existsSync(p)) h.update(fs.readFileSync(p)); }
const ver = h.digest('hex').slice(0, 10);
const tpl = fs.readFileSync(path.join(__dirname, 'sw.template.js'), 'utf8');
fs.writeFileSync(path.join(root, 'sw.js'), tpl.replace('__VERSION__', ver).replace('__SHELL__', JSON.stringify(shell)));
console.log('built', courses.length, 'course pages,', shell.length, 'shell files, cache', ver);
