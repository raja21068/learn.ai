# Learning OS: research-to-implementation audit

Status: a working, limited Python learning-science pilot integrated with the existing learn/ai website. This is not a world-leading, validated platform or a complete implementation of the supplied product strategy.

## 1. Benchmarks inspected

These are documented features of public pages, not results of a controlled comparison or complete hands-on enrollment in 40 platforms. Design choices below are our own.

| Benchmark and inspected source | Observed feature | Implementation decision / acceptance test |
|---|---|---|
| [Harvard CS50 syllabus](https://cs50.harvard.edu/x/syllabus/), [debugging lecture](https://cs50.harvard.edu/x/notes/2/) | Problem sets, projects, feedback and debugging support | Require actual debugging and an independent task; assess projects separately from lesson completion. Pilot: debugging and transfer items, project rubrics. Remaining: substantial graded problem sets. |
| [MIT 6.006 syllabus](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/syllabus/), [course materials](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/) | Prerequisite check, practice, assignments and exams | Explicit prerequisite links, diagnostics, rigorous assessments; do not treat prerequisites as mastered after exposure. Pilot map uses suggested order only. |
| [Stanford CS229](https://cs229.stanford.edu/), [archived schedule](https://cs229.stanford.edu/syllabus-new.html) | Statistical foundations and practical projects with written reporting | Future ML path must include derivations, experimental controls and reproducible research reports. |
| [Brilliant FAQ](https://brilliant.org/faq/) | Interactive problems and tutor guidance | Show one worked step at a time, ask before explaining; pilot implements rule-based hinting rather than a language model. |
| [freeCodeCamp](https://www.freecodecamp.org/learn/full-stack-developer-v9), [checkpoint certifications](https://www.freecodecamp.org/news/introducing-freecodecamp-checkpoint-certifications/) | Progressive skill practice and assessment | Separate practice, transfer and project evidence. No certificate claims from a few questions. |
| [The Odin Project Foundations](https://www.theodinproject.com/paths/foundations/courses/foundations) | Tool setup, Git and real projects | Projects have briefs and explicit checklists. Add actual version control and code review later. |
| [Exercism getting started](https://exercism.org/docs/using/getting-started/), [exercise unlocking](https://exercism.org/docs/building/product/unlocking-exercises/) | Concept-based exercises and mentor assistance | Build alternative tasks, meaningful feedback and mentorship; human mentoring remains unimplemented. |

The other named platforms in the original brief remain in the benchmark backlog. Do not infer that they lack a feature merely because it was not checked. No claim of superiority is warranted.

## 2. Learning science and design decisions

| Source consulted | Operational requirement |
|---|---|
| [Make It Stick companion chapter resources](https://www.retrievalpractice.org/make-it-stick) | Require retrieval attempts; avoid using rereading as a proxy for learning. |
| [How Learning Works: CMU research-based principles](https://www.cmu.edu/teaching/principles/learning.html) | Surface prior knowledge, component skills, feedback, motivation and self-monitoring. |
| [Cambridge Handbook of the Learning Sciences: introduction](https://www.cambridge.org/core/books/abs/cambridge-handbook-of-the-learning-sciences/an-introduction-to-the-learning-sciences/7A4FB448A227012F5D0A0165375380D7), [scaffolding chapter](https://www.cambridge.org/core/books/abs/cambridge-handbook-of-the-learning-sciences/scaffolding/5AE10BE45F8CA2D5D69B0B0D42C69D59) | Provide guided steps followed by less supported tasks; add situated practice and eventually collaboration. |
| [Carpenter et al. (2022), The science of effective learning with spacing and retrieval practice](https://doi.org/10.1038/s44159-022-00089-1) | Schedule delayed recall and measure delayed performance. Chosen intervals are engineering hypotheses, not universal optimal intervals. |
| [Dunlosky et al. (2013), Improving Students' Learning With Effective Learning Techniques](https://doi.org/10.1177/1529100612453266) | Prioritize practice testing and distributed practice over passive reading. |
| [Shin et al. (2023), The Effects of Worked-Out Example and Metacognitive Scaffolding on Problem-Solving Programming](https://doi.org/10.1177/07356331231174454) | Provide worked examples, reduced scaffolding and reflection in programming. |

Limits: accessible book companion pages, chapter descriptions and published research were consulted; complete books were not read. The other books and cited studies in the brief remain for a formal review. None of these studies validates this particular platform or the chosen schedule. No claim of neuroscience-based personalization or learning-style matching is made.

## 3. What this implementation actually does

- Existing site and all existing content remain intact; new route `#/learning-os` adds an integrated pilot.
- Four introductory Python skills; a directed prerequisite map with suggested order, not enforced mastery prerequisites.
- Five distinct authored items per skill (prediction, debugging, transfer, delayed recall and delayed transfer), four stepped examples, three project briefs, local reflection journal.
- User-selected goal and time budget. Time budget limits the recommended number of review tasks and new topic. Goal is recorded, not yet used to select a different curriculum. The next action responds to due reviews and incorrect transfer attempts.
- First response on independent tasks is retained. A delayed recall item becomes eligible after one day and a distinct delayed item after 30 days from first transfer attempt. No earlier eligibility. One item per assessment is too weak for a reliable proficiency estimate. The existing site's longer review schedule remains separate.
- Local project checklists and learner-entered evidence, not automated project grading. Existing coding labs remain available via links.
- Rule-based coaching, no claims of generative AI. Notes and evidence stay in browser storage; export is available. No accounts, cross-device sync, server execution or collaboration.
- New UI uses existing color tokens. The change is deliberately functional, not another wholesale cosmetic redesign.

## 4. Requirement matrix and release gates

| Requirement | Status | Acceptance criteria for next release |
|---|---|---|
| Assessment and prior knowledge | Existing placement + limited pilot | Diagnostic sampling across explicit skills, use results to recommend remediation; evaluate reliability |
| Personal learning map | Limited pilot | Map all courses to skill IDs and reviewed prerequisites, detect cycles, model missing competencies |
| Adaptive teaching | Limited pilot | Choose scaffold level using evidence; evaluate alternatives on held-out tasks |
| Visual teaching | Existing widgets + four step examples | Every pilot topic has accessible stepwise visual demonstration with explanation |
| Practice and feedback | Existing plus four-topic pilot | Large distinct item banks with semantic grading, counterexamples, hints and misconception tags |
| Long-term memory | Existing scheduler plus limited separate delayed pilot | Multiple distinct items per skill, adaptive intervals tested, missing outcomes tracked |
| Independent mastery | Limited pilot | Use multiple unseen tasks, rubric and evidence source; independent work is not enforceable in a local client |
| Projects | Self-assessment pilot | Real artifacts, runnable tests, design and explanation rubric; no false grading claims |
| AI teacher | Not implemented | Optional local model or secured service, ground in reviewed lesson material, evaluate hallucination and hint leakage |
| Community, mentoring and portfolio | Not implemented (project reflections only) | Secure authentication, moderated participation, accessibility, privacy, mentor workflow |
| Curriculum breadth | Existing course catalog | Author missing fundamentals/core CS subjects with reviewed exercises; do not replace existing courses with placeholders |
| Education research | Protocol below, no results | Pilot users, consent, pre-registered outcomes and reproducible analysis |

## 5. Proposed validation protocol

Recruit consenting university-level beginners. Specify sample size from a power analysis for a meaningful educational effect, not a convenient target. Randomly allocate to existing site versus redesigned learning flow while holding content and intended practice time as constant as possible. Use blinded scoring for open-ended tasks where feasible. Assess pretest, immediate transfer, delayed recall and delayed transfer after 30 days with distinct, equivalent task forms. Primary endpoint: proportion of enrolled learners who independently solve a prespecified unfamiliar transfer task at day 30; report completion/attrition separately and conduct a missing-data sensitivity analysis. Secondary endpoints: debugging, project rubric, confidence calibration, cognitive load and motivation. Define assessment rubric and analysis before recruitment; report confidence intervals and limitations. Local self-reported pilot evidence is not equivalent to study data. Do not upload identifiable records or conduct research without appropriate ethics review and consent.

## 6. Run and verify

Serve with `python -m http.server 8000` and navigate to `http://localhost:8000/#/learning-os`. No API key or server installation required. Run `node tests/learning-os.test.cjs` and (with Playwright and Chromium installed) `python tests/learning-os-browser.py`. Both passed during this revision. The full legacy test suite was attempted but did not finish in the available execution window; it is not reported as passing for this revision. Browser test isolates local scripts from network dependencies and is not a full runtime or accessibility audit.

Archive contains project working source and assets, excluding Git history, the backup of the older site and generated test caches/screenshots under tests/artifacts. The previous archive remains untouched. No live deployment performed.
