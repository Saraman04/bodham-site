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
1. PPG accuracy: Compare wristband HR vs. ECG (Polar H10) at rest, slow breathing (6 br/min), and during simulated sleep movements (n=10). Target: RMSE <3 bpm at rest, <6 bpm during movement.
2. Battery life: Run full sensing pipeline (25 Hz accel + 25 Hz PPG, 60% duty cycle, BLE burst every 30 s) on bench supply. Measure average current. Target: ≤1.1 mA. Log voltage curve to 3.0 V cutoff.
3. Audio calibration: Phone speaker + SPL meter at pillow distance. Verify 46 ± 2 dB SPL broadband noise across 3 phone models (iOS/Android).
4. Early-fade logic: Unit-test firmware rule with synthetic epoch sequences (sleep/wake labels). Verify: never extends hold; triggers only after 15 min + 2 concordant epochs; user button overrides immediately.

**User study (RCT, crossover, n=30 target)**
- **Condition A (adaptive)**: Wind-down noise + wristband early-fade rule + microphone (optional arm).
- **Condition B (fixed timer)**: Wind-down noise + fixed 30-min hold + 5-min fade (no early-fade).
- **Washout**: 7 days.
- **Primary outcome**: **Minutes of noise played after sleep onset** (derived from app log: hold duration − early-fade trigger time, or full hold if no early-fade). Lower is better (less post-onset noise).
- **Secondary outcomes**: Stop-button presses per night (user dissatisfaction proxy); actigraphy sleep-onset latency (check that Condition A does not worsen latency vs B); Pittsburgh Sleep Quality Index (PSQI) change over 2 weeks.
- **Analysis**: Paired t-test (or Wilcoxon) on primary outcome. Latency non-inferiority margin: +5 min.
- **Data logged per night**: Wind-down start, hold setting, early-fade trigger time (if any), stop-button presses, actigraphy epochs, microphone flag (on/off).

## Risks and limits

| Risk | Likelihood | Mitigation |
|---|---|---|
| Wristband false-sleep (low wake specificity 0.18–0.54) triggers early fade while user awake | High | 15-min minimum hold + dual-signal requirement (wristband + microphone) + user stop button |
| Microphone adds no validated specificity | Medium | Microphone off by default; marked hypothesis; study includes microphone-on/off sub-arms |
| Battery life <7 nights | Medium | Bench validation before user study; firmware duty-cycle tuning; 300 mAh is largest practical in 22 g form factor |
| Phone speaker cannot reach 46 dB SPL at pillow without distortion | Low | Calibration step; allow Bluetooth speaker fallback; document phone models that pass |
| User forgets to tap "Wind Down" | Medium | App reminder at bedtime; NFC tag on nightstand as optional trigger |
| Noise at 46 dB disturbs bed partner | Low | Directional phone speaker placement; Bluetooth speaker on user's side; volume calibration per user |

## Open questions

1. **Microphone validation**: Does respiratory-rate variability from phone microphone add sleep-onset specificity beyond wristband alone? (Current: hypothesis only.)
2. **Optimal hold duration**: Is 30 min default right for most users, or should it adapt from prior nights' latency?
3. **Wake specificity improvement**: Can adding HRV features (RMSSD, LF/HF) to the classifier raise wake specificity above 0.54 without losing sleep sensitivity?
4. **Long-term adherence**: Will users keep tapping "Wind Down" nightly after 2 weeks?
5. **Regulatory**: Wellness device (no medical claims). Confirm no FDA 510(k) needed for "sleep onset detection" as optimization, not diagnosis.

## What makes it new

- **Timer-first, detector-second architecture**: Fixed hold timer is the safety control (matching RCT control condition); wristband *only shortens* fade. Avoids Kokoon's error of fading on single-signal detection with 0.18–0.54 wake specificity.
- **Dual-signal early-fade gate**: Requires wristband *and* microphone concordance + 15-min minimum hold. Conservative by design.
- **User stop button as primary override**: Physical button on wristband + app button. Acknowledges detector limitations honestly.
- **Primary outcome = post-onset noise minutes**: Directly measures the problem (noise after sleep starts), not latency (which both arms share because noise starts at wind-down).
- **Battery budget stated as measured average (1.1 mA), not wishful idle current**: 300 mAh / 168 h = 1.79 mA theoretical; 60% duty cycle → 1.1 mA target. Marked unvalidated.

## Viability

**Who it helps**: People who use white-noise machines but wake from all-night noise, or find fixed timers stop too early/late. Wellness users, not patients.

**What it takes to build**:
- Firmware: ~3 months (classifier porting, BLE, early-fade logic, battery optimization)
- App: ~2 months (audio playback, calibration, microphone processing, study logging)
- Hardware: 2 PCB spins (EVT/DVT), enclosure tooling, battery qualification — ~4 months
- User study: 8 weeks recruitment + 2 weeks crossover + analysis

**Rough BOM cost (1k units)**: MCU $3.50 + accel $1.20 + PPG $2.00 + battery $1.50 + enclosure $4.00 + charging $0.80 + PCB/assembly $3.00 = **~$16**.

**Easiest first test**: **Bench battery validation** (item 2 above). Run full pipeline on nRF52840 DK with 300 mAh cell. Measure average current over 24 h. If >1.1 mA, optimize duty cycle or increase battery before building custom PCB. This single number gates the whole project.