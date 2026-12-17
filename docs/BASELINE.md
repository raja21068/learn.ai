# Lighthouse baseline (mobile, throttled, local server) 2026-12-17

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home | 55 | 92 | 100 | 100 |

Home: LCP 17.2 s, TBT 0 ms, CLS 0.019. LCP is slow because ~100 script files load before the page can render. Fix in Phase 8 (defer, lazy groups, bundle). Re-run: `npx lighthouse <url> --form-factor=mobile`.
