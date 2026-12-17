# Lighthouse (mobile, throttled, local server) 2026-12-17

| Run | Performance | Accessibility | Best practices | SEO | FCP | LCP |
|---|---|---|---|---|---|---|
| Start (python http.server, no gzip, 88 scripts) | 55 | 92 | 100 | 100 | n/a | 17.2 s |
| Same files, gzip like GitHub Pages | 59 | 92 | 100 | 100 | 7.4 s | 7.6 s |
| Production bundle (`tools/dist.cjs`), gzip | 66 | n/a | n/a | n/a | 4.9 s | 4.9 s (CLS 0) |
| After contrast/target fixes (source) | n/a | 96 | n/a | n/a | n/a | n/a |

Notes
- The no-gzip number overstated the problem: GitHub Pages compresses. Use `node tools/serve.cjs` to measure fairly.
- The bundle is built in CI only (`tools/dist.cjs`, esbuild). The repository keeps readable files.
- Making web fonts non-blocking cut first paint but caused layout shift 0.84, so fonts stay blocking.
- Still open: ~10 tiny decorative hero labels (8-9 px) fail colour contrast in dark mode; first paint is held back by blocking Google Fonts and 2 MB of data scripts. Next step: split course data into per-course lazy files.
- Re-run: `npx lighthouse <url> --form-factor=mobile`.
