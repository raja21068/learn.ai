# Foundations V2 — instructional depth release

## Status and scope

This is a functional upgrade to the Foundations V1 workspace. The curriculum remains 44 skills in 11 modules; the goal is more depth, not a larger catalog. All existing site files remain present, with the Foundations-specific scripts, tests and README updated. No live GitHub deployment was performed. The product is an introductory learning MVP, not an empirically validated replacement for university instruction.

## What changed

| Component | V1 | V2 |
|---|---:|---:|
| Lessons / modules | 44 / 11 | 44 / 11 |
| Distinct short-answer items (excluding placement) | 264 | 352 |
| Placement questions | 11 | 11 |
| Input-driven state simulations | 10 | 44 |
| Lesson coding labs | 44 | 44 |
| Module-level coding assignments | 0 | 11 |
| Graded project cores | 4 | 4 |
| Public Python cases across labs, sets and projects | 202 | 260 |

New question forms are one distinct recovery item and one second scheduled recall item per lesson. They are authored, not generated on demand by a language model. The assignments are introductory function-writing problems, not multi-week full applications. They cover combined skills, boundaries, input validation, stacks, search, aggregation, model evaluation and state transitions. Four capstone cores are unchanged. A design/style/edge-case reflection checklist is self-reported, never represented as automatically graded. The simulations are deterministic state manipulatives, not a full graphical debugger or a native Python interpreter. Models deliberately limit input domains (for example, small integers, simple strings, directed edges, or positive increments).

### Learning and assessment rules

- The original first transfer attempt remains immutable. A failed transfer can be followed by one original and one new alternative recovery item; a correct recovery plus a passing lab is practice evidence. If both alternatives fail, the planner exposes an explicit remediation state and does not silently mark the skill ready. All courses remain browsable; a blocked learner may study and request a fresh assessment from an educator. No endless generation of new equivalent forms is implemented.
- Hint use now persists across page navigation in the same browser. An optional help disclosure accompanies first-response assessments and module assignments. These are self-reports; client-side source and tests are public, so independence cannot be enforced or verified.
- The first recall remains due one day after the first transfer attempt. A second distinct recall is provisionally due at day 7, but is not eligible before the first recall. On a correct first recall it is scheduled six days after that response; on an incorrect first recall it is scheduled three days later, with a targeted revisit due then. A failed second recall schedules a revisit after three days. The original 30-day item remains due 30 days after the first transfer attempt. These are transparent design heuristics, not an optimized forgetting model or an experimentally validated schedule.
- Review calendar displays scheduled and due items, and confidence feedback displays observed correct/attempted counts by confidence group, excluding declared assistance. Small sample counts are descriptive, not a calibrated psychological or competence estimate.
- V2 retains V1's local storage key. It adds separate `problemSets` and `assistance` records and derives the second recall date for compatible earlier skill records. Existing progress is preserved when deployed on the same origin and storage remains available. Export includes code drafts, notes and evidence; inspect before sharing.
- Public test output now includes observed result, expected result and input on failures. Integer expectations use exact numeric equality rather than relative tolerance, with a top-level expected-type check. Floating-point expectations retain tolerance. Native download uses a fresh namespace per case, matching the browser harness. Mutation checking remains value-based and not comprehensive.

## Targeted benchmark and learning-science review

The earlier `LEARNING_OS_RESEARCH_AND_ROADMAP.md` is retained. For this release, the following official sources were rechecked; the instructional choices below are our own, not evidence that this site matches the institutions' outcomes:

- [CS50x 2026 syllabus](https://cs50.harvard.edu/x/syllabus/) and [Harvard College CS50 Fall 2026 syllabus](https://cs50.harvard.edu/college/2026/fall/syllabus/): programming assignments, automated correctness feedback, design/style evaluation and final projects. Implemented original module assignments and self-review rubrics; only behavior against public tests is automated. Human design evaluation remains missing.
- [MIT 6.0001 assignments](https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/pages/assignments/): programming problem sets and style guidance. Adopted explicit contracts, boundary cases and solution explanations; assignment breadth and rigor do not yet equal MIT's.
- [CMU Eberly Center learning principles](https://www.cmu.edu/teaching/principles/learning.html) and [teaching principles](https://www.cmu.edu/teaching/principles/teaching.html): component skills, integration, targeted practice, feedback and alignment of learning objectives with assessment. Implemented explicit lab objectives, skill integration through module sets, persistent hints and separate evidence types.
- [Carpenter, Pan & Butler (2022), The science of effective learning with spacing and retrieval practice](https://doi.org/10.1038/s44159-022-00089-1): supports the decision to provide spaced retrieval opportunities rather than relying on completion. It does not prescribe or validate this app's chosen intervals.

The earlier benchmark review includes Stanford CS229, Brilliant, freeCodeCamp, The Odin Project and Exercism. This turn did not re-enroll in those platforms or conduct a systematic review, read the full five books, or validate the psychometric properties of the items. No claim of superiority or research-established personalization is warranted.

## How to run

Extract the ZIP, enter `learnai_foundations`, run `python -m http.server 8000`, and visit `http://localhost:8000/#/foundations`. Open `#/foundations/sets` for module assignments and `#/foundations/calendar` for memory and confidence feedback. The rest of the original website remains available at `#/`. No paid APIs or application backend are required. Real in-browser execution loads pinned Pyodide over the network; download code + tests to use a local Python installation when unavailable. A local execution does not automatically update browser evidence. The worker is a convenience boundary, not a hardened sandbox for hostile code.

## Verification actually completed

- All 27 existing and new Node `.test.cjs` suites passed (includes foundations V2 engine and visual computation tests).
- All 44 input-driven visual models produced a valid initial state and passed one independently specified alternate-input expected-result check; selected invalid inputs rejected.
- Native grading: 59 reference functions, 260 public cases, with wrong output, wrong type, input mutation, large-integer error, and nested Boolean/number negative checks. The harness uses data serialized by JavaScript to match the browser wire format. This tests grading logic, not Pyodide execution.
- Chromium integration passed: old Foundations routes, new assignments and persistent rubric, generated native Python test script executed successfully, review calendar, scheduled recall eligibility, two-stage recovery, all 44 simulation mounts, and selected 390px mobile overflow checks. Worker results were deliberately mocked; no claim of real CDN runtime execution. Screenshots contain synthetic test records rather than real student progress.
- Complete legacy browser suite, full accessibility audit, independent educator review, learner study and live deployment were not completed. Public test passing is not proof of correctness for every input or evidence of durable mastery.

Reproduce:

```sh
python tools/build_foundations.py
python tools/build_foundations_v2.py
python tests/foundations-grading.py
for f in tests/*.test.cjs; do node "$f" || exit 1; done
# Python Playwright and Chromium installed:
python tests/foundations-browser.py
```

## Next acceptance gates (not shipped)

1. Independent educator review of item validity, prerequisites, simulations, accessible alternatives and assignment difficulty. Replace weak near-transfer items with richer unfamiliar tasks and equivalent delayed forms.
2. Real browser runtime check on a supported network, accessibility testing, larger multi-file projects, and reviewable design/style scoring. A secure independent assessment service is necessary if credentials are offered.
3. A consenting learner pilot with prespecified 30-day transfer outcomes, attrition and uncertainty reporting; compare against V1 while holding instructional content and exposure comparable where feasible.
4. A grounded, evaluated optional generative tutor; collaboration, mentorship and cross-device accounts remain separate engineering projects. V2's coaching remains authored and rule-based.
