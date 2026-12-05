## The problem
Many consciousness‑research labs measure *integrated information* (Φ) using proxies such as the Perturbational Complexity Index (PCI) or Lempel‑Ziv complexity, while separate studies quantify **sustained attention** (often called "patience") via reaction‑time variability, self‑report scales, or eye‑tracking metrics.  There is no unified, real‑time visual tool that lets researchers see how changes in patience affect Φ within the same experimental run.  Consequently, potential regimes where patience boosts or suppresses integrated information remain hidden, and hypotheses about their interaction are tested only post‑hoc.

## How it works
1. **Data streams** – The system ingests two synchronized streams:
   - *Patience score* `P(t)` computed every second from a sliding‑window of behavioural and physiological markers (e.g., click‑rate stability, pupil‑size variance, and a 5‑point self‑report slider updated via a tablet).
   - *Φ proxy* `Φ(t)` computed from the same window using a chosen algorithm (PCI, Lempel‑Ziv, or Integrated Information Decomposition). 
2. **Binning** – The continuous ranges of `P` (0‑100) and `Φ` (0‑1) are discretised into a 0.1‑unit grid (100×10 cells).
3. **Correlation heat‑map** – For each cell the Pearson correlation `r` of the last *N* samples (default N = 30 seconds) is calculated and colour‑coded (blue = ‑1, white = 0, red = +1).
4. **Dynamic display** – A D3.js heat‑map updates every second, scrolling left‑to‑right so the most recent data sits on the right edge.  Users can pause, zoom, or export the matrix as a CSV.
5. **Regime detection** – Optional thresholding highlights contiguous regions where |r| > 0.6, signalling strong positive or negative coupling.

## Parts
| Component | Specification | Role |
|-----------|----------------|------|
| **EEG cap** | 32‑channel, 500 Hz, active electrodes (e.g., BrainProducts actiCHamp) | Provides the neural signal for Φ computation |
| **Eye‑tracker** | 120 Hz, infrared (e.g., Tobii Pro Nano) | Supplies pupil‑size and fixation variance for patience scoring |
| **Computer** | Intel i7‑12700K, 32 GB RAM, SSD, GPU (NVIDIA RTX 3060) | Runs real‑time pipelines, stores buffers, renders visualization |
| **Software stack** | Python 3.11, NumPy, SciPy, MNE‑Python (EEG), OpenCV (pupil), D3.js (browser) | Implements data acquisition, metric calculation, and UI |
| **Tablet / keyboard** | 10‑inch Android tablet, custom 5‑point slider UI | Captures self‑report patience rating every 30 s |
| **Power & safety** | IEC‑60601‑1 compliant power supply, electrode gel, participant consent forms | Ensures ethical and safe operation |

## How to test it
1. **Bench test** – Simulate two sinusoidal streams with known correlation (r = 0.8) and verify the heat‑map colour matches within ±0.05.
2. **Human pilot** – Recruit 12 participants for a 20‑minute sustained‑attention task (continuous performance task).  Record EEG, eye‑tracking, and self‑reports.  Manipulate patience by inserting brief “mind‑wandering” prompts (every 5 min) and verify that the map shows a drop in `P` and a corresponding change in `Φ` correlation.
3. **AI‑agent test** – Run a reinforcement‑learning agent with a configurable “patience” parameter (discount factor γ).  Feed the agent’s internal state entropy as `Φ` and its action‑selection variance as `P`.  Confirm the map reproduces the expected monotonic relationship.
4. **Statistical validation** – For each condition compute the lag‑cross‑correlation between `P(t‑τ)` and `Φ(t)` for τ = 0‑5 s.  Expect the maximum |r| to appear at τ = 0 s if the system captures simultaneous coupling.

## Risks and limits
- **Metric validity** – Both `P` and `Φ` are proxies; a high correlation does not prove causation.  Mis‑specifying the patience algorithm can produce spurious patterns.
- **Signal noise** – EEG artifacts (blink, muscle) can distort Φ; rigorous preprocessing (ICA, band‑pass 1‑40 Hz) is mandatory.
- **Privacy** – Eye‑tracking and self‑report data are personally identifying; store only encrypted, time‑stamped blobs and delete after analysis.
- **Generalisation** – The chosen Φ proxy may not reflect true integrated information for non‑human agents; results should be interpreted per‑system.
- **Computational load** – Real‑time PCI computation can exceed 200 ms per window on a CPU‑only machine; using GPU acceleration or a reduced‑complexity proxy (e.g., LZc) mitigates overload.

## Open questions
1. Which behavioural marker (pupil variance vs. click‑rate stability) yields the most reliable patience index across tasks?
2. How does the optimal window length (5 s vs. 10 s) affect the sensitivity of the correlation map?
3. Can causal interventions (e.g., transcranial magnetic stimulation) shift the map in a predictable direction?
4. Does the coupling observed in individuals scale to group‑level dynamics in collaborative tasks?
5. What is the best colour‑mapping scheme for users with red‑green colour‑vision deficiency?

## What makes it new
- **Joint real‑time axis** – No existing dashboard plots *patience* against a Φ proxy on the same moving grid; most tools show each metric in isolation.
- **Dynamic correlation surface** – The heat‑map visualises instantaneous correlation strength, not just raw values, enabling discovery of *regimes* where patience actively modulates integrated information.
- **Cross‑modality design** – Combines neurophysiology, oculomotor data, and subjective reporting in a single, synchronised pipeline, making it usable for humans, AI agents, and hybrid neuro‑robotic systems.
- **Open‑source stack** – All components are built from freely available libraries, allowing replication and extension without proprietary licences.
