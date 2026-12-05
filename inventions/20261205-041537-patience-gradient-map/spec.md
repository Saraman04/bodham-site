## The problem
Consciousness research labs measure integrated information (Φ) using proxies (PCI, Lempel‑Ziv complexity), while separate studies quantify sustained attention ("patience") via reaction‑time variability, eye‑tracking, or self‑report scales. No tool exists to visualize how changes in patience affect Φ within the same experimental run. Researchers cannot see instantaneously where patience boosts or suppresses integrated information; hypotheses about their interaction are tested only post‑hoc, missing dynamic regimes that could inform conscious-state modulation.

## How it works
1. **Data streams** – Two synchronized 1 Hz streams:
   - *Patience score* `P(t)` computed from a 10‑second sliding window combining:
       - Pupil‑size variance (120 Hz eye‑tracker, band‑pass filtered 0.5‑4 Hz).
       - Response‑time coefficient of variation (keyboard/mouse during 2‑choice task).
       - Self‑report rating (5‑point Likert slider on tablet, updated every 30 s, linearly interpolated).
   - *Φ proxy* `Φ(t)` computed from the same 10‑second window using PCI (Lempel‑Ziv compression of perturbed EEG response) or LZc (Lempel‑Ziv complexity of 32‑channel EEG filtered 1‑40 Hz).
2. **Grid** – `P` range (0‑100) and `Φ` range (0‑1) are discretised into 0.1‑unit cells (100×10 grid).
3. **Correlation calculation** – For each cell, Pearson `r` of the last 30 samples (30 seconds) is computed; cells with fewer than 5 samples remain grey.
4. **Visualization** – D3.js heat‑map updates every second, scrolling left‑to‑right. Colour scale: viridis (perceptually uniform, CVD‑safe). Users can pause, hover to see `r` value and sample count, zoom, and export CSV.
5. **Regime detection** – Contiguous regions where `|r| > 0.6` for at least 5 consecutive cells are outlined in black.

## Parts
| Component | Specification | Role |
|-----------|----------------|------|
| **EEG system** | 32‑channel actiCHamp (Brain Products), 500 Hz, active electrodes, impedance <10 kΩ | Provides neural signal for Φ computation |
| **Eye‑tracker** | Tobii Pro Nano, 120 Hz, binocular, infrared illumination | Supplies pupil‑size variance for patience scoring |
| **Stimulus computer** | Intel Core i5, 16 GB RAM, running Psychtoolbox‑3 on Ubuntu 22.04 | Presents 2‑choice continuous performance task |
| **Analysis computer** | Intel i7‑12700K, 32 GB RAM, NVIDIA RTX 3060 (12 GB), SSD | Runs real‑time pipelines, stores buffers, renders visualization |
| **Tablet** | Samsung Galaxy Tab A8 (10.5"), custom web‑based 5‑point slider UI | Captures self‑report patience rating every 30 s |
| **Software** | Python 3.11, MNE‑Python (EEG preprocessing), OpenCV (pupil detection), SciPy (correlation), D3.js (browser) | Implements acquisition, metrics, and UI |
| **Safety/compliance** | IEC‑60601‑1 compliant power supply, disposable electrode gel, IRB‑approved consent forms | Ensures ethical and safe operation |

## How to test it
1. **Bench validation** – Generate two synthetic streams: `P(t) = sin(2π·0.1t) + 0.1·N(0,1)` and `Φ(t) = 0.8·P(t) + 0.2·N(0,1)`. Run for 300 s. Verify that the central cell (P≈50, Φ≈0.5) shows `r = 0.8 ± 0.05`.
2. **Human pilot** – Recruit 12 participants for a 20‑minute continuous performance task (letters displayed every 1.5 s, respond to 'X' preceded by 'A'). Insert 3 mind‑wandering prompts ("let your mind drift for 30 s") at 5, 10, 15 min. Record EEG, eye‑tracking, self‑reports. Expect map to show transient drop in `P` and a correlated dip in `Φ` coupling during drift periods.
3. **AI‑agent test** – Train a DQN agent on CartPole‑v1. Define patience as action‑selection entropy over last 10 steps (`P = -Σ p·log p`). Define Φ as Lempel‑Ziv complexity of the agent's internal hidden‑state vector (last 100 steps). Vary discount factor γ (0.9 vs. 0.99). Expect map to show stronger positive correlation for γ = 0.99.
4. **Statistical validation** – For each condition, compute lag‑cross‑correlation between `P(t‑τ)` and `Φ(t)` for τ = 0‑5 s. Expect maximum `|r|` at τ = 0 s if coupling is simultaneous; report deviation as lag‑error score.

## Risks and limits
- **Metric validity** – PCI and LZc are only Φ proxies; high correlation does not imply causal link between patience and integrated information. Mis‑specified patience algorithm (e.g., over‑weighting self‑report) yields spurious patterns.
- **Signal noise** – EEG artifacts (blink, muscle) can distort Φ; mandatory preprocessing: 1‑40 Hz band‑pass, ICA for ocular removal, automatic epoch rejection if amplitude > 150 µV.
- **Privacy** – Eye‑tracking and self‑report data are personally identifying; store AES‑256 encrypted blobs with participant ID and timestamp; delete raw data after 30 days, keeping only aggregated correlation matrices.
- **Generalisation** – PCI validated only for humans under sedation/consciousness modulation; LZc for AI agents is experimental. Results should be interpreted per‑system with explicit caveats.
- **Computational load** – Real‑time PCI requires ~200 ms per window on i7 CPU; GPU‑accelerated LZc reduces this to ~50 ms. Default to LZc for live display, PCI for post‑hoc analysis.
- **Window sensitivity** – 10‑s window balances temporal resolution and correlation stability; shorter windows increase noise, longer windows smooth transient effects.

## Open questions
1. Which patience‑marker weight (pupil variance 0.4, RT‑CoV 0.4, self‑report 0.2) yields highest test‑retest reliability across 3 task sessions?
2. Does optimal window length differ between humans (10 s) and AI agents (50 steps)? Systematic sweep needed.
3. Can causal intervention (10 Hz tACS over prefrontal cortex) shift the correlation map toward stronger positive coupling within a single session?
4. Does the observed individual coupling scale to dyadic tasks (e.g., joint attention) where two maps can be compared for synchrony?
5. Which colour map (viridis, plasma, cividis) is fastest to interpret for users with varying colour‑vision deficiency in a 10‑second identification task?

## What makes it new
- **Joint real‑time axis** – No existing tool plots a validated patience index against a Φ proxy on a single continuously updating grid; current dashboards show each metric in isolation.
- **Dynamic correlation surface** – The heat‑map visualises instantaneous correlation strength, not just raw values, enabling detection of *regimes* where patience actively modulates integrated information (positive/negative coupling).
- **Cross‑modality pipeline** – Combines neurophysiology (EEG), oculomotor data, behavioral timing, and subjective report in one synchronized stream, usable for humans, AI agents, and hybrid neuro‑robotic systems.
- **Open‑source implementation** – All components use freely available libraries (MNE, OpenCV, D3); no proprietary licenses required for replication or extension.