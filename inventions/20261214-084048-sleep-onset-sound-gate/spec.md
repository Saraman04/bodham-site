## The problem

Steady broadband noise at ~46 dB SPL (room level) shortens sleep-onset latency (time to stage-2 sleep) but provides no benefit — and may fragment sleep — if it continues after onset. Consumer white-noise machines either run all night or use fixed timers (15, 30, 60 min). A fixed 15-minute timer stops while many users are still awake; a 30- or 60-minute timer keeps playing after sleep has begun. Neither matches the individual's actual sleep onset.

Evidence: Messineo 2017 (n=18, within-subject) found filtered broadband noise at 46.0 dB versus 40.1 dB (room level) reduced stage-2 latency from 19 min to 13 min. The benefit occurs *before* stage-2 onset. No study shows benefit from starting noise *after* sleep onset.

## How it works

**Core principle**: Play steady broadband noise at ~46 dB SPL (room level, +6 dB above quiet baseline) *starting at wind-down*, continue for a user-set minimum hold time (default 30 min), then fade out. A wristband detector can *shorten* the fade if it classifies sleep earlier — but never extends the hold. This makes the timer the safety control; the wristband is an optimization, not a gate.

**Detection chain** (wristband + phone app):
1. **Wind-down start** (user-triggered): User taps "Wind Down" in app. Phone begins playing calibrated broadband noise at 46 ± 2 dB SPL (room level, measured at pillow). A hold timer starts (default 30 min, user-adjustable 15–60 min).
2. **Wristband** (runs continuously): Continuous actigraphy (25 Hz) + optical heart-rate (PPG, 25 Hz) at rest. Output: per-epoch (30 s) sleep/wake *classification* (not probability). Known performance: sleep sensitivity ≥0.93, wake specificity 0.18–0.54 (Chinoy 2021; Chinoy 2020). High sensitivity means few true-sleep epochs are missed; low specificity means many wake epochs are mis-scored as sleep.
3. **Phone microphone** (optional, secondary): Records respiratory acoustics *only during the wind-down window* (max 60 min, user-set). On-device processing extracts respiratory rate variability; no raw audio leaves the phone. No published validation for sleep-onset specificity versus actigraphy — this is a hypothesis, not a claim.
4. **Early-fade rule** (conservative, *only shortens* the hold): If wristband classifies "sleep" for ≥2 consecutive epochs *and* (if microphone active) respiratory pattern consistent with sleep for ≥2 consecutive epochs, *and* at least 15 min of the hold timer have elapsed, begin 5-min linear fade to off. The wristband never extends the hold; it can only trigger an earlier fade.
5. **Action**: Noise plays for the full hold duration unless early-fade triggers. At hold expiry (or early-fade trigger), linear fade over 5 min to off. Maximum total play time: 60 min (prevents all-night play).

**Why this differs from Kokoon**: Kokoon fades *on* detected sleep onset. With wristband wake specificity of 0.18–0.54, that means fading while the user is still awake roughly half the time. Our design uses a timer as the primary control (matching the fixed-timer control condition in the test), and the wristband *only shortens* the fade — so we never stop noise earlier than a fixed timer would unless we have two independent signals (wristband + microphone) agreeing on sleep, and only after a 15-min minimum hold.

**Why 30 min default hold**: Matches the fixed-timer control condition (Condition B in the test). Messineo 2017 measured stage-2 latency of 13 min with noise; 30 min provides margin for most users. The 15-min minimum before early-fade prevents premature fade from false sleep classifications.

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
3. Early-fade logic: Replay recorded actigraphy + microphone data from bench study; compute false-early-fade rate (trigger while PSG shows wake) and missed-early-fade rate (no trigger within 5 min of PSG sleep onset). Target: false-early-fade <10%, missed-early-fade <15%.
4. Sound level: Calibrate 46 dB SPL at pillow across 5 phone models + 2 BT speakers. Tolerance ±2 dB.
5. Battery life: Continuous 25 Hz accel + 25 Hz PPG + 1 BLE burst/min. Target ≥7 nights (120 mAh) — **measure and report actual**, not estimate.

**User study (wellness, not medical)**
- Design: Randomized crossover, n=30 adults with self-reported sleep-onset latency >30 min (no diagnosed sleep disorders).
- Conditions: (A) Sound Gate (noise from wind-down start, hold 30 min default, early-fade if wristband+microphone agree on sleep after 15 min), (B) Fixed 30-min timer (same noise, starts at wind-down, holds 30 min, fades 5 min), (C) No noise.
- **Control is Condition B** — the fixed timer already in the Sleep build sheet. The wristband must beat this.
- Primary: Sleep-onset latency (actigraphy-confirmed, not PSG).
- Secondary: WASO (wake after sleep onset), subjective sleep quality (Likert), number of nights early-fade triggered.
- Analysis: Within-subject comparison A vs B (primary), A vs C (secondary).

## Risks and limits

- **Wristband wake specificity 0.18–0.54**: Even with dual-signal confirmation and 15-min minimum hold, early-fade may trigger while awake. Mitigation: timer is primary; early-fade only shortens, never extends.
- **Microphone unvalidated**: No published study validates phone-microphone respiratory-rate tracking for sleep-onset specificity versus actigraphy. It is a hypothesis; the system works with wristband alone (2-epoch sleep classification after 15-min hold).
- **Battery life guess**: 120 mAh at 25 Hz accel + 25 Hz PPG + BLE is unmeasured. May need larger battery or lower sample rates.
- **Calibration burden**: User must calibrate 46 dB SPL at pillow with SPL meter app or provided card. Variability across phones/speakers ±2 dB target.
- **Not for sleep disorders**: Wellness tool only. No claims for insomnia, sleep apnea, or other conditions.
- **Single-night variability**: Sleep onset varies night to night; fixed hold timer may still be too long or short for some nights. Early-fade mitigates but does not eliminate this.

## Open questions

1. Does dual-signal (wristband + microphone) confirmation after 15-min hold reduce false-early-fade below 10% in real use? Bench target is <10%; needs validation.
2. What is the optimal default hold time? 30 min matches Condition B; user data may suggest 25 or 35 min.
3. Can the wristband classifier be improved to specificity ≥0.60 without losing sensitivity? Requires algorithm work on open datasets + Chinoy confusion matrix.
4. Does early-fade improve next-morning alertness or subjective quality versus fixed 30-min timer? Primary outcome is sleep-onset latency; secondary outcomes exploratory.
5. Battery life at 25 Hz dual-sensor: actual measured nights per charge.

## What makes it new

- **Timer-primary, wristband-shortens architecture**: Unlike Kokoon (fade on detected sleep) or fixed timers (rigid), this uses a user-set hold timer as the safety control, with wristband+microphone confirmation *only shortening* the fade. This directly addresses the 46–82% false-stop error rate of 15-min timers and the over-play of 30/60-min timers.
- **Explicit use of Chinoy 2021 wake specificity (0.18–0.54) to design the fusion rule**: The 15-min minimum hold + dual-signal requirement is a direct response to known low specificity, not an afterthought.
- **Control condition is the existing fixed timer**: The test compares against Condition B (fixed 30-min timer), not just "no noise." The wristband must beat the timer already in the product build sheet.
- **Calibrated 46 dB SPL at pillow, room level**: Matches Messineo 2017's beneficial level (+6 dB above quiet baseline), not an arbitrary volume.
- **Microphone active only during wind-down window (max 60 min)**: Privacy by design; no all-night recording.

## Viability

**Who it helps**: Adults with self-reported sleep-onset latency >30 min who use white-noise machines or phone apps with fixed timers. Not for diagnosed sleep disorders.

**What it takes to build**:
- Hardware: ~$18 BOM (MCU $3, accel $1.50, PPG $2.50, battery $1.50, enclosure $4, strap $2, charging dock $3.50). 12-week prototype cycle (PCB 4 weeks, firmware 6 weeks, enclosure 2 weeks overlap).
- Firmware: Sleep/wake classifier ported to TensorFlow Lite Micro (int8), FreeRTOS, BLE protocol for epoch classifications.
- App: iOS/Android, audio calibration flow, wind-down timer, early-fade logic, local microphone processing (AudioWorklet / AudioRecord). 8-week sprint.
- Calibration: Provide credit-card-sized SPL calibration card (printed reference tone QR code) or in-app SPL meter guide.

**Rough cost**: Prototype batch (50 units) ~$4,500 (PCBA $1,200, enclosure $800, assembly $1,500, app dev $1,000). Unit cost at 1k: ~$22.

**Easiest first test**: **Bench validation #3 (early-fade logic replay)**. Use existing actigraphy+PPG data from Chinoy 2021 or MESA Sleep, simulate microphone respiratory signal (or omit), run early-fade rule offline. Compute false-early-fade and missed-early-fade rates. No hardware build needed; validates the core logic before committing to PCB. If false-early-fade >10%, adjust hold minimum or confirmation epochs before building.