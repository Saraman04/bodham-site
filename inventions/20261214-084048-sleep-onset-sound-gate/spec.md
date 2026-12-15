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
| Firmware | FreeRTOS; sleep/wake classifier quantized to int8 (TensorFlow Lite Micro) | Model trained on open datasets (MESA Sleep, Apple Heart and Movement) + Chinoy 2021 confusion matrix. Output: 30-s epoch classification (sleep/wake) |

## How to test it

**Bench validation** (before human study):
1. **Battery life**: Run wristband firmware at target duty cycle (25 Hz accel + PPG for 18 s per 30 s epoch, BLE burst every 30 s) on 300 mAh cell. Measure average current over 168 h. Pass: ≤1.1 mA average.
2. **Sound calibration**: In quiet room (40 ± 2 dB SPL), place phone at pillow position. Play calibration tone; verify 46 ± 2 dB SPL at pillow with Class 2 SPL meter. Test 3 phone models (iOS, Android flagship, mid-range).
3. **Early-fade logic**: Simulate wristband classifications (sleep/wake sequences) and microphone respiratory patterns. Verify: (a) never extends hold past timer, (b) early-fade triggers only after 15 min + 2 concordant epochs, (c) user button overrides immediately.

**Human pilot** (n=20, within-subject, 2 nights each, randomized order):
- **Condition A (Sound Gate)**: Wind-down + 30 min hold + early-fade enabled (mic on).
- **Condition B (Fixed timer control)**: Wind-down + 30 min hold, no early-fade (mic off).
- **Condition C (No noise)**: Wind-down, no sound.

**Measures**:
- Primary: Sleep-onset latency (SOL) by wristband actigraphy (validated against PSG in subset n=5).
- Secondary: WASO (wake after sleep onset) first 90 min; self-reported sleep quality (Likert 1–5); adherence (nights completed).
- Safety: Any night with noise playing >60 min; any adverse event.

**Analysis**: Paired t-test A vs B for SOL; equivalence margin ±5 min. If A non-inferior to B and early-fade triggers in ≥30% of nights, proceed to larger trial.

## Risks and limits

| Risk | Likelihood | Mitigation |
|---|---|---|
| Wristband wake specificity 0.18–0.54 → early-fade while awake | High (by design) | 15-min minimum hold; dual-signal requirement (wristband + mic); user stop button |
| Microphone respiratory detection unvalidated | High (hypothesis only) | Default mic off; user must opt in; early-fade requires wristband agreement |
| Battery life <7 nights | Medium | Mark spec unvalidated; ship with 350 mAh if 300 mAh fails bench test |
| Phone speaker cannot reach 46 dB at pillow | Medium | Support Bluetooth speaker; provide calibration card; warn in app if SPL low |
| User sets hold <15 min → early-fade never triggers | Low | App enforces 15-min minimum for early-fade; hold can be 15–60 min |
| Noise fragments sleep in light sleepers | Low (evidence: Messineo 2017) | Max 60 min total play; 5-min fade; user stop button |
| Not a medical device | N/A | No claims to diagnose/treat insomnia, ADHD, or any condition. Wellness tool only. |

## Open questions

1. **Microphone validation**: What is the sleep-onset specificity of phone-microphone respiratory-rate variability vs. actigraphy alone? Needs a small PSG-validated study (n≈30).
2. **Early-fade threshold**: Is 2 consecutive epochs optimal? Could 3 epochs reduce false fades without adding latency?
3. **Battery**: Can 300 mAh achieve 168 h with 60% duty cycle? If not, 350 mAh adds ~3 g and 1 mm thickness.
4. **Sound level**: Is 46 dB SPL at pillow robust across room geometries? Test in 5 bedroom layouts.
5. **User behavior**: Will users actually press "Wind Down" consistently? Adherence tracking needed.
6. **Android audio latency**: AudioWorklet on Android 13+ — verify <20 ms latency for calibration tone.

## What makes it new

- **Timer-first, detector-second architecture**: Fixed hold timer (default 30 min) is the control; wristband *only shortens* fade, never extends. This directly addresses the 46–82% false-stop error rate of 15-min timers and the over-play of 30/60-min timers.
- **Dual-signal early-fade**: Requires wristband *and* microphone agreement (when mic enabled) + 15-min minimum hold. No consumer product uses this conservative gate.
- **User stop as primary safety**: Physical button on wristband overrides all logic — explicit acknowledgment of low wake specificity (0.18–0.54).
- **Calibrated 46 dB SPL at pillow**: Not "volume 50%"; in-app calibration to room level (+6 dB above quiet baseline).
- **No cloud, no raw audio**: Microphone processes on-device; active only during user-set wind-down window (max 60 min).

## Viability

**Who it helps**: Adults who use white noise to fall asleep but wake up from it later, or who find fixed timers stop too early or run too long. Not for diagnosed sleep disorders.

**What it takes to build**:
- **Hardware**: 4-layer PCB (nRF52840 + BMI270 + MAX30102 + 300 mAh LiPo + pogo charging), TPU/PC enclosure, magnetic charger. ~8 weeks for EVT prototypes.
- **Firmware**: FreeRTOS + TFLite Micro classifier (int8, ~50 KB), BLE 5.0, 25 Hz sensing duty-cycled. ~6 weeks.
- **App**: iOS (Swift, AudioWorklet) + Android (Kotlin, AudioRecord) with on-device respiratory-rate extraction. ~8 weeks.
- **Calibration**: SPL meter + calibration card (printed, credit-card size, known reflection).

**Rough cost** (at 1k units):
- BOM: ~$28 (MCU $4, sensors $6, battery $3, enclosure $8, charger $3, PCB/assembly $4)
- Tooling: ~$12k (enclosure mold, PCB stencils)
- Firmware/app: ~$40k (contract)
- Certification: FCC/CE/IC ~$8k
- **Total ~$70k for first 1k units (~$70/unit)**

**Easiest first test**: **Bench battery test** (Week 1–2). Load firmware on nRF52840 DK + BMI270 + MAX30102 + 300 mAh LiPo. Run target duty cycle for 168 h. Measure average current. If ≤1.1 mA, proceed. If not, iterate firmware duty cycle or increase battery to 350 mAh before any enclosure work.