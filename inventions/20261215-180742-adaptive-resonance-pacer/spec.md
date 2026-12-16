## The problem

Fixed-rate breathing pacers (e.g., 0.1 Hz / 6 breaths/min) assume a single resonance frequency for everyone. Vaschillo et al. (2002) showed individual resonant frequencies range from 0.055–0.11 Hz in a lab sine-wave matching task (n=5 men). Lehrer et al. (2020) meta-analysis of 58 RCTs found HRV biofeedback has small-to-moderate effects, largest for anxiety, depression, anger, and performance. However:

- The claim that resonance frequency shifts in 67% of people between sessions has **no source** in the provided literature. Vaschillo et al. (2006, PubMed 16838124) reported resonant frequency was constant across 10 sessions.
- A 90-second PPG-based estimate of resonance frequency is **unproven**. Schafer et al. (2013) confirmed PPG agrees with ECG at rest but overestimates short-term variability and fails during activity/stress.
- No controlled study since Bartlett (2024) has tested a heartbeat-like wrist vibration against a fixed-rate control for HRV or anxiety in healthy adults. Azevedo et al. (2017) tested a heartbeat-like wrist vibration (doppel) vs. device-off during public-speaking anticipation (n=52, single-blind).

**Honest framing**: The resonance-shift claim and the 90-second PPG calibration are hypotheses to test, not established facts.

## How it works

1. **Daily calibration (90 s)**: Wearer sits still, wristband records PPG at ≥64 Hz. Algorithm computes instantaneous heart rate, extracts respiratory sinus arrhythmia (RSA) via bandpass filter (0.05–0.11 Hz), and estimates the frequency of maximum RSA power (candidate resonance frequency).
2. **Session pacing**: Haptic actuator vibrates at the calibrated frequency (period = 1/f). Default exhale:inhale ratio 2:1 (Bae et al., 2021 showed 2:1 at natural rate raised RMSSD and HF-HRV vs. 1:1). Vibration pattern: stronger pulse for exhale onset, weaker for inhale onset.
3. **Pre-session re-check (30 s)**: Before each focus/wind-down session, a 30-second PPG window re-estimates resonance. If shift >0.01 Hz from daily calibration, use new value.
4. **Real-time coherence monitor**: During session, compute rolling 30-second coherence = (RSA power at pacing frequency) / (total HRV power 0.05–0.11 Hz). If coherence drops >20% below session baseline for 60 consecutive seconds, re-run 30-second re-check and adjust pacing frequency.
5. **Session types**:
   - Focus: 10–20 min, eyes open, gentle pacing
   - Wind-down: 20 min (Tsai 2015 protocol), 2:1 exhale:inhale, optionally paired with 46 dB broadband noise (Messineo 2017)
   - Sleep prep: 10 min, then transition to silent mode

## Parts

| Component | Spec | Qty | Notes |
|---|---|---|---|
| MCU | Nordic nRF52840 (Cortex-M4, 64 MHz, BLE 5.0) | 1 | Runs DSP + BLE; 256 KB RAM, 1 MB Flash |
| PPG sensor | Maxim MAX30102 (green + IR, 64–1024 Hz, 18-bit) | 1 | I²C; placed on ventral wrist, optical shield |
| Accelerometer | Bosch BMI270 (3-axis, 1600 Hz, 16-bit) | 1 | Motion artifact detection; SPI |
| Haptic actuator | Precision Microdrives 310-117 (LRA, 175 Hz resonance, 2.5 G) | 1 | Driven by DRV2605L haptic driver (I²C) |
| Battery | 120 mAh LiPo (3.7 V, 30×20×4 mm) | 1 | ~14 days typical (2×20 min sessions/day) |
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

### Pilot usability (n=20, 2 weeks)
- Recruit adults 18–50, no cardiac conditions, not on beta-blockers.
- Week 1: Fixed 0.1 Hz pacing (control). Week 2: Adaptive pacing (intervention). Randomize order (crossover).
- Primary: Session HRV (RMSSD, HF-HRV) during last 5 min of 20-min wind-down session.
- Secondary: Subjective calm (1–10 VAS), sleep onset latency (actigraphy), adherence (% sessions completed).
- Analysis: Paired t-test or Wilcoxon; report effect sizes with 95% CI.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| 90-s PPG estimate is unreliable | High (unproven) | Core feature fails | Fallback: use population default 0.1 Hz; flag low-confidence estimates (RSA peak prominence < 3 dB) |
| Resonance doesn't shift between sessions | Medium (Vaschillo 2006) | Adaptive re-check adds complexity for no gain | Make re-check optional; log shift magnitude for post-hoc analysis |
| Motion artifact corrupts PPG | High during focus sessions | False coherence drops → unnecessary re-calibration | Accelerometer gating: pause coherence calc when RMS accel > 0.15 g |
| Haptic sensation too weak/strong | Medium | Poor adherence | User-adjustable amplitude (8 levels); default 1.2 G peak |
| No medical benefit proven | Certain | Regulatory / marketing risk | Position as wellness tool; no claims re: ADHD, anxiety, sleep disorders |
| Single-blind placebo hard | High | Pilot cannot isolate haptic effect | Future RCT: sham vibration (random pattern, same duty cycle) |

## Open questions

1. **Calibration duration**: Is 90 s enough? Test 30 s, 60 s, 90 s, 120 s in bench validation.
2. **Coherence threshold**: Is 20% drop over 60 s the right trigger? Sweep 10–30% drop, 30–120 s windows.
3. **Exhale:inhale ratio**: Bae et al. (2021) used 2:1 at *natural* rate. Does 2:1 at *resonance* frequency work better? Test 1:1, 3:2, 2:1, 5:2.
4. **Population defaults**: If calibration fails, what default? 0.1 Hz? Sex/age-adjusted? (Vaschillo 2002: men 0.055–0.11 Hz; women not studied.)
5. **Long-term drift**: Does resonance shift over weeks/months? Track daily calibration values in pilot.
6. **Blinding**: Can a sham vibration pattern feel similar but lack respiratory entrainment?

## What makes it new

| Feature | Existing (Vaschillo/Lehrer HRV biofeedback) | Adaptive Resonance Pacer |
|---|---|---|
| Resonance determination | Lab: sine-wave breathing + ECG, 10–20 min | Wrist PPG, 90 s daily + 30 s pre-session |
| Pacing modality | Visual / auditory / therapist-guided | Haptic (wrist), eyes-free, private |
| Real-time adjustment | None (fixed per session) | Coherence-monitored, auto re-calibration |
| Form factor | Chest strap + screen / clinic | Wristband, 18 g, 14-day battery |
| Target use | Clinical biofeedback (10+ sessions) | Daily wellness: focus, wind-down, sleep prep |
| Evidence base | 58 RCTs (Lehrer 2020 meta-analysis) | **Zero direct studies** — this spec is the first proposal |

**Key novelty**: Closed-loop wrist-worn system that estimates and tracks individual cardiovascular resonance frequency from PPG alone, with real-time coherence-gated re-calibration. All components exist; the integration and the 90-s PPG calibration hypothesis are new.

## Viability

### Who it helps
- Adults seeking a non-screen, non-auditory tool for focus, wind-down, or sleep preparation.
- People who find visual/audio pacers distracting (e.g., during reading, meditation, in bed).
- **Not a medical device**. No claims for ADHD, anxiety, hypertension, or any condition.

### What it takes to build
| Phase | Time | Cost (USD) | Key deliverable |
|---|---|---|---|
| EVT (engineering validation) | 8 weeks | $12k (parts, PCBs, test equip) | 5 working prototypes, bench validation done |
| DVT (design validation) | 6 weeks | $8k (enclosure tooling, 50 units) | 50 units, pilot-ready, IP68 verified |
| Pilot study (n=20, 2 weeks) | 10 weeks | $15k (recruitment, actigraphy, stats) | HRV/usability data, effect sizes |
| PVT (production validation) | 8 weeks | $25k (tooling, certifications, 500 units) | 500 units, FCC/CE/RoHS, app store |
| **Total to first sellable batch** | **~32 weeks** | **~$60k** | **500 units ready to ship** |

### Rough BOM cost (at 1k units)
- MCU + BLE: $3.20
- MAX30102: $2.10
- BMI270: $0.85
- LRA + DRV2605L: $1.90
- Battery + PMIC: $1.50
- Enclosure + strap: $4.00
- PCB + passives + assembly: $3.50
- **Total BOM: ~$17** → Target retail $79–99 (4.5–5.8× BOM)

### Easiest first test (week 1–2, <$500)
1. Buy: MAX30102 breakout ($15), nRF52840 DK ($40), LRA + DRV2605L ($10), 3D-printed wrist mount ($5).
2. Firmware: Log raw PPG (100 Hz) + accel (50 Hz) to SD card during 90-s rest.
3. Offline Python: Implement RSA extraction (bandpass 0.05–0.11 Hz, Hilbert envelope, FFT peak).
4. Validate on 3 people: Compare 90-s estimate vs. 5-min paced-breathing ground truth (as in bench validation).
5. If median error ≤ 0.015 Hz, proceed to EVT. If not, calibrate algorithm or reject hypothesis.

---
*Spec version 1.0. All evidence claims cite sources from provided explorations. No medical claims. Wellness tool only.*