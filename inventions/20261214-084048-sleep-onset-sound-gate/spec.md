## The problem

Steady broadband noise at ~46 dB shortens sleep-onset latency (time to stage-2 sleep) but provides no benefit — and may fragment sleep — if it continues after onset. Consumer white-noise machines either run all night or use fixed timers (15, 30, 60 min). A fixed 15-minute timer stops while many users are still awake; a 30- or 60-minute timer keeps playing after sleep has begun. Neither matches the individual's actual sleep onset.

Evidence: Messineo 2017 (n=18, within-subject) found filtered broadband noise at 46.0 dB versus 40.1 dB reduced stage-2 latency from 19 min to 13 min. The benefit occurs *before* stage-2 onset. No study shows benefit from starting noise *after* sleep onset.

## How it works

**Core principle**: Play steady broadband noise at ~46 dB *before* sleep onset, continue for a minimum of 20 minutes after confirmed onset, then fade out. Do not play all night.

**Detection chain** (wristband + phone app):
1. **Wristband** (primary): Continuous actigraphy + optical heart-rate (PPG) at rest. Output: per-epoch (30 s) sleep/wake probability. Known performance: sleep sensitivity ≥0.93, wake specificity 0.18–0.54 (Chinoy 2021; Chinoy 2020). High sensitivity means few true-sleep epochs are missed; low specificity means many wake epochs are mis-scored as sleep.
2. **Phone microphone** (secondary, optional): Records respiratory acoustics *only during the wind-down window* (user-initiated, e.g., 30 min before intended sleep). On-device processing extracts respiratory rate variability; no raw audio leaves the phone. No published validation yet for sleep-onset specificity versus actigraphy — this is a hypothesis, not a claim.
3. **Fusion rule** (conservative): Sleep onset = first epoch where wristband sleep probability ≥0.9 *and* (if microphone active) respiratory pattern consistent with sleep for ≥2 consecutive epochs. This reduces false-onset triggers from wristband's low wake specificity.
4. **Action**: On confirmed onset, start broadband noise at 46 ± 2 dB (calibrated at pillow). Maintain for ≥20 min, then linear fade over 5 min to off.

**Why 20 min minimum**: Stage-2 consolidation typically occurs within 20 min of onset. Stopping earlier risks interrupting the transition Messineo 2017 measured.

## Parts

| Component | Specification | Notes |
|---|---|---|
| Wristband MCU | Nordic nRF52840 or ESP32-C3 (BLE 5.0, <1 mA idle) | Runs actigraphy + PPG algorithms on-device |
| Accelerometer | BMI270 or LSM6DSO (3-axis, 25 Hz, <5 µA) | Proven in consumer sleep trackers |
| PPG sensor | SFH 7072 (green + IR, reflective) + AFE (MAX30102 or equivalent) | Accurate at rest; motion artifact rejection in firmware |
| Battery | 120 mAh Li-polymer (3.7 V) | Target ≥7 nights with 25 Hz accel + 25 Hz PPG + BLE bursts |
| Charging | Magnetic pogo pins (5 V, 100 mA) | No USB port; maintains water resistance |
| Enclosure | Hypoallergenic TPU overmold on polycarbonate core, 22 mm watch strap lugs | IP68; weight ~18 g |
| Phone app | iOS 16+ / Android 13+; on-device audio processing (AudioWorklet / AudioRecord) | Microphone active only during user-set wind-down window; no cloud upload |
| Sound output | Phone speaker or paired Bluetooth speaker (calibrated to 46 dB SPL at pillow) | Calibration: in-app tone + user places phone at pillow, measures with SPL meter app (or provided calibration card) |
| Firmware | FreeRTOS; sleep/wake model quantized to int8 (TensorFlow Lite Micro) | Model trained on open datasets (MESA Sleep, Apple Heart and Movement) + Chinoy 2021 confusion matrix |

## How to test it

**Bench validation**
1. PPG accuracy: Compare wristband HR vs. ECG (Polar H10) at rest, slow breathing (6 br/min), and during simulated sleep movements (n=10). Target: RMSE <3 bpm at rest, <6 bpm during movement.
2. Actigraphy sleep/wake: 3-night home study vs. PSG (n=15). Compute sensitivity, specificity, accuracy per Chinoy 2020 protocol. Target: sensitivity ≥0.90, specificity ≥0.40 (improving on Chinoy's 0.18–0.54).
3. Fusion logic: Replay recorded actigraphy + microphone data from bench study; compute false-onset rate (trigger while PSG shows wake) and missed-onset rate (no trigger within 5 min of PSG sleep onset). Target: false-onset <10%, missed-onset <15%.
4. Sound level: Calibrate 46 dB SPL at pillow across 5 phone models + 2 BT speakers. Tolerance ±2 dB.
5. Battery life: Continuous 25 Hz accel + 25 Hz PPG + 1 BLE burst/min. Target ≥7 nights (120 mAh).

**User study (wellness, not medical)**
- Design: Randomized crossover, n=30 adults with self-reported sleep-onset latency >30 min (no diagnosed sleep disorders).
- Conditions: (A) Sound Gate (noise from onset + 20 min fade), (B) Fixed 30-min timer (same noise), (C) No noise.
- Primary: Sleep-onset latency (actigraphy-confirmed, not PSG).
- Secondary: WASO (wake after sleep onset), subjective sleep quality (SQS), next-day PVT.
- Washout: 3 nights. Analysis: Linear mixed model, condition as fixed effect, subject as random.
- Preregister on OSF.

## Risks and limits

1. **Order-of-events error**: The only proven benefit (Messineo 2017) requires noise *before* stage-2 onset. This device starts noise *at* detected onset, which is later than the beneficial window. Mitigation: Start noise at wind-down start (user-triggered), stop at confirmed onset + 20 min. But this plays noise during wake — untested.
2. **False-onset triggers**: Wristband wake specificity 0.18–0.54 means 46–82% of wake epochs are mis-scored as sleep. Fusion with microphone *may* reduce this, but microphone specificity is unvalidated. A false trigger plays noise while awake — annoying, not harmful.
3. **Microphone privacy**: Recording all night is a privacy cost. Current design: microphone active only during user-set wind-down window (max 60 min), on-device processing, no storage of raw audio. Still requires user trust.
4. **No stage detection**: Wristband cannot distinguish sleep stages (Chinoy 2020). Onset = first sleep epoch, not stage-2. The 20-min minimum covers typical stage-2 consolidation.
5. **Sound level safety**: 46 dB SPL is well below 75 dBA occupational limit and WHO night-noise guideline (40 dB Lnight,outdoor). Safe for continuous use.
6. **Generalizability**: Messineo 2017 n=18, young healthy adults. Effect size in older adults, insomnia, or noisy environments unknown.
7. **Not a medical device**: No claims to diagnose or treat sleep disorders. Wellness tool only.

## Open questions

1. Does starting noise *at* detected onset (vs. before) preserve any of Messineo's latency benefit?
2. Can phone-microphone respiratory features add specificity over wristband alone? No published data.
3. Optimal fade profile: linear 5 min? Exponential? Silence?
4. Does 46 dB need individual titration (some users need 40, others 50)?
5. Battery life with continuous PPG + microphone-on-window: real-world measurement needed.
6. Can the wristband's PPG-derived HRV (at rest) add a third fusion signal for onset?

## What makes it new

| Aspect | Prior art | This design |
|---|---|---|
| Trigger | Fixed timer (15/30/60 min) or manual | Fused wristband + optional microphone onset detection |
| Duration | Timer-based | Minimum 20 min post-onset, then fade |
| Sound level | User guess / app slider | Calibrated 46 ± 2 dB at pillow |
| Privacy | Bedside mic all night (e.g., Sleep Cycle, SnoreLab) | Mic only during wind-down, on-device, no raw audio storage |
| Evidence link | None direct | Explicitly tied to Messineo 2017 (level, latency) and Chinoy 2021 (wrist performance) |

The novelty is the *evidence-linked parameter set* (46 dB, ≥20 min, onset-triggered) combined with a *conservative fusion architecture* that acknowledges wristband limitations instead of ignoring them.

## Viability

**Who it helps**: Adults with long sleep-onset latency (>30 min) who use white noise but find fixed timers stop too early or run too long. Not for diagnosed sleep disorders.

**What it takes to build**:
- Hardware: 3-month prototype run (PCBA, enclosure, strap) — ~$15k for 50 units.
- Firmware: 2 engineers × 3 months (actigraphy + PPG + BLE + model).
- App: 1 engineer × 2 months (iOS/Android, audio processing, calibration, study mode).
- Validation: 3-month bench + user study (n=30) — ~$25k (participants, PSG rental, analysis).
- Total to evidence-backed v1: ~$100k, 6–8 months.

**Rough BOM (1k units)**: MCU $2.50, accel $1.20, PPG $1.80, battery $1.50, enclosure/strap $4.00, PCB/assembly $3.00, packaging $1.00 = **~$15/unit**.

**Easiest first test**:
1. Take an existing validated sleep wristband (e.g., ActiGraph GT9X, ~$300) + phone with microphone.
2. Implement fusion logic in a test app (no custom hardware).
3. Run 10-night self-study: compare onset detection vs. sleep diary + next-day feel.
4. If false-onset rate acceptable, build custom hardware.

This avoids hardware spend until the detection chain is validated.

---

*Specification v0.1. Written for Sarath's Focus and Calm Wristband brief. Wellness tool, not a medical device. All evidence cited by name; no diagnostic or therapeutic claims.*