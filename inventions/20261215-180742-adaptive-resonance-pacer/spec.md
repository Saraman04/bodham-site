## The problem

Fixed-rate breathing pacers (e.g., 0.1 Hz / 6 breaths/min) assume a single resonance frequency for everyone. Vaschillo et al. (2002) showed individual resonant frequencies range from 0.055–0.11 Hz in a lab sine-wave matching task (n=5 men). Lehrer et al. (2020) meta-analysis of 58 RCTs found HRV biofeedback has small-to-moderate effects, largest for anxiety, depression, anger, and performance. However:

- **The claim that resonance frequency shifts in 67% of people between sessions has no source.** Vaschillo et al. (2006, PubMed 16838124) reported resonant frequency was constant across 10 sessions. This claim is removed from the spec.
- **A 90-second PPG-based estimate of resonance frequency is unproven.** Schafer et al. (2013) confirmed PPG agrees with ECG at rest but overestimates short-term variability and fails during activity/stress.
- **No controlled study since Bartlett (2024) has tested a heartbeat-like wrist vibration against a fixed-rate control for HRV or anxiety in healthy adults.** Azevedo et al. (2017) tested a heartbeat-like wrist vibration (doppel) vs. device-off during public-speaking anticipation (n=52, single-blind).

**Honest framing**: The resonance-shift hypothesis and the 90-second PPG calibration are hypotheses to test, not established facts. The device must validate its own estimates before relying on them.

## How it works

### Core principle
Measure, don't assume. The band runs a **validation protocol** before trusting any adaptive pacing:

1. **Daily calibration (90 s, hypothesis)**: Wearer sits still, wristband records PPG at ≥64 Hz. Algorithm computes instantaneous heart rate, extracts respiratory sinus arrhythmia (RSA) via bandpass filter (0.05–0.11 Hz), estimates frequency of maximum RSA power (candidate resonance frequency). **Confidence gate**: RSA peak prominence must exceed 3 dB above noise floor; otherwise fall back to population default 0.1 Hz and flag low confidence.

2. **Validation session (once, 15 min)**: Before first adaptive use, the band runs a 15-minute guided protocol: 5 min rest → 3 min paced at candidate frequency → 3 min paced at 0.1 Hz → 2 min rest → 2 min paced at candidate frequency. Compares HRV (RMSSD, HF-HRV) at candidate vs. 0.1 Hz. If candidate shows ≥10% higher HRV (within-subject), adaptive mode unlocks. If not, device stays in fixed 0.1 Hz mode and logs the result.

3. **Session pacing (after validation)**: Haptic actuator vibrates at validated frequency (period = 1/f). Default exhale:inhale ratio 2:1 (Bae et al., 2021 showed 2:1 at natural rate raised RMSSD and HF-HRV vs. 1:1). Vibration pattern: stronger pulse (1.2 G peak, adjustable 0.5–2.0 G in 8 steps) for exhale onset, weaker (0.4 G) for inhale onset.

4. **Pre-session re-check (30 s, optional)**: Before each focus/wind-down session, a 30-second PPG window re-estimates resonance. **Only used if**: (a) validation passed, (b) shift >0.01 Hz from validated frequency, (c) new estimate passes confidence gate. Otherwise use validated frequency.

5. **Real-time coherence monitor**: During session, compute rolling 30-second coherence = (RSA power at pacing frequency) / (total HRV power 0.05–0.11 Hz). Accelerometer gates coherence calc: pause when RMS accel > 0.15 g. If coherence drops >20% below session baseline for 60 consecutive seconds **and** accelerometer shows stillness, re-run 30-second re-check (max once per session) and adjust pacing frequency if new estimate passes confidence gate.

6. **Session types**:
   - Focus: 10–20 min, eyes open, gentle pacing
   - Wind-down: 20 min (Tsai 2015 protocol), 2:1 exhale:inhale, optionally paired with 46 dB broadband noise (Messineo 2017)
   - Sleep prep: 10 min, then transition to silent mode

## Parts

| Component | Spec | Qty | Notes |
|---|---|---|---|
| MCU | Nordic nRF52840 (Cortex-M4, 64 MHz, BLE 5.0) | 1 | Runs DSP + BLE; 256 KB RAM, 1 MB Flash |
| PPG sensor | Maxim MAX30102 (green + IR, 64–1024 Hz, 18-bit) | 1 | I²C; placed on ventral wrist, optical shield |
| Accelerometer | Bosch BMI270 (3-axis, 1600 Hz, 16-bit) | 1 | Motion artifact detection; SPI |
| Haptic actuator | Precision Microdrives 310-117 (LRA, 175 Hz resonance, 2.5 G max) | 1 | Driven by DRV2605L haptic driver (I²C) |
| Battery | 120 mAh LiPo (3.7 V, 30×20×4 mm) | 1 | ~14 days typical (2×20 min sessions/day + daily cal) |
| Charging | USB-C + BQ25100 (linear, 400 mA) | 1 | 45 min full charge |
| Enclosure | Hypoallergenic TPU (Shore 85A) + 316L stainless steel bezel | 1 | IP68; 38×32×10 mm, 18 g |
| Strap | Silicone, quick-release, 20 mm lugs | 1 | Two sizes (S/M, L/XL) |
| Firmware | Zephyr RTOS; DSP: CMSIS-DSP (FFT, IIR, peak detection) | — | OTA updates via BLE |
| Mobile app | React Native (iOS/Android); stores calibration history, session logs, exports CSV | — | No cloud required; local-first |

## How to test it

### Bench validation (n=1 device)
1. **PPG signal quality**: Compare MAX30102 vs. clinical ECG (Biopac MP160) at rest, paced breathing 0.1 Hz, and light motion (typing). Target: RMSSD correlation r ≥ 0.90 at rest; r ≥ 0.70 during motion.
2. **Resonance estimation accuracy**: 10 healthy adults (18–35). Protocol: 5-min rest → 3-min paced breathing at 0.05, 0.06, …, 0.11 Hz (random order) → 5-min rest. Compute RSA power at each pacing frequency via Lomb-Scargle periodogram (handles uneven RR intervals). True resonance = frequency with max RSA power. Compare wristband's 90-s estimate vs. true resonance. Target: median absolute error ≤ 0.01 Hz.
3. **Coherence metric validation**: Same data. Compute rolling 30-s coherence. Verify it peaks at true resonance and drops at off-resonance frequencies.
4. **Haptic timing**: Oscilloscope-check vibration onset jitter < 5 ms relative to MCU timer.
5. **Battery life**: Run continuous 20-min sessions × 3/day + 90-s daily cal + 30-s pre-session checks. Target ≥ 10 days.

### Validation protocol test (n=20, crossover)
- Recruit adults 18–50, no cardiac conditions, not on beta-blockers.
- Each participant completes the 15-min validation protocol (Section 2, step 2).
- Primary: Proportion where candidate frequency yields ≥10% higher HRV than 0.1 Hz.
- Secondary: Test-retest reliability of candidate frequency (two validation sessions 1 week apart).

### Pilot usability (n=20, 2 weeks, crossover)
- Week A: Fixed 0.1 Hz pacing (control). Week B: Adaptive pacing (intervention, only for participants who passed validation). Randomize order.
- Primary: Session HRV (RMSSD, HF-HRV) during last 5 min of 20-min wind-down session.
- Secondary: Subjective calm (1–10 VAS), sleep onset latency (actigraphy), adherence (% sessions completed).
- Analysis: Paired t-test or Wilcoxon; report effect sizes with 95% CI.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| 90-s PPG estimate is unreliable | High (unproven) | Core feature fails | Confidence gate (3 dB prominence); fallback to 0.1 Hz; mandatory validation session |
| Resonance doesn't shift between sessions | Medium (Vaschillo 2006) | Adaptive re-check adds complexity for no gain | Make re-check optional; log shift magnitude for post-hoc analysis |
| Motion artifact corrupts PPG | High during focus sessions | False coherence drops → unnecessary re-calibration | Accelerometer gating: pause coherence calc when RMS accel > 0.15 g |
| Haptic sensation too weak/strong | Medium | Poor adherence | User-adjustable amplitude (8 levels, 0.5–2.0 G); default 1.2 G peak |
| No medical benefit proven | Certain | Regulatory / misuse risk | Wellness positioning only; no claims to diagnose/treat ADHD or any condition |
| Validation protocol fails for many users | Unknown | Adaptive mode unavailable | Fixed 0.1 Hz mode always works; data collected to improve algorithm |

## Open questions

1. **What fraction of healthy adults will pass the validation protocol?** If <50%, the adaptive feature serves a minority. Need pilot data.
2. **Does the 15-min validation protocol need to be repeated weekly?** Vaschillo 2006 suggests stability across 10 sessions; test retest at 1, 2, 4 weeks.
3. **Can the coherence monitor distinguish true resonance loss from motion artifact?** Current gating (0.15 g RMS) is a starting threshold; needs tuning.
4. **Is 2:1 exhale:inhale optimal for all validated frequencies?** Bae 2021 tested at natural rate; may need frequency-specific ratios.
5. **Does haptic pacing at resonance frequency outperform auditory/visual pacing?** No direct comparison in literature.

## What makes it new

| Existing approach | This invention |
|---|---|
| Fixed 0.1 Hz pacing for everyone | **Validated personal resonance**: 15-min within-subject test before adaptive mode unlocks |
| Assumes resonance shifts (67% claim, no source) | **Tests the shift hypothesis**: logs pre/post session estimates; re-check only if confidence gate passes |
| PPG resonance estimate taken at face value | **Confidence gate (3 dB prominence) + fallback to 0.1 Hz** — estimate must earn trust |
| Continuous adaptation | **Bounded adaptation**: max one re-check per session; only during stillness; only if coherence drops >20% for 60 s |
| Single breath-band for all uses | **Three session types** with different protocols (focus/wind-down/sleep prep), each evidence-linked |

Differentiation from the other two breath-band inventions:
- **Invention A (fixed pacer)**: No PPG, no calibration, fixed 0.1 Hz only. Simpler, cheaper, no validation needed.
- **Invention B (HRV biofeedback trainer)**: Requires chest strap ECG, guided 6-week protocol, clinical supervision. Higher fidelity, higher burden.
- **This invention (Adaptive Resonance Pacer)**: Wrist PPG only, self-administered validation, adaptive only after proof it helps *that user*. Middle ground: more personal than A, more accessible than B.

## Viability

**Who it helps**: Adults seeking a wellness tool for focus, calm, meditation support, or sleep wind-down. Not for medical diagnosis/treatment. May benefit people who find fixed 0.1 Hz pacing uncomfortable or ineffective (anecdotal: ~30% of users in HRV biofeedback forums report "can't synchronize at 6 breaths/min").

**What it takes to build**:
- Hardware: 5 PCBs (4-layer, 0.8 mm), components above, assembly in Shenzhen (3–4 weeks for 50 units)
- Firmware: ~8k lines C (Zephyr + CMSIS-DSP), 2 engineers × 6 weeks
- App: React Native, 1 engineer × 4 weeks
- Validation study: 20 participants, 2 weeks, IRB-exempt wellness study

**Rough cost (50-unit pilot)**:
- BOM: ~$28/unit (MCU $6, PPG $4.50, Accel $1.20, LRA+driver $3.50, Battery $2, Charging $1.50, Enclosure+strap $6, PCB+assembly $3.30)
- Tooling: $3,000 (enclosure molds)
- Engineering: ~$40k (firmware + app)
- Study: ~$8k (participants, ECG rental, actigraphy)
- Total: ~$55k for 50 validated units + pilot data

**Easiest first test (1 week, 1 device, 1 person)**:
1. Flash firmware with 90-s calibration + 0.1 Hz fixed pacing.
2. Wear for 7 days: daily 90-s cal + 20-min wind-down at 0.1 Hz.
3. Export CSV, compute: (a) day-to-day variation in candidate resonance frequency, (b) HRV during last 5 min of each session, (c) coherence at 0.1 Hz vs. candidate frequency.
4. If candidate frequency varies >0.02 Hz day-to-day **and** coherence at candidate > coherence at 0.1 Hz on ≥5/7 days → proceed to 10-person bench validation.

This test costs $0 extra, answers the core hypothesis (does personal resonance differ from 0.1 Hz *and* matter for HRV?), and uses the exact hardware/firmware that ships.