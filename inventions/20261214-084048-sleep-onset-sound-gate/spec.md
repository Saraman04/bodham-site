## The problem

Steady broadband noise at ~46 dB SPL (room level) shortens sleep-onset latency (time to stage-2 sleep) but provides no benefit — and may fragment sleep — if it continues after onset. Consumer white-noise machines either run all night or use fixed timers (15, 30, 60 min). A fixed 15-minute timer stops while many users are still awake; a 30- or 60-minute timer keeps playing after sleep has begun. Neither matches the individual's actual sleep onset.

Evidence: Messineo 2017 (n=18, within-subject) found filtered broadband noise at 46.0 dB versus 40.1 dB (room level) reduced stage-2 latency from 19 min to 13 min. The benefit occurs *before* stage-2 onset. No study shows benefit from starting noise *after* sleep onset.

## How it works

**Core principle**: Play steady broadband noise at ~46 dB SPL (room level, +6 dB above quiet baseline) *starting at wind-down*, continue for a minimum of 20 minutes after confirmed sleep onset, then fade out. Do not play all night.

**Detection chain** (wristband + phone app):
1. **Wind-down start** (user-triggered): User taps "Wind Down" in app. Phone begins playing calibrated broadband noise at 46 ± 2 dB SPL (room level, measured at pillow). This matches the Messineo 2017 beneficial window.
2. **Wristband** (primary, runs continuously): Continuous actigraphy (25 Hz) + optical heart-rate (PPG, 25 Hz) at rest. Output: per-epoch (30 s) sleep/wake *classification* (not probability). Known performance: sleep sensitivity ≥0.93, wake specificity 0.18–0.54 (Chinoy 2021; Chinoy 2020). High sensitivity means few true-sleep epochs are missed; low specificity means many wake epochs are mis-scored as sleep.
3. **Phone microphone** (secondary, optional): Records respiratory acoustics *only during the wind-down window* (max 60 min, user-set). On-device processing extracts respiratory rate variability; no raw audio leaves the phone. No published validation for sleep-onset specificity versus actigraphy — this is a hypothesis, not a claim.
4. **Fusion rule** (conservative, confirms onset for fade trigger only): Sleep onset = first epoch where wristband classifies "sleep" *and* (if microphone active) respiratory pattern consistent with sleep for ≥2 consecutive epochs. This reduces false-onset triggers from wristband's low wake specificity.
5. **Action**: On confirmed onset, *continue* noise for ≥20 min minimum, then linear fade over 5 min to off. If no onset confirmed within 60 min of wind-down start, fade noise over 5 min and stop (prevents all-night play).

**Why 20 min minimum**: Covers typical transition to stable stage-2 sleep. Messineo 2017 measured stage-2 latency of 13 min with noise; 20 min provides margin. No study confirms "stage-2 consolidation within 20 min" as a distinct phenomenon — this is a practical buffer, not a physiological claim.

## Parts

| Component | Specification | Notes |
|---|---|---|
| Wristband MCU | Nordic nRF52840 or ESP32-C3 (BLE 5.0, <1 mA idle) | Runs actigraphy + PPG algorithms on-device |
| Accelerometer | BMI270 or LSM6DSO (3-axis, 25 Hz, <5 µA) | Proven in consumer sleep trackers |
| PPG sensor | SFH 7072 (green + IR, reflective) + AFE (MAX30102 or equivalent) | Accurate at rest; motion artifact rejection in firmware |
| Battery | 120 mAh Li-polymer (3.7 V) | Target ≥7 nights with 25 Hz accel + 25 Hz PPG + BLE bursts |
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
5. Battery life: Continuous 25 Hz accel + 25 Hz PPG + 1 BLE burst/min. Target ≥7 nights (120 mAh).

**User study (wellness, not medical)**
- Design: Randomized crossover, n=30 adults with self-reported sleep-onset latency >30 min (no diagnosed sleep disorders).
- Conditions: (A) Sound Gate (noise from wind-down start, continue 20 min post-onset, fade), (B) Fixed 30-min timer (same noise, starts at wind-down), (C) No noise.
- Primary: Sleep-onset latency (actigraphy-confirmed, not PSG).
- Secondary: WASO (wake after sleep onset), subjective sleep quality (SQS), next-day PVT.
- Washout: 3 nights. Analysis: Linear mixed model, condition as fixed effect, subject as random.
- Preregister on OSF.

## Risks and limits

1. **Order-of-events fixed**: Noise now starts at wind-down (matching Messineo 2017), not at detected onset. Wristband only gates the *fade*, not the start.
2. **False-onset triggers**: Wristband wake specificity 0.18–0.54 means 46–82% of wake epochs mis-scored as sleep. Fusion with microphone *may* reduce this, but microphone specificity is unvalidated. A false trigger delays fade (noise continues while awake) — annoying, not harmful.
3. **Microphone privacy**: Recording during wind-down (max 60 min) is a privacy cost. Current design: on-device processing, no storage of raw audio, user-controlled window. Still requires user trust.
4. **No stage detection**: Wristband cannot distinguish sleep stages (Chinoy 2020). Onset = first sleep epoch, not stage-2. The 20-min minimum covers typical transition.
5. **Sound level**: 46 dB SPL at pillow (room level) matches Messineo 2017's 46.0 vs 40.1 dB comparison. A +6 dB rule over measured quiet baseline is the practical setting; absolute 46 dB assumes ~40 dB quiet room.
6. **Not a medical device**: No claims to diagnose or treat insomnia, ADHD, or any condition. Wellness tool only.

## Open questions

1. Does microphone respiratory-rate tracking add specificity for sleep onset? No published validation — needs bench study.
2. What is the real-world false-onset rate with fusion? Depends on microphone performance; bench study (n=15) will measure.
3. Does 20-min post-onset noise improve next-day outcomes vs. fixed 30-min timer? User study (n=30) will test.
4. Can the wristband classifier reach specificity ≥0.40 in home use? Chinoy 2021 range is 0.18–0.54; improvement is not guaranteed.
5. Is the +6 dB calibration rule robust across room geometries? Test in 5+ bedrooms.

## What makes it new

- **Wind-down-triggered noise start** matching the only RCT showing benefit (Messineo 2017: noise *before* stage-2 onset).
- **Wrist-gated fade** (not start): uses high-sensitivity/low-specificity wristband only to decide *when to stop*, avoiding the 15-min timer's 46–82% false-stop error.
- **Optional microphone fusion** for onset confirmation, active only during user-set wind-down (privacy by design).
- **Calibrated room-level sound** (46 dB SPL / +6 dB rule) not pillow-level guesswork.
- **Wellness framing**: no medical claims, no all-night noise, user-controlled.

## Viability

**Who it helps**: Adults with self-reported sleep-onset latency >30 min who use white-noise machines or phone apps and want noise that stops when they're asleep, not on a timer. Not for diagnosed sleep disorders.

**What it takes to build**:
- Hardware: ~$18 BOM (MCU $3, accel $1.50, PPG $2.50, battery $1.50, enclosure $4, strap $2, PCB $2, misc $1.50). 3-month prototype cycle.
- Firmware: Sleep/wake classifier (TF Lite Micro, int8) + BLE sync. 2-month port from open datasets.
- App: iOS/Android, audio calibration, wind-down UI, microphone processing (AudioWorklet/AudioRecord). 2-month build.
- Calibration card: Credit-card sized SPL reference (printed, $0.10/unit).

**Rough cost**: $65–85 retail (3.5–4.5× BOM) for wristband + free app. Speaker not included (uses phone or user's BT speaker).

**Easiest first test**: **Software-only MVP** — no wristband. App plays calibrated noise at wind-down start, uses phone accelerometer (on mattress) + microphone for onset detection, fades after 20 min post-onset. Test with n=10 self-reported poor sleepers for 2 weeks vs. fixed 30-min timer. Measures: actigraphy (phone on mattress) sleep-onset latency, WASO, subjective quality. Cost: ~$0, 3 weeks dev. If effect size ≥10 min latency reduction, proceed to hardware.