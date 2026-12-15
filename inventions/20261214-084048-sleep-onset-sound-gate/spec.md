## The problem

Steady broadband noise at ~46 dB SPL (room level) shortens sleep-onset latency (time to stage-2 sleep) but provides no benefit — and may fragment sleep — if it continues after onset. Consumer white-noise machines either run all night or use fixed timers (15, 30, 60 min). A fixed 15-minute timer stops while many users are still awake; a 30- or 60-minute timer keeps playing after sleep has begun. Neither matches the individual's actual sleep onset.

Evidence: Messineo 2017 (n=18, within-subject) found filtered broadband noise at 46.0 dB versus 40.1 dB (room level) reduced stage-2 latency from 19 min to 13 min. The benefit occurs *before* stage-2 onset. No study shows benefit from starting noise *after* sleep onset. Chinoy 2021 (n=30, PSG-validated) reports wrist actigraphy sleep sensitivity ≥0.93 and wake specificity 0.18–0.54 — meaning many wake epochs are misclassified as sleep.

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
2. Actigraphy classification: Replay Chinoy 2021 accelerometer segments through firmware classifier; target ≥0.93 sleep sensitivity, report wake specificity.
3. Battery life: Run full sensing pipeline (25 Hz accel 18 s/30 s epoch, 25 Hz PPG 18 s/30 s epoch, BLE burst every 30 s) on hardware until 3.0 V cutoff. Target ≥168 h. Log mA profile per epoch.
4. Audio calibration: Phone speaker + SPL meter at pillow distance (30 cm). Verify 46 ± 2 dB SPL broadband noise. Test fade linearity (5 min, 1 dB steps).
5. Early-fade logic: Unit-test firmware rule engine with synthetic epoch streams (sleep/wake/mixed). Verify: never extends hold; fades only after 15 min + 2 concordant epochs; user button overrides immediately.

**User study (wellness, not medical)**
- Design: Within-subject, randomized crossover, n=30 healthy adults (self-reported sleep onset >20 min). Two conditions, 7 nights each, 1-week washout.
- Condition A (Sound Gate): Wind-down noise at 46 dB, 30-min hold, early-fade enabled (wristband + optional mic).
- Condition B (Fixed Timer): Identical noise, 30-min hold, *no* early-fade (timer only).
- **Primary outcomes** (measured by wristband actigraphy, validated against PSG subset n=10):
  1. Minutes of noise *after* sleep onset (actigraphy first "sleep" epoch). Lower is better.
  2. Wake after sleep onset (WASO) minutes during noise playback. Lower is better.
- Secondary: Sleep-onset latency (for reference only; Conditions A and B share identical pre-onset noise). Subjective sleep quality (PSQI item 6).
- Analysis: Paired t-test or Wilcoxon on primary outcomes. Pre-register on OSF.
- Safety: Adverse events (awakening from noise, skin irritation). Stop button usage logged.

## Risks and limits

1. **Wristband wake specificity 0.18–0.54** (Chinoy 2021): Many wake epochs classified as sleep. Mitigation: early-fade requires 2 concordant epochs + microphone (if on) + 15-min minimum hold + user stop button.
2. **Microphone sleep-onset specificity unvalidated**: No published study compares phone-mic respiratory-rate tracking vs. actigraphy for sleep onset. Marked as hypothesis.
3. **Battery target unvalidated**: 300 mAh / 1.1 mA average = 11.4 days theoretical; real-world with BLE, firmware overhead, battery aging unknown. Must measure on hardware before commit.
4. **Sound level at pillow varies**: Phone placement, bedding, room acoustics. Calibration step mitigates but user compliance unknown.
5. **Not a medical device**: No claims to diagnose or treat insomnia, ADHD, or any condition. Wellness tool only.
6. **Single-axis evidence**: Messineo 2017 (n=18) is the only controlled study on 46 dB broadband noise for sleep onset. Effect size may not replicate.
7. **Early-fade may not trigger**: If wristband + mic disagree, noise plays full 30 min — same as Condition B. This is by design (timer is primary).

## Open questions

1. **Battery**: Can 300 mAh achieve ≤1.1 mA average with nRF52840 + BMI270 + MAX30102 + BLE? Need hardware bring-up.
2. **Microphone value**: Does adding phone-mic respiratory tracking improve early-fade precision (reduce false fades) enough to justify complexity? A/B test in user study (mic on vs. off subgroups).
3. **Hold duration**: Is 30 min optimal? Messineo 2017: 13 min stage-2 latency with noise. Could 20 min hold suffice? Test 20 vs. 30 vs. 40 min in pilot.
4. **Classifier generalization**: Chinoy 2021 confusion matrix from specific device/population. Will quantized TFLite model on MESA + Apple data transfer? Need validation on held-out PSG data.
5. **Bluetooth speaker latency**: If user pairs BT speaker, fade command latency must be <500 ms to avoid audible glitch. Test common speakers.
6. **Regulatory**: Wellness classification (no medical claims). FCC/CE for BLE. RoHS for materials.

## What makes it new

1. **Timer-primary, detector-secondary architecture**: Unlike Kokoon (detector-primary), the fixed hold timer is the safety control; wristband only shortens fade. This directly addresses the 15-min timer false-stop problem (46–82% error rate per critic) without introducing premature-fade risk from low-specificity detection.
2. **Dual-signal early-fade gate**: Requires wristband *and* microphone concordance + 15-min minimum hold. No prior consumer system fuses actigraphy + respiratory acoustics for sleep-onset gating.
3. **User stop button as first-class control**: Physical button on wristband overrides all logic — acknowledges detector limitations honestly.
4. **Study endpoints matched to mechanism**: Primary outcomes are *minutes of noise after sleep onset* and *WASO during playback* — not sleep-onset latency (which is identical in both conditions by design).
5. **Open calibration**: 46 dB SPL at pillow via phone + SPL meter app, not proprietary hardware.

## Viability

**Who it helps**: Adults who use white noise to fall asleep but dislike it running all night, or find fixed timers stop too early/late. Not for diagnosed sleep disorders.

**What it takes to build**:
- Hardware: 4-layer flex PCB (nRF52840, BMI270, MAX30102, 300 mAh LiPo, pogo charging, button, LED). Enclosure: TPU overmold on PC core. ~$18 BOM at 1k units.
- Firmware: FreeRTOS + TFLite Micro classifier (int8, ~40 KB). BLE 5.0 for phone sync.
- App: iOS (Swift, AudioWorklet) / Android (Kotlin, AudioRecord). On-device audio processing only.
- Calibration: In-app tone + SPL meter workflow.
- Validation: Bench + 30-person crossover study (6 weeks).

**Rough cost** (1k units): BOM $18, PCB assembly $7, enclosure $5, packaging $2, firmware/app dev $40k (fixed), study $15k. Unit cost ~$32 + amortized dev. Retail target $129–$149.

**Easiest first test**: Build 5 prototype wristbands (nRF52840 DK + BMI270 + MAX30102 + 300 mAh LiPo on perf board). Run battery life benchmark (full sensing pipeline) for 7 days. If ≥168 h achieved, proceed to classifier validation and app build. If not, redesign power architecture (lower duty cycle, larger battery, or lower sample rate) before investing in custom PCB.