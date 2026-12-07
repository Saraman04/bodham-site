## The problem

Collaborative creative teams (design, writing, R&D) face three specific problems:
1. **Task-switching penalty**: Switching between structured (left-brain) and free-form (right-brain) work costs 40–80% productivity per switch (APA studies).
2. **Load imbalance**: One member carries disproportionate cognitive load, visible in keystroke variance (>15% drop), longer pauses (>3 sec), and vocal stress (pitch rise >20 Hz).
3. **Gridlock**: Team gets stuck on local maxima—refining one approach while better solutions lie outside the current assignment grid.

Existing tools (Trello, Notion, Miro) organize but don't respond to cognitive state. Team cognitive-load frameworks (IT Revolution, PMC articles) measure but don't prescribe interventions.

## How it works

1. **3×3 grid setup** (per project phase, 60–90 min):
   - Rows: Member A, B, C (max 3 per grid to keep swaps tractable).
   - Columns: Left-brain tasks (code, logic, editing), Right-brain tasks (sketching, brainstorming, free-writing), Constraints (budget, timeline, technical limits).
   - Each cell contains one micro-task (≤15 min).

2. **Load monitoring** (non-invasive, existing peripherals):
   - Keystroke dynamics: variance drop >15% from baseline (Python library `keyboard`).
   - Pause detection: >3‑sec gaps in active windows (local only).
   - Voice stress: pitch rise >20 Hz during meetings (local Web Audio API, no cloud).
   - Self‑report: 3‑point scale (fine/strained/overload) every 20 min.

3. **Queueing model trigger**:
   - M/M/1 queue model adapted from ED staffing: arrival rate = task completions, service rate = estimated cognitive capacity.
   - Threshold: queue length >2 or wait time >10 min → imbalance detected.

4. **Hoe‑deopbap switch**:
   - System flags imbalance, notifies team: “Load imbalance detected. Ready for a shuffle?”
   - If ≥2 members consent, system randomly reassigns all 9 cells for one 15‑min interval.
   - After 15 min, grid reverts to original assignments.
   - Switch logs: what was moved, load before/after, self‑report post-switch.

## Parts

- **Frontend**: Web app (Vue/React) showing 3×3 grid, real‑time load indicators (color‑coded), consent button for shuffle.
- **Local monitoring daemon** (Electron/Python):
  - Keystroke/pause detection (opt‑in, local only).
  - Voice stress (meeting mode opt‑in).
  - No network transmission of raw data.
- **Queueing engine**: Python `simpy` simulation updated every 5 min with task‑completion events.
- **Logging**: SQLite with columns: timestamp, member, load score (0–2), queue length, shuffle trigger (Y/N), shuffle assignments.
- **Materials**: Existing laptops + peripherals; no special hardware.

## How to test it

1. **Lab test** (1 week, 3 teams of 3 designers/writers):
   - A/B crossover: 2 days with protocol, 2 days without (grid only), counterbalanced.
   - Metrics: tasks completed per hour, NASA‑TLX cognitive load score post‑session, self‑report of breakthrough ideas (count).
   - Analysis: paired t‑test on tasks/hour and NASA‑TLX.

2. **Field test** (2 weeks, 6 remote teams):
   - Half get shuffle enabled, half get shuffle disabled (grid only).
   - Metric: Pull‑request merge rate (dev teams) or client‑approved revisions (design teams).
   - Exit survey: “Did the shuffle help unlock a stuck problem?” (Yes/No + free text).

3. **Load‑accuracy validation**:
   - Correlate keystroke variance drop (>15%) with self‑report “strained/overload” (target: r > 0.7).
   - If correlation low, fall back to self‑report only.

## Risks and limits

- **Privacy**: Keystroke/voice data must stay local, opt‑in, deletable. Start with self‑report only.
- **Over‑shuffling**: Random reassignments every 15 min would destroy flow. Limit: one shuffle per 90‑min phase, only on queue threshold.
- **Model assumptions**: M/M/1 queue assumes Poisson arrivals, exponential service—cognitive tasks aren't that tidy. Calibrate with real data in first 20 hours.
- **Team size**: Protocol works for 2–4 members. Beyond that, grid explodes; use sub‑teams.
- **Creative domains**: Tested on design/writing/dev; may not fit highly linear work (accounting, surgery).

## Open questions

1. What's the optimal shuffle duration? 15 min is a guess; test 10 vs. 20 min.
2. Does random assignment outperform targeted reassignment (e.g., move overloaded member to right‑brain column)?
3. Can the queueing model be replaced by a simple rule (e.g., if one member's load score > others' by 2 points)?
4. How to handle hybrid teams (some opt‑in monitoring, some self‑report only)?

## What makes it new

1. **Combination**: Real‑time queueing models (ED operations) + deliberate randomness (creativity research) + lightweight biometrics (keystroke dynamics) for team cognitive‑load balancing.
2. **Structured chaos**: Fixed grid (predictability) with timed, consent‑based random shuffles (surprise) — unlike pure agile or pure brainwriting.
3. **Testable mechanism**: Not a metaphor; uses verified queueing math and measurable load proxies with validation steps.
4. **Low‑cost**: No special hardware; runs on existing laptops with opt‑in local sensing.