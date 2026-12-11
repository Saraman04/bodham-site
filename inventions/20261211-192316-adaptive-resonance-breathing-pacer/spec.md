## The problem
Fixed-rate breathing pacers (e.g., 6 breaths/min = 0.1 Hz) assume a single resonance frequency for everyone. Lehrer & Gevirtz's standard resonance assessment uses a stepwise sweep of ~5 rates, each held for 2+ minutes, because low-frequency HRV power (the resonance marker) needs ~2 minutes per rate to stabilize. Capdevila 2021 found resonance frequency shifts between sessions in 67% of people (median shift ~0.5 breaths/min). Depoorter 2026 reports ICC = 0.10 for resonance frequency across sessions, but also notes ~75% of individuals stay within ±0.5 breaths/min; the two studies disagree on shift magnitude. A single calibration therefore becomes suboptimal quickly. Existing wearables (doppel, heartresonance.app, MDPI Sensors 2012 protocols) either use fixed rates or require lengthy lab-style sweeps each session.

## How it works
**Device**: Wristband with PPG (green + IR), 3-axis accelerometer, LRA (linear resonant actuator) or ERM haptic driver, BLE MCU, rechargeable Li-poly cell.

**Session flow**
1. **Resonance check at session start and after confirmed context change** – Not a full sweep. Uses the *last known good rate* as anchor.
   - Step A (anchor check): Breathe at last known resonance rate for 90 seconds (≈9 breaths at 0.1 Hz). Compute *heart-rate swing per breath* (max RR − min RR within each breath cycle, median across breaths). If swing ≥ 80% of personal best swing (stored from prior sessions), keep this rate; skip to guided breathing.
   - Step B (micro-sweep, only if anchor fails twice in a row): Test 3 rates — last known rate ±0.5 breaths/min (e.g., 5.5, 6.0, 6.5 breaths/min). Each rate held for 90 seconds (≈9 breaths). Metric: median heart-rate swing per breath (RSA amplitude). Rate with highest median swing wins.
   - *Rationale*: Heart-rate swing (RSA amplitude) responds within a few breaths and can be measured per breath; 90 s gives ~9 cycles, enough for a stable median. LF-HRV power needs ~2 min/rate for spectral resolution; we avoid it for brief checks. The anchor-first design works under both Capdevila (large shifts) and Depoorter (small shifts, poor ICC).
2. **Guided breathing** – Vibrotactile cue at the detected resonance rate:
   - Envelope: default 1.5:1 exhale:inhale (e.g., 6 breaths/min → inhale 4 s, exhale 6 s). User-selectable 1:1, 1.5:1, 2:1 in app. Bae 2021 (n=28) found HF-HRV increase at *natural* rate with achieved ratio 1.33 (target 2:1); Meehan & Shaffer 2024 found no HRV difference for 1:2 vs 1:1 at 0.1 Hz. Default hedges to 1.5:1.
   - Carrier: 160 Hz sinusoid (LRA resonant frequency), *continuous* during the exhale phase only, shaped by a raised-cosine envelope (no double-pulse). This separates the carrier (160 Hz, tactile channel) from the breathing envelope (0.1 Hz, timing channel), avoiding perceptual fusion with heartbeat (~1–2 Hz).
   - Amplitude: user-calibrated "just noticeable" level (initial ramp 0–100% in 5 s).
3. **Adaptive maintenance**
   - Continuous HRV coherence proxy: rolling 60-s RMSSD / mean RR ratio (updated every 10 s).
   - If coherence drops >20% from session baseline for 2 consecutive windows → trigger **anchor check** (Step A, 90 s at current rate). If anchor fails twice in a row → micro-sweep (Step B).
   - Scheduled anchor check every 10 minutes (90 s at current rate).
   - Context change: accel magnitude >0.3 g sustained 5 s + HR shift >10 bpm → anchor check.
   - User can defer any check via double-tap (skips one cycle, logs deferral).

**Outputs**: BLE stream of RR intervals, detected resonance rate, coherence index, cue timestamps. On-device log (circular buffer, 24 h) for later sync.

## Parts
| Component | Spec / Part Example | Qty | Notes |
|---|---|---|---|
| MCU + BLE | Nordic nRF52840 (Cortex-M4, 1 MB flash) | 1 | Runs DSP, BLE, haptic timing |
| PPG AFE | Maxim MAX30102 (green + IR) | 1 | 100 Hz sample, 18-bit |
| Accelerometer | ST LIS3DH (3-axis, 100 Hz) | 1 | Activity / context detection |
| Haptic actuator | LRA: Nidec LA08F (spec sheet 160 Hz resonance, verify start-up <15 ms) or ERM: Precision Microdrives 310-117 | 1 | LRA preferred for crisp 160 Hz tone |
| Haptic driver | TI DRV2605L (LRA) or DRV2603 (ERM) | 1 | I²C, waveform memory |
| Battery | 120 mAh Li-poly (3.7 V, 8 mm × 20 mm × 30 mm) | 1 | Estimated 10–12 h active (PPG 100 Hz + BLE 1 Hz + haptic 15% duty); *to be validated* |
| Charging | USB-C + TP4056 (CC/CV, 100 mA) | 1 | 5 V input |
| Enclosure | TPU 90A overmold on PC/ABS core, IP68 | 1 | Wrist strap: silicone 22 mm quick-release |
| PCB | 4-layer, 0.8 mm, flex-rigid for curved fit | 1 | Antenna keep-out on top layer |
| Firmware | Zephyr RTOS, custom DSP (peak-valley RSA, RMSSD) | – | OTA via BLE DFU |

## How to test it
**Bench validation** (n=10 healthy adults, within-subject)
1. **Resonance detection accuracy** – Compare device's anchor + micro-sweep vs. gold-standard 5-rate 10-min sweep (Lehrer protocol) in lab. Primary outcome: agreement of detected resonance rate (Bland-Altman, ±0.5 breaths/min equivalence margin).
2. **Cue perceptibility** – Psychophysical threshold for 160 Hz continuous tone at wrist (method of limits, n=20). Target: ≤0.3 N normalized amplitude.
3. **HRV response** – 2-arm crossover: (A) adaptive pacer vs (B) fixed 6 breaths/min pacer. 10-min sessions, 30-min washout. Outcomes: session-average RMSSD, LF/HF ratio, self-reported calm (VAS 0–100). n=30 for 80% power to detect d=0.5.
4. **Adherence / annoyance** – 7-day field deployment (n=20). Log: sessions started, completed, abandoned; reason codes. Target: ≥80% completion, <10% "annoying" ratings.

**Algorithm unit tests** (CI pipeline)
- Synthetic RR series with known RSA peak → verify anchor+micro-sweep selects correct rate ≥90% of runs.
- Coherence drop detector: inject 20% RMSSD decline → trigger within 2 windows.
- Context change detector: replay recorded accel+HR from sit→stand→walk transitions → trigger ≤5 s after transition.

## Risks and limits
1. **Anchor check (90 s) is not a validated resonance assessment**. RSA amplitude per breath stabilizes in ~3–5 breaths; 90 s gives ~9 breaths at 0.1 Hz. This may miss the true peak if the resonance curve is broad or noisy. Mitigation: seed last known rate from prior sessions (stored locally); if no prior, fall back to 6 breaths/min.
2. **Re-check every 10 min interrupts calm**. Anchor check is 90 s; user can defer via double-tap (logs deferral).
3. **Exhale:inhale ratio evidence is thin**. Default 1.5:1; user-selectable 1:1, 1.5:1, 2:1. No claim of superiority.
4. **160 Hz carrier may feel like heartbeat to some users**. Doppel 2017 (single-blind RCT, n not in excerpt) showed heartbeat-like vibration reduced anxiety vs. device-off during public-speech anticipation; we use 160 Hz (faster than heartbeat) and restrict to exhale only to reduce confusion.
5. **PPG motion artifact during activity**. Accelerometer used for context detection and artifact flagging; RR intervals flagged during high motion excluded from coherence calculation.
6. **Battery life unvalidated**. 120 mAh estimate 10–12 h; needs bench measurement.
7. **Nidec LA08F 160 Hz resonance and start-up time need datasheet confirmation**.

## Open questions
1. What is the minimum number of breaths for a stable median RSA amplitude? Pilot data needed.
2. Does 160 Hz continuous tone on exhale only remain perceptible at low amplitudes during movement?
3. How does skin contact pressure affect PPG quality and haptic coupling in daily wear?
4. Can the anchor-check threshold (80% of personal best swing) be personalized adaptively?
5. What is the real-world battery life with BLE streaming vs. logging only?

## What makes it new
- **Anchor-first resonance check**: Uses last known good rate as primary check (90 s), only sweeps ±0.5 breaths/min if anchor fails twice. Works under both high-shift (Capdevila) and low-shift/high-variability (Depoorter) regimes.
- **RSA amplitude per breath as brief-check metric**: Heart-rate swing (max−min RR per breath) responds in 3–5 breaths, enabling 90-s checks; avoids LF-HRV spectral resolution limits.
- **Carrier–envelope separation**: 160 Hz sinusoid *only during exhale*, raised-cosine shaped. Carrier (tactile) and envelope (breathing timing) are perceptually distinct; no "lub-dub" double-pulse at breathing rate.
- **Context-aware micro-checks**: Accelerometer + HR shift triggers anchor check, not full sweep.
- **User-deferrable interruptions**: Double-tap skips one check cycle, logs deferral for adherence analysis.

## Viability
**Who it helps**: People seeking a wellness tool for focus, calm, meditation support, sleep wind-down, or emotional regulation. Includes adults with ADHD traits (haptic cueing shows modest sustained-attention improvement in lab studies, e.g., MDPI Diagnostics 2022; preliminary, short-term). *Not a medical device; no claims to diagnose or treat any condition.*
**What it takes to build**:
- Firmware: Zephyr RTOS on nRF52840; DSP for peak-valley RSA detection (per breath), RMSSD, Lomb–Scargle (optional, for offline validation), BLE streaming, haptic waveform synthesis.
- Hardware: 4-layer flex-rigid PCB, PPG + accel + LRA driver, 120 mAh Li-poly, USB-C charging, TPU/PC-ABS enclosure, silicone strap.
- App: BLE pairing, session log, rate history, ratio selector, deferral log, data export (CSV).
**Rough cost** (1k units): MCU $6, PPG $4, accel $1.50, LRA+driver $3, battery $2, PCB+assembly $8, enclosure+strap $5, misc $3 → ~$32.50 BOM. Tooling (molds, flex-rigid PCB) ~$15k–25k.
**Easiest first test**: Build a breadboard (nRF52840 DK + MAX30102 + LRA + DRV2605L). Run the anchor-check algorithm on 5 volunteers: record RSA amplitude per breath at 5.5, 6.0, 6.5 breaths/min (90 s each), compare to 10-min Lehrer sweep. Validate that 90-s median RSA rank-order matches the sweep's LF-power peak. Cost: ~$200 parts, 2 weeks firmware.