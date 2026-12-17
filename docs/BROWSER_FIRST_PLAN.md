# learn/ai: browser-first improvement plan

Status: plan only, nothing built yet. Written 2026-12-17 after auditing the code.

## 1. The rule

GitHub Pages only serves files. It has no server, no database and no accounts.
So every feature below runs **inside the visitor's browser**:

| Need | Browser-only answer |
|---|---|
| Save progress | IndexedDB (localStorage for small flags). Nothing leaves the device. |
| Run Python | Pyodide (WebAssembly), already used for the labs. |
| Work offline | Service worker + cached assets. Install as an app (PWA). |
| Move between devices | Export / import a progress file (already in Foundations). Later: pick a folder with the File System Access API. |
| AI help | Tiers: built-in coach, optional in-browser model, optional user's own API key (section 5). |
| Certificates | Generated in the browser (canvas / print to PDF). Labelled "completion record": with no server, nobody can verify it. |
| Leaderboards | Dropped. They need a server. Replace with personal bests and weekly goals. |

GitHub stays only as the place the files are served from. Any static host works the same.

## 2. What exists today (from the code, not guessed)

- Python labs run in the browser with Pyodide v0.26.4, loaded from a CDN. CodeMirror editor, CDN too.
- Progress is in localStorage under several keys. Foundations has goals, placement, a review calendar, and export/import.
- Spaced review, diagnostics ("Find my starting point"), 16 courses, 211 lessons, 348 checks, 59 test files.
- Labs and visualisers: ML lab, LLM lab, agents arena, prompt lab, studio, visualize.
- Not present: service worker, web manifest, IndexedDB, sitemap.xml, robots.txt, streaks, XP, certificates, AI tutor, portfolio.
- Runtime still needs the internet for Pyodide, CodeMirror, Google Fonts and YouTube.

## 3. The review's points against the code

The 7.0/10 score in the pasted review is that assistant's own opinion, not a measurement. Get a real baseline first (Lighthouse, mobile).

| Review item | Status | Plan phase |
|---|---|---|
| 1. Personalised roadmap | Partial: Foundations has goals and a planner, the home page does not | 2 |
| 2. Interactive AI playground | Partial: ML, LLM, agents labs exist. Missing: tokenizer, attention, embeddings, RAG, agent-workflow simulators | 6 |
| 3. Real coding challenges | Partial: Python labs + Foundations grading. No common challenge format with tests and hints | 4 |
| 4. Projects and portfolio | Missing | 5 |
| 5. Achievement system | Missing | 3 |
| 6. AI tutor | Missing (hint banks exist and can feed it) | 7 |
| 7. Homepage that answers 3 questions | Partial | 2 |
| 8. SEO, mobile, performance, accessibility | Partial. Big gap: hash routes (`#/course/...`) are not indexed | 1 and 8 |

The "AI Skills Hub" poster you attached suggests three tracks (Foundation, Core, Advanced) with weeks per module and a total. Use the structure, but compute weeks from the real lesson minutes. Never invent durations.

## 4. Phases (build in this order)

### Phase 0: Local-first base (1 to 2 days)
- Copy Pyodide, CodeMirror and fonts into `vendor/`. Remove CDN calls from the app.
- Service worker: cache app shell and Pyodide on first visit, then work offline. Version the cache.
- `manifest.webmanifest`, icons, install prompt.
- One storage module (`store.js`) over IndexedDB. It migrates the existing localStorage keys, and has one export/import file covering everything.
- Done when: airplane mode loads the site, runs a Python lab, and keeps progress after restart.

### Phase 1: Findability and baseline (1 day)
- Build script (Node, runs in CI) that writes a real HTML page per course and lesson with title, description and JSON-LD, plus `sitemap.xml` and `robots.txt`. The page loads the same app.
- Record Lighthouse (mobile) for home, a course and a lesson. Save the numbers in `docs/`.
- Done when: each course has its own indexable URL and the baseline is on file.

### Phase 2: Goal, roadmap and homepage (2 to 3 days)
- Home answers: what can I learn, where do I start, what will I build.
- Goal picker: zero to AI, AI engineer, ML engineer, build AI apps, researcher. Output: a path from existing courses, ordered by the prerequisite map, with real hours.
- Three track cards (Beginner / Core / Advanced) with computed weeks at the learner's chosen weekly time.
- Done when: choosing a goal gives a dated plan, saved locally and editable.

### Phase 3: Progress and motivation (2 days)
- Streak, weekly goal, badges, derived only from real evidence events already recorded (attempts, reviews). No points for opening pages.
- Completion record per course: printable page with name, date, lessons passed, and a hash of the evidence.
- Done when: a week of simulated use produces correct streak and badge states in tests.

### Phase 4: Coding challenges (3 days)
- One format: `{ prompt, starter, tests, hints[], solution, explanation }`.
- Runner in a Web Worker with a time limit, so a bad loop cannot freeze the page.
- Hints unlock in steps. Solution is shown after the learner tries. Wrong answers get an explanation.
- Done when: every Python course lesson can carry a challenge and 30 are written for the first courses.

### Phase 5: Projects and portfolio (3 days)
- End-of-course project templates: chatbot, recommender, image classifier, RAG app, agent, deployment.
- Each has objectives, steps, a self-check rubric and a showcase page.
- Portfolio page stored locally, exportable as one static HTML file the learner can host anywhere.
- Done when: one project per major course, exportable.

### Phase 6: Playground (4 to 5 days)
- Add the missing simulators, all client-side: tokenizer (small BPE in JS), attention visualiser, embedding explorer (precomputed 2D points as JSON), RAG simulator (BM25 in JS), agent workflow simulator.
- Reuse the existing ML, LLM and agents labs. Do not rebuild them.
- Done when: each simulator has a test and a lesson linking to it.

### Phase 7: AI tutor (tiers, each optional)
1. **Built-in coach (default, offline, free):** rule-based, uses the lesson, the learner's wrong answers, the hint banks and misconception data already in the repo. Gives hints before answers.
2. **In-browser model (opt-in):** a small model through WebLLM or transformers.js. Needs WebGPU and a 0.5 to 2 GB one-time download. Honest limit: small models tutor badly. Offer it as "experimental".
3. **Bring your own API key (opt-in):** the learner pastes their own key. It stays in their browser and calls the provider directly. Warn that the key sits in that browser. Never ship a key in the site. Never send learner code without a clear prompt.
- Done when: tier 1 works for every course, and tiers 2 and 3 are behind a settings switch.

### Phase 8: Quality (continuous)
- Mobile pass on lesson, lab and Foundations screens.
- Accessibility: keyboard use, contrast check of the new brand palette, focus rings, `prefers-reduced-motion`, screen-reader labels on lab widgets.
- Performance: 91 script files and 3.3 MB of assets. Lazy-load more groups and bundle at build time.
- CI: existing 59 tests plus a Playwright smoke test per phase.

## 5. Risks to decide on

- **Verification:** completion records cannot be verified without a server. Say so on the page.
- **Storage limits:** browsers can clear site data. Prompt the learner to export, and show the date of the last export.
- **Cross-device:** manual export only for now.
- **Model size:** the in-browser tutor is heavy on phones. Keep it off by default.

## 6. Suggested start

Phase 0 and 1 together (about 3 days). They make every later feature work offline and make the courses findable, and they need no design decisions.
