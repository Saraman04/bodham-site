## The problem

Steady broadband noise at ~46 dB SPL (room level) shortens sleep-onset latency (time to stage-2 sleep) but provides no benefit — and may fragment sleep — if it continues after onset. Consumer white-noise machines either run all night or use fixed timers (15, 30, 60 min). A fixed 15-minute timer stops while many users are still awake; a 30- or 60-minute timer keeps playing after sleep has begun. Neither matches the individual's actual sleep onset.

Evidence: Messineo 2017 (n=18, within-subject) found filtered broadband noise at 46.0 dB versus 40.1 dB (room level) reduced stage-2 latency from 19 min to 13 min. The benefit occurs *before* stage-2 onset. No study shows benefit from starting noise *after* sleep onset.

## How it works

**Core principle**: Play steady broadband noise at ~46 dB SPL (room level, +6 dB above quiet baseline) *starting at wind-down*, continue for a user-set minimum hold time (default 30 min), then fade out. A wristband detector can *shorten* the fade if it classifies sleep earlier — but never extends the hold. This makes the timer the safety control; the wristband is an optimization, not a gate.

**Detection chain** (wristband + phone app):
1. **Wind-down start** (user-triggered): User taps "Wind Down" in app. Phone begins playing calibrated broadband noise at 46 ± 2 dB SPL (room level, measured at pillow). A hold timer starts (default 30 min, user-adjustable 15–60 min).
2. **Wristband** (runs continuously): Continuous actigraphy (25 Hz) + optical heart-rate (PPG, 25 Hz) at rest. Output: per-epoch (30 s) sleep/wake *classification* (not probability). Known performance: sleep sensitivity ≥0.93, wake specificity 0.18–0.54 (Chinoy 2021; Chinoy 2020). High sensitivity means few true-sleep epochs are missed; low specificity means many wake epochs are mis-scored as sleep.
3. **Phone microphone** (optional, secondary): Records respiratory acoustics *only during the wind-down window* (max 60 min, user-set). On-device processing extracts respiratory rate variability; no raw audio leaves the phone. **No published validation for sleep-onset specificity versus actigraphy — this is a hypothesis, not a claim.**
4. **Early-fade rule** (conservative, *only shortens* the hold): If wristband classifies "sleep" for ≥2 consecutive epochs *and* (if microphone active) respiratory pattern consistent with sleep for ≥2 consecutive epochs, *and* at least 15 min of the hold timer have elapsed, begin 5-min linear fade to off. The wristband never extends the hold; it can only trigger an earlier fade.
5. **User stop control** (always available, primary safety): Physical button on wristband (single press) and "Stop" button in app immediately begin 5-min fade to off, overriding any timer or early-fade logic. This is the safety backstop for the wristband's low wake specificity (0.18–0.54).
6. **Action**: Noise plays for the full hold duration unless early-fade triggers or user stops. At hold expiry (or early-fade trigger, or user stop), linear fade over 5 min to off. Maximum total play time: 60 min (prevents all-night play).

**Why this differs from Kokoon**: Kokoon fades *on* detected sleep onset. With wristband wake specificity of 0.18–0.54, that means fading while the user is still awake roughly half the time. Our design uses a timer as the primary control (matching the fixed-timer control condition in the test), and the wristband *only shortens* the fade — so we never stop noise earlier than a fixed timer would unless we have two independent signals (wristband + microphone) agreeing on sleep, and only after a 15-min minimum hold. A user-accessible stop control overrides everything.

**Why 30 min default hold**: Matches the fixed-timer control condition (Condition B in the test). Messineo 2017 measured stage-2 latency of 13 min with noise; 30 min provides margin for most users. The 15-min minimum before early-fade prevents premature fade from false sleep classifications.

## Parts

| Component | Specification | Notes |
|---|---|---|
| Wristband MCU | Nordic nRF52840 or ESP32-C3 (BLE 5.0, <1 mA idle) | Runs actigraphy + PPG algorithms on-device |
| Accelerometer | BMI270 or LSM6DSO (3-axis, 25 Hz, <5 µA) | Proven in consumer sleep trackers |
| PPG sensor | SFH 7072 (green + IR, reflective) + AFE (MAX30102 or equivalent) | Accurate at rest; motion artifact rejection in firmware |
| Battery | **300 mAh Li-polymer (3.7 V)** | **Engineering target**: ≥7 nights (168 h) with 25 Hz accel + 25 Hz PPG + BLE bursts. **Measured budget**: 300 mAh / 168 h = 1.79 mA average. With 60% duty-cycled sensing (25 Hz for 18 s per 30-s epoch) and BLE bursts, target **≤1.1 mA average draw**. Deep-sleep between epochs required. **Mark as unvalidated until measured on hardware.** |
| Charging | Magnetic pogo pins (5 V, 100 mA) | No USB port; maintains water resistance |
| User button | Tactile click button (IP68 rated) on wristband side | Single press = immediate 5-min fade; long press (3 s) = pairing mode |
| Enclosure | Hypoallergenic TPU overmold on polycarbonate core, 22 mm watch strap lugs | IP68; weight ~22 g (larger battery) |
| Phone app | iOS 16+ / Android 13+; on-device audio processing (AudioWorklet / AudioRecord) | Microphone active only during user-set wind-down window (max 60 min); no cloud upload |
| Sound output | Phone speaker or paired Bluetooth speaker (calibrated to 46 dB SPL at pillow, room level) | Calibration: in-app tone + user places phone at pillow, measures with SPL meter app (or provided calibration card). Target: 46 ± 2 dB SPL (room level, +6 dB above quiet baseline ~40 dB). |
| Firmware | FreeRTOS; sleep/wake classifier quantized to int8 (TensorFlow Lite Micro) | Model trained on open datasets (MESA Sleep, Apple Heart and Movement) + Chinoy 2021 confusion matrix. Output: 30-s epoch classification (sleep/wake), not probability. |

## How to test it

**Bench validation**
1. PPG accuracy: Compare wristband HR vs. ECG (Polar H10) at rest, slow breathing (6 br/min), and during simulated motion artifact (arm swing). Target: ±2 bpm at rest, ±5 bpm during motion.
2. Accelerometer noise floor: Verify <5 µg/√Hz at 25 Hz sampling; confirm 18-s duty-cycled epochs capture >95% of movement bouts >5 s.
3. Battery life: Run continuous 25 Hz accel + 25 Hz PPG (60% duty cycle) + BLE burst every 30 s on hardware. Measure actual mA draw. Target: ≤1.1 mA average for 7-night life.
4. Audio calibration: Phone speaker + SPL meter at pillow distance (30 cm). Verify 46 ± 2 dB SPL broadband noise (100–8000 Hz). Test with 3 phone models (iPhone 14, Pixel 7, Galaxy S23).
5. Microphone respiratory detection: Record 10 healthy adults breathing at 6, 12, 18 br/min in quiet room (40 dB) and with 46 dB noise playing. Validate on-device RR extraction vs. chest belt (reference).

**User study (first test, n=30, within-subject, 2 weeks)**
- **Population**: Healthy adults 18–45, PSQI >5 (mild sleep difficulty), no diagnosed sleep disorders, not on sleep medication.
- **Conditions** (counterbalanced, 1 week each):
  - **A (Sound Gate)**: Wind-down noise at 46 dB, 30-min hold, early-fade enabled (wristband + mic), user stop available.
  - **B (Fixed Timer)**: Wind-down noise at 46 dB, 30-min fixed hold, no early-fade, user stop available.
- **Primary outcome**: **Sleep-onset latency by wristband actigraphy (time from wind-down start to first epoch classified as sleep, confirmed by ≥2 consecutive sleep epochs)**. This measures when the *device* detects onset, not PSG stage-2. The hypothesis: Condition A does not increase detected latency vs. B (non-inferiority margin +5 min), and early-fade reduces total noise exposure.
- **Secondary outcomes**: Total noise play time (min), self-reported sleep quality (single-item 0–10), number of user stops, wristband battery life.
- **Exploratory**: PSG sub-study (n=10, 1 night each condition) to compare wristband-detected onset vs. PSG stage-2 onset.
- **Analysis**: Paired t-test for primary outcome; Wilcoxon for self-report. Pre-register on OSF.

## Risks and limits

1. **False early fade**: Wristband wake specificity 0.18–0.54 means 46–82% of wake epochs mis-scored as sleep. Mitigated by: (a) requiring ≥2 consecutive sleep epochs, (b) requiring microphone agreement (if enabled), (c) 15-min minimum hold, (d) user stop button.
2. **Microphone unvalidated**: No published study validates phone-microphone respiratory-rate tracking for sleep-onset specificity vs. actigraphy. It is a hypothesis. Ship as optional, off by default.
3. **Noise level variance**: Room acoustics, pillow distance, phone model cause >3 dB variation. Calibration step reduces but doesn't eliminate this.
4. **Battery life unproven**: 7-night target depends on unmeasured hardware current draw. If actual draw >1.5 mA, life drops to <5 nights.
5. **Not for sleep disorders**: Does not diagnose or treat insomnia, apnea, or circadian disorders. Wellness tool only.
6. **Single-point failure**: If wristband dies mid-night, noise plays for full hold timer (max 60 min) then fades — safe but suboptimal.
7. **Bluetooth speaker latency**: BLE audio sync not guaranteed; phone speaker preferred for v1.

## Open questions

1. **Microphone value**: Does adding respiratory-rate agreement reduce false early-fade rate enough to justify complexity? Need pilot data (n=10) comparing wristband-only vs. wristband+mic early-fade triggers against PSG.
2. **Hold-time personalization**: Should default hold adapt based on user's first-week median detected latency? Risk: overfitting to noisy classifier.
3. **PPG-based sleep staging**: Can HRV features (RMSSD, LF/HF) improve wake specificity beyond actigraphy alone? Chinoy 2021 used actigraphy only; PPG adds cost and power.
4. **Calibration burden**: Can we use phone's own microphone to auto-calibrate output level (play tone, measure, adjust) instead of user SPL meter?
5. **Android audio latency**: AudioWorklet on Android 13+ has ~20 ms latency; acceptable for noise playback but may affect respiratory recording sync.
6. **Regulatory**: Wellness classification (no medical claims) in US/EU/UK. Confirm no "sleep monitoring" claims trigger FDA/MDSA.

## What makes it new

1. **Timer-first, detector-second architecture**: Fixed hold timer is the primary control; wristband *only shortens* fade. Inverts Kokoon's detector-first design, directly addressing the 46–82% false-stop risk from low wake specificity.
2. **Dual-signal early-fade gate**: Requires wristband *and* microphone agreement (when mic enabled) before early fade, plus 15-min minimum hold. No consumer product uses this conservative dual-signal rule.
3. **User stop as primary safety**: Physical button on wristband + app button immediately override all logic. Acknowledges detector unreliability instead of hiding it.
4. **Calibrated room-level noise**: Targets 46 ± 2 dB SPL at pillow (room level), matching Messineo 2017's effective dose. Most machines specify output at device, not pillow.
5. **No-cloud, on-device processing**: Microphone audio never leaves phone; sleep classification runs on wristband MCU. Privacy by architecture.

## Viability

**Who it helps**: Adults with mild sleep-onset difficulty (PSQI >5) who use white-noise machines but wake to them later, or find fixed timers stop too early/late. Not for diagnosed insomnia, apnea, or circadian disorders.

**What it takes to build**:
- **Hardware**: 4-layer PCB (nRF52840, BMI270, MAX30102, 300 mAh LiPo, pogo charger, tactile button) in TPU/PC enclosure. ~$18 BOM at 1k units.
- **Firmware**: FreeRTOS + TFLite Micro classifier (int8, ~40 KB), 25 Hz sensor fusion, BLE 5.0 GATT for epoch classifications.
- **App**: iOS (Swift, AudioWorklet) + Android (Kotlin, AudioRecord) with on-device RR extraction, calibration flow, study-mode logging.
- **Validation**: 30-person user study (2 weeks), bench tests, PSG sub-study (10 users).

**Rough cost** (at 1k units):
- BOM: $18
- Enclosure + strap: $6
- Assembly + test: $5
- Packaging + accessories: $3
- **Total COGS: ~$32**
- R&D (firmware, app, study): ~$120k (6 months, 2 engineers + 1 designer)
- Tooling: $8k (enclosure mold)
- Certification (FCC/CE/UKCA): $5k

**Easiest first test**: **Bench + 5-person pilot** (2 weeks).
1. Build 5 prototype wristbands (dev boards: nRF52840 DK + MAX30102 breakout + 300 mAh LiPo).
2. Run bench validation (PPG vs. ECG, battery draw, audio calibration).
3. 5 users, 3 nights each: Condition A (Sound Gate) vs. B (Fixed Timer), wristband-detected latency + self-report. No PSG.
4. Key pass criteria: (a) Battery ≥5 nights, (b) Early-fade triggers ≤2×/night, (c) No user stops from false early fade, (d) Detected latency A vs. B within ±5 min.

If pilot passes, proceed to 30-person study and custom PCB.