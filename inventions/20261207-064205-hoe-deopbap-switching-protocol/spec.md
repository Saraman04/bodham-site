## The problem

Collaborative creative teams (design, writing, software R&D) face three specific, measurable problems:
1. **Task‑switching penalty**: Switching between structured (left‑brain) and free‑form (right‑brain) work costs 40–80% productivity per switch (APA meta‑analysis, Rubinstein et al. 2001).
2. **Load imbalance**: One member carries disproportionate cognitive load, visible in keystroke variance (>15% drop from personal baseline), longer pauses (>3 sec), and vocal stress (pitch rise >20 Hz during speech).
3. **Gridlock**: Teams converge on a local maximum—refining one approach while better solutions lie outside the current assignment grid—measured as >30 minutes without a new idea or task completion.

Existing tools (Trello, Notion, Miro) organize but don’t respond to cognitive state. Team cognitive‑load frameworks (IT Revolution, PMC articles) measure but don’t prescribe interventions.

## How it works

1. **3×3 grid setup** (per project phase, 60–90 min):
   - Rows: Member A, B, C (max 3 per grid to keep swaps tractable).
   - Columns: Left‑brain tasks (code, logic, editing), Right‑brain tasks (sketching, brainstorming, free‑writing), Constraints (budget, timeline, technical limits).
   - Each cell contains one micro‑task (≤15 min).

2. **Load monitoring** (non‑invasive, opt‑in):
   - Keystroke dynamics: variance drop >15% from personal 7‑day baseline (Python `keyboard` library, local only).
   - Pause detection: >3‑sec gaps in active application windows (local foreground‑window polling).
   - Voice stress: pitch rise >20 Hz during meetings (Web Audio API, local FFT, no cloud).
   - Self‑report: 3‑point scale (1 = fine, 2 = strained, 3 = overload) every 20 min via push notification.
   - Load score = max of self‑report and binary sensor alerts (1 if any sensor triggers, else 0).

3. **Queueing‑model trigger**:
   - Use an M/M/c queue adapted from ED staffing (c = number of team members).
   - Arrival rate λ = tasks completed per 5‑min window.
   - Service rate μ = estimated cognitive capacity per member (initially 2 tasks/5 min, calibrated in first 20 hours).
   - Threshold: average queue length >2 **or** wait time >10 min → imbalance detected.

4. **Hoe‑deopbap switch**:
   - System flags imbalance, notifies team: “Load imbalance detected. Ready for a shuffle?”
   - If ≥2 members consent (click “Shuffle” within 2 min), system randomly reassigns all 9 cells for one 15‑min interval.
   - After 15 min, grid reverts to original assignments.
   - Switch logs: timestamp, moved assignments, load scores before/after, post‑switch self‑report.

## Parts

- **Frontend**: Single‑page web app (Vue 3) showing 3×3 grid, real‑time load indicators (color‑coded: green/ yellow/red), consent buttons for shuffle.
- **Local monitoring daemon** (Python, packaged with PyInstaller):
  - Keystroke/pause detection (opt‑in, local SQLite store, raw data deleted after 24 h).
  - Voice stress (meeting‑mode opt‑in, processes only when meeting window active).
  - No network transmission of raw keystroke/voice data; only anonymized load‑score events sent to backend.
- **Backend queueing engine**: Flask + Redis, runs `simpy` simulation every 5 min using task‑completion webhooks from frontend.
- **Logging**: PostgreSQL table: timestamp, team_id, member_id, load_score (0–3), queue_length, shuffle_triggered (bool), shuffle_assignments (JSON).
- **Materials**: Existing laptops + peripherals; no special hardware. Backend can run on a $10/month VPS (DigitalOcean).

## How to test it

1. **Load‑proxy validation** (prerequisite, 1 week, 10 solo volunteers):
   - Correlate keystroke variance drop (>15%) with self‑report “strained/overload” (target: Pearson r > 0.7).
   - If r < 0.5, fall back to self‑report only for main trial.

2. **Lab test** (2 weeks, 3 teams of 3 designers/writers, crossover A/B):
   - Phase 1 (3 days): Team uses grid with shuffle enabled.
   - Phase 2 (3 days): Team uses grid only (no shuffle).
   - Counterbalance order across teams.
   - Metrics: tasks completed per hour (logged by system), NASA‑TLX cognitive load score post‑session, count of breakthrough ideas (self‑reported “aha” moments).
   - Analysis: paired t‑test on tasks/hour and NASA‑TLX scores (α = 0.05, power = 0.8 requires n = 9 teams; we run n = 6 as feasibility).

3. **Field test** (3 weeks, 6 remote software teams):
   - Randomly assign 3 teams to shuffle‑enabled, 3 to shuffle‑disabled (grid only).
   - Metric: Pull‑request merge rate (dev teams) or client‑approved revisions per week (design teams).
   - Exit survey: “Did the shuffle help unlock a stuck problem?” (Yes/No) + free‑text reason.

## Risks and limits

- **Privacy**: Keystroke/voice data stay local, opt‑in, deletable (clear “delete my data” button). Start first trial with self‑report only to build trust.
- **Over‑shuffling**: Limit: one shuffle per 90‑min phase, only triggered if queue threshold is met and ≥2 members consent.
- **Model assumptions**: M/M/c queue assumes Poisson arrivals, exponential service—cognitive tasks aren’t that tidy. Calibrate service rate μ with real data in first 20 hours of use.
- **Team size**: Protocol works for 2–4 members. For 5+, use multiple 3×3 grids (sub‑teams) with a coordinator role.
- **Creative domains**: Tested on design/writing/dev; may not fit highly linear, regulated work (accounting, surgery).

## Open questions

1. Optimal shuffle duration? A/B test 10 min vs. 20 min in lab trial.
2. Does random assignment outperform targeted reassignment (e.g., move overloaded member to right‑brain column)? Run a three‑arm trial: random vs. targeted vs. no shuffle.
3. Can the queueing model be replaced by a simple rule (e.g., if one member’s load score > others’ by 2 points)? Compare prediction accuracy of queue model vs. simple rule on historic lab data.
4. How to handle hybrid teams (some opt‑in monitoring, some self‑report only)? Use a weighted load score: self‑report counts double if sensor data missing.

## What makes it new

1. **Combination**: Real‑time queueing models (ED operations research) + deliberate randomness (creativity research on “structured serendipity”) + lightweight, validated biometric proxies (keystroke dynamics) for team cognitive‑load balancing.
2. **Structured chaos**: Fixed grid (predictability) with timed, consent‑based random shuffles (surprise)—unlike pure agile (flexible but predictable) or pure brainwriting (static roles).
3. **Testable mechanism**: Not a metaphor; uses verified queueing math (M/M/c from operations research) and measurable load proxies with explicit validation steps.
4. **Low‑cost**: No special hardware; runs on existing laptops with opt‑in local sensing; backend costs < $20/month for 50 teams.

## Viability

- **Who it helps**: Small creative teams (3–5 people) in design agencies, writing studios, software startups—where task‑switching and load imbalance directly impact project velocity and burnout.
- **What it takes to build**:
  - 1 full‑stack developer (3 months) for web app + local daemon + backend.
  - 1 UX researcher (1 month) for lab/field trials.
  - Total dev cost ≈ $30k (contract rates).
- **Rough cost**:
  - Infrastructure: $20/month VPS + $10/month PostgreSQL.
  - Target price: $49/month per team (or $299/year).
- **Easiest first test**:
  - Build the 3×3 grid frontend + self‑report load score (no sensors, no queueing).
  - Run a 1‑week lab trial with 2 design teams, manually triggering one random shuffle per day (simulated “imbalance”).
  - Measure tasks/hour and NASA‑TLX. If results show ≥15% improvement in tasks/hour with no increase in NASA‑TLX, proceed to sensor validation.