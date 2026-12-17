# learn/ai — 2026 interface redesign

This release redesigns the existing learn/ai website while preserving its course content, lesson data, practice banks, interactive modules, textbook material, video references, downloads and static GitHub Pages architecture.

## Design direction

The new interface uses an editorial learning-workspace visual system:

- Forest-green and warm-paper palette, with a restrained lime accent.
- DM Sans for interface text, Space Grotesk for headings and JetBrains Mono for code.
- More consistent spacing, card geometry, typography and control styling.
- A new responsive homepage with a clear learning journey, personal progress entry point, learning paths, course search, and links to the existing workbench tools.
- Updated desktop and mobile navigation, footer and favicon.
- Restyled course overviews, lesson player, dashboard, placement checks, review queue, practice hub, visualization lab, video library and textbook pages.
- Dark mode continues to use the existing theme toggle and saved preference.

## What was preserved

The redesign intentionally keeps the original learning engine and content sources. This includes:

- The existing course catalogue and learning paths.
- Course outlines, lesson explanations, interactive widgets and worked examples.
- Python and SQL labs, including their existing browser runtimes and checks.
- Lesson quizzes, confidence prompts, misconception explanations and practice activities.
- Local progress tracking, placement checks, mastery/evidence pages and spaced-review scheduling.
- Practice quizzes, coding labs, notebooks and course texts.
- Visualization tools, textbook companions, figures, video references and the prompt library.
- Existing download files, source attributions, licences and GitHub Pages workflows.

No existing course data was rewritten as part of the visual refresh.

## Learning-design choices

The interface foregrounds a practical learning loop:

1. **Understand** — read a concise explanation and inspect a worked example.
2. **Visualize** — use a diagram, simulation or interactive figure where available.
3. **Practice** — predict, write code, debug or answer a knowledge check.
4. **Recall** — revisit previously studied material through the existing review queue.

The dashboard and homepage surface the existing local progress and review data. They do not claim to measure validated competence or guarantee long-term retention.

## Important capability boundaries

This repository remains a static, browser-based application. The redesign does not add a server, authentication system, paid model API or remote code-execution service.

The current implementation therefore does **not** provide:

- Account-based progress synchronization between devices.
- A general-purpose hosted AI tutor or autonomous curriculum agent.
- Secure remote execution of arbitrary student code on a server.
- Peer discussion rooms, mentor scheduling or social learning accounts.
- Accredited certificates or independently validated skill credentials.

Some course-specific coaching and evidence pages already exist, but they should not be described as a general AI tutor. Progress remains stored locally in the learner's browser. Python, SQL and other external runtimes may require an internet connection to load their libraries.

## Project structure

```text
index.html              Static app shell, metadata and route entry point
assets/app.js           Existing hash router, course pages and learning interactions
assets/redesign.css     New design system and responsive page styling
assets/catalog.js       Existing starter course content
assets/*-course.js      Existing course content and learning modules
assets/learning-*.js    Existing progress, review and learning UI logic
assets/practice-*.js    Existing practice hub and question/lab data
assets/visualize.js     Existing visualization experience
assets/textbook-*.js    Existing textbook companion and figures
assets/videos*.js       Existing video library
downloads/              Existing notebooks, slides, scripts and starter materials
docs/                   Existing project documentation and source audits
tests/                  Existing regression and content tests
```

There is no frontend build step. `assets/redesign.css` is loaded after the original stylesheets so it can update the presentation without rewriting every specialized course widget stylesheet.

## Run locally

Use a local HTTP server rather than opening `index.html` directly:

```bash
python -m http.server 8000
```

Open <http://localhost:8000>.

Windows users can also run `start-site.bat`. macOS and Linux users can run:

```bash
sh start-site.sh
```

## Run regression tests

The repository's JavaScript tests use Node's built-in test runner:

```bash
node --test tests/*.test.cjs
```

Python smoke tests are in `tests/`. Some browser-oriented tests require the dependencies described in their headers and/or a locally served site.

## GitHub Pages

The existing `.github/workflows/pages.yml` and `.github/workflows/static.yml` are retained. Publish the repository using GitHub Pages with **GitHub Actions** as the deployment source.

## Licences

The original content licences, third-party notices and attribution files are retained. Original lessons remain under CC BY 4.0 and code remains under the MIT licence, subject to the specific licences recorded for bundled third-party materials.


## Validation performed for this redesign

The following checks were run against the redesigned source:

- `node --check` passed for all 83 JavaScript files in `assets/`.
- `node --test tests/*.test.cjs` passed all 23 Node test suites.
- `python tests/browser-smoke.py` passed the homepage, course overview, placement flow, lesson interactions, dashboard, review queue, practice hub, visualization lab, textbook library, video library, prompt library, lab studio, mobile navigation, theme tokens, search and horizontal-overflow checks.
- `python tests/course-regression.py` rendered 12 course pages and 157 lessons with no JavaScript exceptions.
- `python tests/textbook-atlas-smoke.py` passed the 15-book catalogue, chapter search, interactive controls and mobile rendering.
- `python tests/book-masterclass-smoke.py` passed 53 guided chapters, two system courses, SVG controls and mobile rendering.

The Python browser tests emit a non-fatal spreadsheet-runtime warmup warning from the execution environment. The test processes themselves completed successfully with exit code 0.
