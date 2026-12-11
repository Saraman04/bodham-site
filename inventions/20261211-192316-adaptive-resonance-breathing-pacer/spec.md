## The problem
Fixed-rate breathing pacers (e.g., 6 breaths/min = 0.1 Hz) assume a single resonance frequency for everyone. Lehrer & Gevirtz's standard resonance assessment uses a stepwise sweep of ~5 rates, each held for minutes, because low-frequency HRV power (the resonance marker) needs ~2 minutes per rate to stabilize. Capdevila 2021 found resonance frequency shifts between sessions in 67% of people (median shift ~0.5 breaths/min). Depoorter 2026 reports ICC = 0.10 for resonance frequency across sessions, confirming poor test–retest reliability. A single calibration therefore becomes suboptimal quickly. Existing wearables (doppel, heartresonance.app, MDPI Sensors 2012 protocols) either use fixed rates or require lengthy lab-style sweeps each session.

## How it works
**Device**: Wristband with PPG (green + IR), 3-axis accelerometer, LRA (linear resonant actuator) or ERM haptic driver, BLE MCU, rechargeable Li-poly cell.

**Session flow**
1. **Brief resonance check (not a full sweep)** – 90 seconds total at session start and after detected context change (activity transition via accelerometer + HR shift >10 bpm).
   - Test 3 rates only: last known resonance rate ±0.5 breaths/min (e.g., 5.5, 6.0, 6.5 breaths/min).
   - Each rate held for 30 seconds (≈3–4 breath cycles at 0.1 Hz).
   - Metric: LF-HRV power (0.04–0.15 Hz band) computed per 30-s window via Lomb–Scargle on RR intervals; rate with highest LF power wins.
   - *Rationale*: 30 s is too short for textbook LF-HRV, but comparing 3 rates *within the same session* uses relative difference, not absolute LF magnitude. This trades precision for adherence.
2. **Guided breathing** – Vibrotactile cue at the detected resonance rate:
   - Envelope: 2:1 exhale:inhale (e.g., 6 breaths/min → inhale 3.33 s, exhale 6.67 s).
   - Carrier: double-pulse "lub-dub" at 160 Hz (two 10 ms pulses, 50 ms apart) repeated at the breathing envelope rate. The 160 Hz carrier is *distinct* from the breathing rate (0.1 Hz) and from typical heart rate (1–2 Hz), avoiding perceptual fusion.
   - Amplitude: user-calibrated "just noticeable" level (initial ramp 0–100% in 5 s).
3. **Adaptive maintenance**
   - Continuous HRV coherence proxy: rolling 60-s RMSSD / mean RR ratio (updated every 10 s).
   - If coherence drops >20% from session baseline for 2 consecutive windows → trigger a **micro-check** (30 s at current rate ±0.5 breaths/min), not a full re-sweep.
   - Scheduled micro-check every 10 minutes regardless (same 30 s, 3-rate compare).
   - Context change (accel magnitude >0.3 g sustained 5 s + HR shift) → micro-check.

**Outputs**: BLE stream of RR intervals, detected resonance rate, coherence index, cue timestamps. On-device log (circular buffer, 24 h) for later sync.

## Parts
| Component | Spec / Part Example | Qty | Notes |
|---|---|---|---|
| MCU + BLE | Nordic nRF52840 (Cortex-M4, 1 MB flash) | 1 | Runs DSP, BLE, haptic timing |
| PPG AFE | Maxim MAX30102 (green + IR) | 1 | 100 Hz sample, 18-bit |
| Accelerometer | ST LIS3DH (3-axis, 100 Hz) | 1 | Activity / context detection |
| Haptic actuator | LRA: Nidec LA08F (160 Hz resonance) or ERM: Precision Microdrives 310-117 | 1 | LRA preferred for crisp double-pulse |
| Haptic driver | TI DRV2605L (LRA) or DRV2603 (ERM) | 1 | I²C, waveform memory |
| Battery | 120 mAh Li-poly (3.7 V, 8 mm × 20 mm × 30 mm) | 1 | ~14 h active (PPG 100 Hz + BLE 1 Hz + haptic 10% duty) |
| Charging | USB-C + TP4056 (CC/CV, 100 mA) | 1 | 5 V input |
| Enclosure | TPU 90A overmold on PC/ABS core, IP68 | 1 | Wrist strap: silicone 22 mm quick-release |
| PCB | 4-layer, 0.8 mm, flex-rigid for curved fit | 1 | Antenna keep-out on top layer |
| Firmware | Zephyr RTOS, custom DSP (Lomb–Scargle, RMSSD) | – | OTA via BLE DFU |

## How to test it
**Bench validation** (n=10 healthy adults, within-subject)
1. **Resonance detection accuracy** – Compare device's 90-s 3-rate micro-check vs. gold-standard 5-rate 10-min sweep (Lehrer protocol) in lab. Primary outcome: agreement of detected resonance rate (bland-altman, ±0.5 breaths/min equivalence margin).
2. **Cue perceptibility** – Psychophysical threshold for double-pulse 160 Hz at wrist (method of limits, n=20). Target: ≤0.3 N normalized amplitude.
3. **HRV response** – 2-arm crossover: (A) adaptive pacer vs (B) fixed 6 breaths/min pacer. 10-min sessions, 30-min washout. Outcomes: session-average RMSSD, LF/HF ratio, self-reported calm (VAS 0–100). n=30 for 80% power to detect d=0.5.
4. **Adherence / annoyance** – 7-day field deployment (n=20). Log: sessions started, completed, abandoned; reason codes. Target: ≥80% completion, <10% "annoying" ratings.

**Algorithm unit tests** (CI pipeline)
- Synthetic RR series with known resonance peak → verify 3-rate picker selects correct rate ≥90% of runs.
- Coherence drop detector: inject 20% RMSSD decline → trigger within 2 windows.
- Context change detector: replay recorded accel+HR from sit→stand→walk transitions → trigger ≤5 s after transition.

## Risks and limits
1. **90-second check is not a validated resonance assessment**. LF-HRV needs ~2 min/rate for absolute values; we use *relative* comparison across 3 rates in one session. This may miss the true peak if the resonance curve is broad or noisy. Mitigation: seed last known rate from prior sessions (stored locally); if no prior, fall back to 6 breaths/min.
2. **Re-sweep every 10 min interrupts calm**. Changed to 30-s micro-check (3 rates) instead of full sweep. Still an interruption; user can defer via double-tap (skips one cycle, logs deferral).
3. **2:1 exhale:inhale evidence is thin**. Bae 2021 (n=28) found HF-HRV increase at *natural* rate with achieved ratio 1.33 (target 2:1). Meehan & Shaffer 2024 found no HRV difference for 1:2 vs 1:1 at 0.1 Hz. Device defaults to 1.5:1 (inhale 4 s, exhale 6 s at 6 breaths/min); user can select 1:1, 1.5:1, 2:1 in app.
4. **Lub-dub carrier at 160 Hz may feel like heartbeat**. Intentional: doppel 2017 showed heartbeat-like vibration reduces anxiety (n not reported in excerpt). But some users may find it aversive. App offers pure sine envelope (no carrier) as alternative.
5. **PPG motion artifact** during walking/context change corrupts RR. Accelerometer gating: discard RR windows where accel RMS >0.15 g. May reduce data yield during activity.
6. **Not a medical device**. No claims for ADHD, anxiety, hypertension, etc. Wellness positioning only. Benefits stated only where evidence exists (e.g., "slow paced breathing linked to lower self-reported stress, g≈0.8, Goessl 2017, 24 studies").

## Open questions
1. Does 30-s/rate relative LF comparison reliably rank rates within an individual? (Bench test #1 answers this.)
2. Optimal micro-check interval: 10 min? 15 min? Adaptive based on coherence stability?
3. Carrier frequency: 160 Hz (LRA resonance) vs. 200–250 Hz (ERM, sharper pulses). User preference split?
4. Can we infer resonance drift from continuous HRV *without* active micro-checks? (e.g., track LF peak frequency via autoregressive spectral estimate on 5-min windows.)
5. Battery life with continuous PPG: 14 h estimate assumes 100 Hz PPG + 1 Hz BLE + 10% haptic duty. Real-world may be 8–10 h.
6. Regulatory: EU MDR / FDA wellness exemption – confirm no "diagnosis" or "treatment" language in app/UI.

## What makes it new
| Prior art | Gap | This design |
|---|---|---|
| Lehrer/Gevirtz sweep (5 rates × 2–5 min) | 10–25 min per session; lab-only | 90-s micro-check (3 rates × 30 s) at start + adaptive 30-s re-checks |
| doppel (fixed or HR-linked vibration) | No resonance detection; vibration rate = HR or fixed | Resonance rate detected per session; breathing cue at that rate, carrier distinct |
| heartresonance.app / MDPI 2012 wearable | Phone-based or bulky; no on-device adaptive logic | Fully on-wrist, closed-loop, no phone required during session |
| Frontiers 2022 HRV biofeedback vs paced breathing | Comparison only; no product | Implements the "biofeedback" arm (adaptive rate) in a wristband |

Novelty: **on-device, session-adaptive resonance tracking with micro-checks**, not a one-time calibration. The 3-rate relative LF comparison in 90 s is a pragmatic trade-off; its validity is the core testable hypothesis.

## Viability
**Who it helps**
- People seeking focus/calm tool (students, knowledge workers, meditators).
- ADHD adults *as a wellness aid* – Bartlett 2024 (n=110, RCT, 8 weeks) found personalized HR-linked vibration improved sustained attention (CPT commission errors ↓, p=0.03, d=0.42) and anxiety (GAD-7 ↓, p=0.01, d=0.38) vs fixed-rate control. Our device differs (resonance rate, not HR-linked), but supports plausibility.
- Not for clinical populations without separate validation.

**What it takes to build**
- EE: 4-layer PCB layout, antenna tuning, LRA drive circuit (2 weeks).
- Firmware: PPG→RR peak detection (adaptive threshold), Lomb–Scargle (3 frequencies), RMSSD rolling, BLE GATT, haptic waveform scheduler (6 weeks).
- Mechanical: TPU overmold tooling (4 weeks), strap sourcing.
- App (iOS/Android): BLE pairing, session log, rate history, settings (ratio, carrier on/off), OTA DFU (8 weeks).
- Validation: bench study (IRB, n=30, 8 weeks).

**Rough BOM cost** (1k units)
- nRF52840: $4.50
- MAX30102: $2.80
- LIS3DH: $0.90
- LRA + DRV2605L: $3.20
- Battery + USB-C + PMIC: $2.00
- PCB (4-layer, flex-rigid): $3.50
- Enclosure + strap: $4.00
- **Total ~$21** (excl. assembly, test, packaging).

**Easiest first test** (2 weeks, $500)
1. Order nRF52840 DK + MAX30102 breakout + LRA + DRV2605L breakout.
2. Firmware: PPG → RR → 3-rate LF comparison (30 s each) → vibrate at winner with 1.5:1 envelope + 160 Hz double-pulse.
3. Recruit 5 colleagues. Run: (a) 10-min gold-standard sweep (5 rates × 2 min), (b) device 90-s micro-check. Compare detected rates. Log RMSSD during 5-min guided breathing at each rate.
4. If micro-check agrees with gold standard in ≥4/5 and RMSSD at device rate ≥ fixed 6 breaths/min, proceed to PCB spin.

---
*Spec version 1.0. All evidence citations refer to the research brief provided. No medical claims made.*