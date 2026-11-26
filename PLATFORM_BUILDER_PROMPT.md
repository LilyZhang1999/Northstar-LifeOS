# Copy-and-paste AI App Builder Prompt

Build a **production-quality, modular personal development tracking web platform** named **Northstar — Life & Career OS**, optimized for desktop and mobile, for a doctoral researcher transitioning into U.S. industry while building an independent technical product. The user must be able to change goals, add modules/functions later, and see progress over time based solely on real self-reported records.

## Personal context and goals

- Current date context: November 2026; target PhD graduation: Spring 2027 (~May, subject to official university deadlines).
- Background: Arizona State University PhD in Complex Adaptive Systems, Columbia MS in Earth & Environmental Engineering; research in Great Salt Lake water balance and recovery strategies, western U.S. floating PV screening, water–energy optimization, environmental data and agentic AI.
- Existing habit: the user already applies for several U.S. roles daily; **do not prescribe or invent a fixed quota**. Allow a user-defined target.
- Primary job preference: U.S. **industry/consulting**, especially water resources modeling, energy systems optimization, renewable energy assessment, environmental data science and AI applications (not a postdoc-first strategy).
- Independent product ambition: build and retain ownership of a legitimate, reproducible **Water–Energy Scenario Explorer** / scientific decision-support product, while maintaining employment and immigration compliance.
- Long-term vision: combine the symbolic meanings of **The World (achievement, mastery, autonomy, meaningful work)** and **Ten of Cups (belonging, healthy relationships, calm, sustainable happiness)**. Neither should be sacrificed for the other.

## Operating philosophy: six Dan Koe-inspired principles

1. **Identity and vision first:** 10-year identity -> 3-year outcomes -> 6-month projects -> weekly Gates -> daily actions. Identity must be editable.
2. **Protect deep work:** a configurable daily/weekly focus block; track minutes and quality, never require nonstop work.
3. **Learn by building:** track learning problems, applied skills, commits, demos and outputs rather than merely hours of content consumption.
4. **Measurable projects:** each project has a deliverable, definition of done, evidence link, status, priority, optional dependencies and editable date. Do not equate tasks of wildly different importance.
5. **Supportive environment:** track sleep, energy, mood, autonomy, boundaries and relationship quality as optional self-reflections. Never diagnose or pressure the user.
6. **Iterate experimentally:** weekly and monthly reviews identify evidence, missed Gates, likely cause (system/fatigue/avoidance/external dependencies/low value), and exactly one next experiment.

## Four pillars / goal hierarchy

A. **PhD & Publications (short horizon Spring 2027):** Great Salt Lake hydrology and economics manuscript; validation and figures; Roadmap paper; agentic AI research; dissertation chapters, advisor revisions, committee/administrative gates, final defense. All official dates must be user-entered or explicitly verified; unknown deadlines are **Unconfirmed**, not fabricated.

B. **U.S. Career & Work Authorization:** already-existing daily job applications; role matching; resume versions; job pipeline from saved -> applied -> screening -> interview -> offer/rejected; follow-ups and contacts; interview practice; work authorization checklist (e.g. confirm OPT eligibility and relevant dates with the school); long-term NIW evidence catalog with source links. This app must never decide immigration eligibility or imply that I-140 approval confers work authorization.

C. **Python, AI & Independent Product:** Python packaging, pytest, Git/GitHub, SQL, scientific reproducibility, Streamlit/FastAPI as needed, evidence-grounded AI and model evaluation. Track an MVP with code, tests, README, demonstration and verification Gates. Track permissions/IP approval before using graduate-lab data or employer code. Avoid feature creep.

D. **Wellbeing & Relationships:** sustainable routines; sleep, movement, personal boundaries, rest without guilt, relationship quality and autonomy. These are equally valid life outcomes, not secondary to professional KPIs.

For medium horizon (2027–2030), include entering and growing in industry/consulting, building real product-user feedback, strengthening engineering skills and maintaining lawful status. For long horizon (2030–2036), include expertise, economic autonomy, stable life, supportive relationships and freedom of choice. **All content must be user-editable.**

## Required screens

1. **Overview:** editable North Star statement; current week evidence-based KPI summary; one primary focus; upcoming Gates; jobs pipeline; recent wins; paired 'achievement' and 'wellbeing' measures; no simulated history.
2. **Daily Check-in:** date; deep-work minutes; job applications; Python/AI learning minutes; product-building minutes; sleep hours; energy, mood, autonomy and social connection ratings (optional, 1–5); main achievement; main friction; next priority. Distinguish null/unlogged from true numeric zero. Allow edit/delete/backfill.
3. **Goals & Milestones:** fully flexible goals by pillar and horizon, CRUD, milestones/Gates, evidence URLs, due dates, status, dependencies, subtasks, configurable weights/priority. Completion history must have timestamps.
4. **Job CRM:** company, role, URL, location, track, level, salary (optional), sponsor/work authorization policy (unknown permitted), application date, stage, next action, follow-up date, recruiter, resume version, notes. Stage conversions over time.
5. **Skill / Build Tracker:** technical competencies, project repository link, issues, features, tests, demos, skill evidence and implementation log. One active primary product, other ideas in backlog.
6. **Weekly Review:** wins, evidence, gates closed, blockers, energy and wellbeing, root-cause category, changes to next week, one experiment. Show previous review and whether the experiment worked.
7. **Monthly / Quarterly / Annual Reviews:** compare against the user's own baseline. Include professional results and personal wellbeing, never rank the user against others.
8. **Time-series Analytics:** choose metric and time window (7, 30, 90, 180, 365 days, custom); daily charts, rolling 7-day averages where appropriate, monthly aggregates, cumulative manuscripts or Gate completions, job application and interview conversion, product shipped features, energy/mood/autonomy over time. Clearly show missing data, sample size, and avoid misleading interpolation. Add data annotations (job offer, paper submission, defense, release).
9. **Vision & Principles:** editable 6-month, 3-year, 10-year statements, anti-goals/boundaries, six principle reminders, evolving identity.
10. **Settings / Data:** export and import JSON, CSV exports, backup/restore, privacy controls, timezone America/Phoenix as an editable default; empty initial logs, no fake achievements.

## Data architecture / extensibility

Design separate but linked entities: `user_settings`, `visions`, `pillars`, `goals`, `milestones`, `daily_logs`, `jobs`, `job_stage_events`, `skills`, `products`, `product_features`, `weekly_reviews`, `experiments`, `activity_events`.

- Use stable UUIDs, created/updated/completed timestamps, schema migration strategy, validation, safe input handling, a documented state and storage layer.
- Build reusable components, clear APIs, accessible forms, responsive layout and automated tests for CRUD, calculations, exports and migrations.
- Prefer a local-first or privacy-first architecture with reliable backups; do not store sensitive immigration identifiers or therapeutic notes by default.
- If multi-device login is requested in a later iteration, propose a backend such as Supabase/PostgreSQL with row-level security, authentication, encryption in transit, backup/restore and per-user isolation. Implement proper access rules rather than a decorative login screen.
- Make feature modules easy to enable/disable, including future modules such as financial planning, FE/PE preparation, mentoring, products, personal knowledge management, habit experiments and advanced analytics.
- Never hardcode the user's career targets, degree dates, job quotas or performance levels as immutable assumptions.

## Visual design

Use a quiet, sophisticated editorial style: warm off-white background, forest green, muted slate, restrained terracotta; highly readable typography, generous whitespace, calm information density. Left navigation on desktop, responsive mobile navigation. Do not gamify emotional wellbeing with aggressive streaks, leaderboards or guilt-inducing red alerts. Use purposeful progress bars, timeline charts, evidence cards and simple inline editing. Clear empty states and no fabricated progress.

## Build sequence / acceptance criteria

**MVP (deliver now):** functional overview, daily check-in, editable goals/Gates, job CRM, weekly reviews, vision, real charts, reliable persistence, JSON backup/restore and CSV export. Seed initial goal templates only, all statuses uncompleted and logs empty.

**Phase 2:** skills/projects module, date-scoped monthly review, job funnel and milestone event-series graphs, goal dependencies, configurable alerts, search/filter, privacy-safe account sync.

**Phase 3:** optional external connectors, annual progress narrative, advanced trends, job resume versions, product adoption metrics and customizable modules.

Verify that a user can: add/edit/delete a goal and Gate; record today's metrics; see the real point appear on the chart; add a job and advance its stage; write a weekly review; edit vision; export a JSON file, reset/import it and recover the same records; do these workflows on a phone. Data must never show fake historical activity. Provide clean editable source code, README and a short future-extension guide.