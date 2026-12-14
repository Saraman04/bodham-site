## The problem

Steady broadband noise at ~46 dB SPL (room level) shortens sleep-onset latency (time to stage-2 sleep) but provides no benefit — and may fragment sleep — if it continues after onset. Consumer white-noise machines either run all night or use fixed timers (15, 30, 60 min). A fixed 15-minute timer stops while many users are still awake; a 30- or 60-minute timer keeps playing after sleep has begun. Neither matches the individual's actual sleep onset.

Evidence: Messineo 2017 (n=18, within-subject) found filtered broadband noise at 46.0 dB versus 40.1 dB (room level) reduced stage-2 latency from 19 min to 13 min. The benefit occurs *before* stage-2 onset. No study shows benefit from starting noise *after* sleep onset.

## How it works

**Core principle**: Play steady broadband noise at ~46 dB SPL (room level, +6 dB above quiet baseline) *starting at wind-down*, continue for a minimum of 20 minutes after confirmed sleep onset, then fade out. Do not play all night.

**Detection chain** (wristband + phone app):
1. **Wind-down start** (user-triggered): User taps "Wind Down" in app. Phone begins playing calibrated broadband noise at 46 ± 2 dB SPL (room level, measured at pillow). This matches the Messineo 2017 beneficial window.
2. **Wristband** (primary, runs continuously): Continuous actigraphy (25 Hz) + optical heart-rate (PPG, 25 Hz) at rest. Output: per-epoch (30 s) sleep/wake *classification* (not probability). Known performance: sleep sensitivity ≥0.93, wake specificity 0.18–0.54 (Chinoy 2021; Chinoy 2020). High sensitivity means few true-sleep epochs are missed; low specificity means many wake epochs are mis-scored as sleep.
3. **Phone microphone** (secondary, optional): Records respiratory acoustics *only during the wind-down window* (max 60 min, user-set). On-device processing extracts respiratory rate variability; no raw audio leaves the phone. No published validation for sleep-onset specificity versus actigraphy — this is a hypothesis, not a claim.
4. **Fusion rule** (conservative, confirms onset for fade trigger only): Sleep onset = first epoch where wristband classifies "sleep" *and* (if microphone active) respiratory pattern consistent with sleep for ≥2 consecutive epochs. This *aims* to reduce false-onset triggers from wristband's low wake specificity, but has not been validated.
5. **Action**: On confirmed onset, *continue* noise for ≥20 min minimum, then linear fade over 5 min to off. If no onset confirmed within 60 min of wind-down start, fade noise over 5 min and stop (prevents all-night play).

**Why 20 min minimum**: Covers typical transition to stable stage-2 sleep. Messineo 2017 measured stage-2 latency of 13 min with noise; 20 min provides margin. No study confirms "stage-2 consolidation within 20 min" as a distinct phenomenon — this is a practical buffer, not a physiological claim.

## Parts

| Component | Specification | Notes |
|---|---|---|
| Wristband MCU | Nordic nRF52840 or ESP32-C3 (BLE 5.0, <1 mA idle) | Runs actigraphy + PPG algorithms on-device |
| Accelerometer | BMI270 or LSM6DSO (3-axis, 25 Hz, <5 µA) | Proven in consumer sleep trackers |
| PPG sensor | SFH 7072 (green + IR, reflective) + AFE (MAX30102 or equivalent) | Accurate at rest; motion artifact rejection in firmware |
| Battery | 120 mAh Li-polymer (3.7 V) | **Estimate**: target ≥7 nights with 25 Hz accel + 25 Hz PPG + BLE bursts. At ~2 mA average draw this is tight; mark as guess until measured. |
| Charging | Magnetic pogo pins (5 V, 100 mA) | No USB port; maintains water resistance |
| Enclosure | Hypoallergenic TPU overmold on polycarbonate core, 22 mm watch strap lugs | IP68; weight ~18 g |
| Phone app | iOS 16+ / Android 13+; on-device audio processing (AudioWorklet / AudioRecord) | Microphone active only during user-set wind-down window (max 60 min); no cloud upload |
| Sound output | Phone speaker or paired Bluetooth speaker (calibrated to 46 dB SPL at pillow, room level) | Calibration: in-app tone + user places phone at pillow, measures with SPL meter app (or provided calibration card). Target: 46 ± 2 dB SPL (room level, +6 dB above quiet baseline ~40 dB). |
| Firmware | FreeRTOS; sleep/wake classifier quantized to int8 (TensorFlow Lite Micro) | Model trained on open datasets (MESA Sleep, Apple Heart and Movement) + Chinoy 2021 confusion matrix. Output: 30-s epoch classification (sleep/wake), not probability. |

## How to test it

**Bench validation**
1. PPG accuracy: Compare wristband HR vs. ECG (Polar H10) at rest, slow breathing (6 br/min), and during simulated sleep movements (n=10). Target: RMSE <3 bpm at rest, <6 bpm during movement.
2. Actigraphy sleep/wake: 3-night home study vs. PSG (n=15). Compute sensitivity, specificity, accuracy per Chinoy 2020 protocol. Target: sensitivity ≥0.90, specificity ≥0.40 (upper half of Chinoy's 0.18–0.54 range; improvement requires algorithm work, not a given).
3. Fusion logic: Replay recorded actigraphy + microphone data from bench study; compute false-onset rate (trigger while PSG shows wake) and missed-onset rate (no trigger within 5 min of PSG sleep onset). Target: false-onset <10%, missed-onset <15%.
4. Sound level: Calibrate 46 dB SPL at pillow across 5 phone models + 2 BT speakers. Tolerance ±2 dB.
5. Battery life: Continuous 25 Hz accel + 25 Hz PPG + 1 BLE burst/min. Target ≥7 nights (120 mAh) — **measure and report actual**, not estimate.

**User study (wellness, not medical)**
- Design: Randomized crossover, n=30 adults with self-reported sleep-onset latency >30 min (no diagnosed sleep disorders).
- Conditions: (A) Sound Gate (noise from wind-down start, continue 20 min post-wristband-confirmed-onset, fade), (B) Fixed 30-min timer (same noise, starts at wind-down, holds 30 min, fades 5 min), (C) No noise.
- **Control is Condition B** — the fixed timer already in the Sleep build sheet. The wristband must beat this.
- Primary: Sleep-onset latency (actigraphy-confirmed, not PSG).
- Secondary: WASO (wake after sleep onset), subjective sleep quality (SQS), next-day PVT.
- Washout: 3 nights. Analysis: Linear mixed model, condition as fixed effect, subject as random.
- Preregister on OSF.
- **Success criterion for wristband**: Condition A must show statistically and practically significant improvement over Condition B on primary or secondary outcomes. If not, the wristband adds hardware and complexity without benefit.

## Risks and limits

1. **Order-of-events fixed**: Noise now starts at wind-down (matching Messineo 2017), not at detected onset. Wristband only gates the *fade*, not the start.
2. **Wristband does not solve the false-stop problem with current specificity**: Wake specificity 0.18–0.54 means the band often reports "sleep" while the user is awake. The fusion rule *aims* to reduce this but is unvalidated. If fusion false-onset rate exceeds the fixed timer's early-stop rate (15-min timer stops while ~46–82% of users are still awake per literature), the wristband adds no value.
3. **Specificity target 0.40 is inside published range**, not an improvement. It is a benchmark for algorithm iteration, not a proven result.
4. **Phone microphone fusion is a hypothesis**: No published validation for sleep-onset specificity versus actigraphy. May add latency or false rejects.
5. **Battery life is a guess**: 120 mAh at 25 Hz PPG + 25 Hz accel + BLE is ~2 mA average; 7 nights is tight. Must measure on hardware.
6. **Calibration burden**: User must measure 46 dB SPL at pillow with SPL meter app or card. Error >±2 dB shifts away from Messineo's effective level.
7. **No PSG validation planned**: All sleep/wake metrics are actigraphy-based. PSG sub-study would strengthen claims but adds cost.

## Open questions

1. What is the actual false-onset rate of the fusion rule (wrist + microphone) vs. wrist alone vs. fixed 30-min timer in a lab replay study?
2. Can the classifier be improved to specificity >0.54 (outside Chinoy's range) with MESA + Apple datasets + PPG features?
3. Does the microphone add value, or just latency? Test: wrist-only vs. wrist+microphone fusion on same recorded data.
4. Is 20 min post-onset the right buffer? Test 15, 20, 30 min in user study arms.
5. Can battery life reach 7 nights with 120 mAh? If not, what capacity fits the form factor?
6. Does the fixed 30-min timer (Condition B) already perform well enough that the wristband's marginal benefit is negligible?

## What makes it new

- **Fixed timer is the control, not the problem**: The invention is not "wristband avoids timer errors" — the wristband *must beat* the fixed 30-min timer (hold 30, fade 5) that already exists in the Sleep build sheet. If it doesn't, the wristband is unnecessary hardware.
- **Wind-down-start noise matches Messineo 2017**: Noise begins at wind-down (46 dB, +6 dB above baseline), not at detected onset. This is the evidence-aligned part.
- **Wristband gates the fade only**: The only novel claim is that *confirming onset before fading* improves outcomes vs. fixed 30-min fade. This is unproven and the explicit target of the user study.
- **Fusion rule is a hypothesis**: Wrist + phone microphone respiratory tracking *may* improve onset detection specificity, but has no published validation. It is an experiment, not a feature.
- **No probability output**: Classifier outputs binary sleep/wake per 30-s epoch. Simpler, more auditable, matches Chinoy 2021 evaluation.

## Viability

**Who it helps**: Adults with self-reported sleep-onset latency >30 min, no diagnosed sleep disorders, who already use white noise or are willing to try it. Wellness tool, not medical device.

**What it takes to build**:
- Hardware: Custom PCB (nRF52840/ESP32-C3, BMI270/LSM6DSO, SFH 7072 + MAX30102, 120 mAh LiPo, magnetic charging) — ~4–6 layer, 20×30 mm. Enclosure: TPU overmold on PC core, IP68. Strap: standard 22 mm lugs.
- Firmware: FreeRTOS, TFLite Micro int8 classifier, BLE 5.0, 25 Hz sensor loops, <1 mA idle.
- App: iOS 16+ / Android 13+, AudioWorklet/AudioRecord for on-device mic processing, SPL calibration flow, wind-down UI, crossover study mode.
- Calibration: Provide credit-card-size calibration card with known SPL reference tone, or rely on user's SPL meter app.

**Rough cost (BOM, 1k units)**:
- MCU: $2.50
- Accelerometer: $1.20
- PPG sensor + AFE: $1.80
- Battery: $1.50
- PCB + assembly: $3.00
- Enclosure + strap: $4.00
- Charging dock: $1.50
- **Total ~$15.50** (excl. app dev, certification, margin)

**Easiest first test**:
1. Build 5 prototype wristbands (off-the-shelf dev kits: nRF52840 DK + MAX30102 breakout + BMI270 breakout, 150 mAh LiPo).
2. Run bench validation #2 (actigraphy vs. PSG, n=5, 3 nights each) to get real specificity/sensitivity.
3. Replay data through fusion logic (wrist only, wrist+mic) to measure false-onset rate.
4. If false-onset rate > fixed timer's early-stop rate, stop — wristband doesn't help.
5. If false-onset rate < fixed timer's early-stop rate, proceed to user study.

This test costs ~$2k in parts, 2 weeks firmware, 3 weeks data collection. No custom PCB, no app build needed (log to SD card).