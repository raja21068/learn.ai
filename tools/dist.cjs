// Production transform, run by CI on its throw-away checkout (never commit the result):
//   node tools/dist.cjs --root <dir>   bundles + minifies the eager scripts and CSS, rewrites index.html,
//   makes slow third-party stylesheets non-blocking. Then tools/build.cjs runs on the result.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const root = path.resolve(arg('--root') || process.env.GITHUB_WORKSPACE || ''); if (!arg('--root') && !process.env.GITHUB_WORKSPACE) { console.error('Refusing to run: pass --root <copy of the site>. This rewrites index.html in place.'); process.exit(2); }
const esbuild = require.resolve('esbuild', { paths: [root, __dirname, process.cwd()] });
const { transformSync } = require(esbuild);
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const scripts = [...html.matchAll(/<script src="(assets\/[^"]+)"><\/script>\s*/g)];
let js = '', n = 0;
for (const m of scripts) { const code = fs.readFileSync(path.join(root, m[1]), 'utf8'); js += transformSync(code, { minify: true, target: 'es2019', legalComments: 'none' }).code.replace(/\s*$/, '') + ';\n'; n++; }
fs.writeFileSync(path.join(root, 'assets/bundle.min.js'), js);
// the bundle takes the place of the LAST eager script, so everything that must exist first (e.g. the lazy-scripts JSON) already does
let seen = 0; html = html.replace(/<script src="(assets\/[^"]+)"><\/script>\s*/g, () => ++seen === n ? '<script src="assets/bundle.min.js"></script>\n  ' : '');

const links = [...html.matchAll(/<link rel="stylesheet" href="(assets\/[^"]+\.css)">\s*/g)];
let css = ''; for (const m of links) css += fs.readFileSync(path.join(root, m[1]), 'utf8') + '\n';
fs.writeFileSync(path.join(root, 'assets/bundle.min.css'), transformSync(css, { loader: 'css', minify: true }).code);
first = true; html = html.replace(/<link rel="stylesheet" href="(assets\/[^"]+\.css)">\s*/g, () => first ? (first = false, '<link rel="stylesheet" href="assets/bundle.min.css">\n  ') : '');

// the editor stylesheet is only needed on lab pages, so it must not block first paint.
// (Web fonts stay render-blocking on purpose: making them async moved the layout by 0.84 CLS.)
html = html.replace(/<link rel="stylesheet" href="(https:\/\/cdnjs[^"]+)">/g, '<link rel="stylesheet" href="$1" media="print" onload="this.media=\'all\'">');
fs.writeFileSync(path.join(root, 'index.html'), html);
console.log('bundled', n, 'scripts ->', (js.length / 1024).toFixed(0), 'KB;', links.length, 'stylesheets ->', (fs.statSync(path.join(root, 'assets/bundle.min.css')).size / 1024).toFixed(0), 'KB');
