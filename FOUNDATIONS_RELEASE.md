# learn/ai — Foundations release 1

**Status:** runnable, static educational MVP; not an empirically validated learning platform.

## Start

Extract this ZIP, enter `learnai_foundations`, and run `python -m http.server 8000` (Python 3). Open `http://localhost:8000/#/foundations`. The existing homepage and courses are still available at `#/`; the earlier four-topic pilot remains at `#/learning-os`. Serve the application over HTTP rather than opening `index.html` as a local file: the worker needs an appropriate web origin. The Python coding labs load pinned Pyodide 0.26.4 from jsDelivr. An internet connection is required for the first runtime load; where the runtime is unavailable, download the code and test script and run it in local Python. Locally run tests are not automatically recorded as passed in the site. No API keys, accounts, paid services or application server required for this version.

## What is included

- 11 modules, 44 new lessons, with original concepts, worked Python examples, manually authored stepwise traces, and actual example output generated using Python.
- 264 short-answer items: prediction, debugging/concept correction, transfer, recovery, day-1 recall and day-30 check for each lesson. Also 11 distinct placement items.
- 44 function-writing labs, each with public test fixtures; 186 cases in lesson labs. Four additional capstone computational cores with 16 public fixtures, for 202 total cases across 48 functions.
- 10 input-manipulable visual simulations (accumulation, binary conversion, range boundaries, insertion sorting, binary search, stacks, queues, recursion, Boolean logic, complexity). The other 34 lessons have stepped textual/code traces rather than fully manipulable visualizations.
- Explicit directed lesson prerequisites. Recommendations use goal, session budget, prior attempts, placement gaps and prerequisite evidence. No forced locks on browsing. Correct transfer or recovery plus a passing code lab establishes a *practice evidence* flag, not mastery. A failed first transfer does not pass a prerequisite; a distinct recovery item can establish practice evidence. There is only one recovery item per skill. If it also fails, the student can revisit or browse other lessons, but the planner may continue to recommend the blocked skill until new evidence becomes available; future versions need more equivalent alternate items.
- A formative placement check; immutable first transfer and delayed responses; confidence ratings; a local journal; project milestones; exportable local learning records. Recovery, review, and delayed assessments have distinct authored prompts, not a secure hold-out bank.
- Recall available after one day and delayed transfer check after 30 days from first transfer attempt (whether correct or not). Failed recall schedules a targeted revisit after another three days. This is a simple, transparent scheduling hypothesis, not an optimized spaced-repetition algorithm. No claim of a measured retention benefit.
- The learner chooses a study goal. The goal changes the priority of eligible modules and project recommendations. No claim of a personalized generative AI teacher: guidance is rule-based.

## Curriculum sequence

| Module | Four skills |
|---|---|
| Computational thinking | Algorithms, assignment, arithmetic, Boolean logic |
| Control flow | Branches, ranges, accumulators, while loops |
| Functions and contracts | Return values, scope, specifications, tests |
| Collections | Lists, strings, dictionaries, sets |
| Algorithms | Linear search, binary search, insertion sort, complexity |
| Data structures | Stacks, queues, recursion, graphs/BFS |
| Representation | Binary, masks, references, precision |
| Systems and data exchange | Parsing, exceptions, JSON, CSV |
| Engineering | Objects, interfaces, invariants, versioning model |
| Data reasoning | Statistics, sampling, classification, evaluation |
| Integrated problem solving | Aggregation, ranking, pipelines, decomposition |

This is an introductory CS/Python bridge, not a replacement for a complete university CS curriculum. It assumes English-language instruction and targets self-directed older beginners/university learners. Approximate 15-minute blocks are planning aids, not validated time estimates; longer labs may need multiple sessions.

## Educational design and source boundaries

This release operationalizes the prior `LEARNING_OS_RESEARCH_AND_ROADMAP.md` targeted benchmark and research review. It uses retrieval practice and spacing, worked examples, progressive guidance, feedback, autonomy, and reflection. The original design brief's planning targets (40–60 lessons, 100+ exercises, 3–5 projects, 8–12 modules) are met numerically. Educational quality and difficulty still require expert content review and learner evaluation. The short transfer items largely test near transfer, not far transfer or independent professional performance. The capstone cores are richer tasks, but the full application milestones remain self-reported. The previous research review was not a complete reading of the five books, exhaustive study of the 40 platforms, or systematic review. No new exhaustive literature or competitor study was performed for this implementation turn.

## Architecture

- `assets/foundations-data.js`: generated structured content; `tools/build_foundations.py`: authoring source and reference implementations. Reference implementations are not embedded in the browser curriculum data but are present in this public source package.
- `assets/foundations-engine.js`: evidence state, eligibility, local persistence, planning and metrics.
- `assets/foundations-ui.js`, `assets/foundations.css`: routes, lesson interface, practice, placement, projects, reflection and export.
- `assets/foundations-visuals.js`: input-based deterministic simulators.
- `assets/foundations-worker.js`: disposable Web Worker with Pyodide, output checks, selected input-mutation checks, loading and execution timeout managed by UI. **Not a hardened sandbox for hostile code.** Run only code you trust. Code can potentially access browser capabilities/network; no remote service or secret should be exposed. Public fixtures do not verify required algorithms or originality, nor do they exhaust all input behavior. Some short answers require the specified spelling/expression and may reject equivalent forms.
- State key `learnai-foundations-v1` is separate from previous course and pilot records. No migration is applied; the old records remain accessible through their original routes. No cloud sync. Storage failures are reported; exports contain notes and code, so review before sharing.
- Existing content, source licensing, third-party notices and GitHub Pages configuration are retained. `.git` history and generated cache files are not part of this source ZIP.

## Tests actually run

| Check | Result |
|---|---|
| Python authoring generator | 44 worked examples execute; 44 lesson and four project reference functions match their expected results |
| Native execution of worker's embedded Python grading logic | 48 reference functions / 202 cases passed; incorrect result, wrong type and input mutation rejected in selected negative controls |
| Node engine tests | Passed: prerequisite gate, guided practice, first-attempt immutability, recovery, delayed eligibility, baseline, local persistence, project namespace |
| Node visual simulations | Passed: 10 computation checks plus invalid-input guards |
| Integrated Chromium smoke test | Passed: settings, map, placement, worked steps, hint, practice, transfer, project, reflection, simulation and mobile width checks; worker replaced by deterministic mock |
| JavaScript syntax | All new files and modified app checked |
| Existing Learning OS unit tests | Passed |
| Real Pyodide CDN runtime in browser | **Not verified in this execution environment**; native harness and mock integration are not end-to-end browser execution |
| Entire legacy browser/test suite, accessibility audit, real learner evaluation | **Not completed** |

Repeat commands:

```sh
python tools/build_foundations.py
python tests/foundations-grading.py
node tests/foundations.test.cjs
node tests/foundations-visuals.test.cjs
node tests/learning-os.test.cjs
# Requires Playwright + Chromium:
python tests/foundations-browser.py
```

The browser test uses synthetic fixture records solely for testing. The preview screenshots contain that synthetic progress, not actual learner performance.

## Next quality gate (not implemented)

1. Review every explanation, short-answer key, fixture, accessibility path and prerequisite with an independent CS educator. Evaluate equivalent-answer grading, semantic constraints and mutation coverage. Run the browser's real Python runtime on a supported network/device, including timeouts, failures, and restart.
2. Expand each of the 44 skills with multiple near- and far-transfer forms, distinct delayed items, larger real programming exercises, and adaptive scaffolding. Add the missing visual interactions. Add more recovery forms, a fuller calendar, and confidence calibration analytics.
3. Recruit consenting learners and preregister a controlled comparison with the old interface, content and study time held as constant as feasible. Primary outcome: first unaided solution of a prespecified unfamiliar problem after 30 days; report attrition, missingness and uncertainty. This cannot be established through local page-view statistics or public test outcomes. Seek appropriate ethics review where required.
4. Only after validation, scale to other courses; add a grounded generative tutor with separately tested output quality, secure shared accounts, collaboration and mentorship as separate systems. No fake tutor, certification, social features or global leaderboard are shipped.

No claim that this release beats MIT, Stanford, CS50, Brilliant or any other platform is justified without comparative evaluation.
