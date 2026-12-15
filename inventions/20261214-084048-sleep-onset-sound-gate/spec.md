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
5. **User stop control** (always available): Physical button on wristband (single press) and "Stop" button in app immediately begin 5-min fade to off, overriding any timer or early-fade logic. This is the safety backstop for the wristband's low wake specificity (0.18–0.54).
6. **Action**: Noise plays for the full hold duration unless early-fade triggers or user stops. At hold expiry (or early-fade trigger, or user stop), linear fade over 5 min to off. Maximum total play time: 60 min (prevents all-night play).

**Why this differs from Kokoon**: Kokoon fades *on* detected sleep onset. With wristband wake specificity of 0.18–0.54, that means fading while the user is still awake roughly half the time. Our design uses a timer as the primary control (matching the fixed-timer control condition in the test), and the wristband *only shortens* the fade — so we never stop noise earlier than a fixed timer would unless we have two independent signals (wristband + microphone) agreeing on sleep, and only after a 15-min minimum hold. A user-accessible stop control overrides everything.

**Why 30 min default hold**: Matches the fixed-timer control condition (Condition B in the test). Messineo 2017 measured stage-2 latency of 13 min with noise; 30 min provides margin for most users. The 15-min minimum before early-fade prevents premature fade from false sleep classifications.

## Parts

| Component | Specification | Notes |
|---|---|---|
| Wristband MCU | Nordic nRF52840 or ESP32-C3 (BLE 5.0, <1 mA idle) | Runs actigraphy + PPG algorithms on-device |
| Accelerometer | BMI270 or LSM6DSO (3-axis, 25 Hz, <5 µA) | Proven in consumer sleep trackers |
| PPG sensor | SFH 7072 (green + IR, reflective) + AFE (MAX30102 or equivalent) | Accurate at rest; motion artifact rejection in firmware |
| Battery | **300 mAh Li-polymer (3.7 V)** | **Engineering target**: ≥7 nights with 25 Hz accel + 25 Hz PPG + BLE bursts. Requires **≤0.7 mA average draw** (300 mAh / 168 h = 1.79 mA; with 60% duty cycling ≈ 1.1 mA; deep-sleep between epochs needed). **Mark as unvalidated until measured on hardware.** |
| Charging | Magnetic pogo pins (5 V, 100 mA) | No USB port; maintains water resistance |
| User button | Tactile click button (IP68 rated) on wristband side | Single press = immediate 5-min fade; long press (3 s) = pairing mode |
| Enclosure | Hypoallergenic TPU overmold on polycarbonate core, 22 mm watch strap lugs | IP68; weight ~22 g (larger battery) |
| Phone app | iOS 16+ / Android 13+; on-device audio processing (AudioWorklet / AudioRecord) | Microphone active only during user-set wind-down window (max 60 min); no cloud upload |
| Sound output | Phone speaker or paired Bluetooth speaker (calibrated to 46 dB SPL at pillow, room level) | Calibration: in-app tone + user places phone at pillow, measures with SPL meter app (or provided calibration card). Target: 46 ± 2 dB SPL (room level, +6 dB above quiet baseline ~40 dB). |
| Firmware | FreeRTOS; sleep/wake classifier quantized to int8 (TensorFlow Lite Micro) | Model trained on open datasets (MESA Sleep, Apple Heart and Movement) + Chinoy 2021 confusion matrix. Output: 30-s epoch classification (sleep/wake), not probability. |

## How to test it

**Bench validation**
1. PPG accuracy: Compare wristband HR vs. ECG (Polar H10) at rest, slow breathing (6 br/min), and during simulated sleep movements (n=10). Target: RMSE <3 bpm at rest, <6 bpm during movement.
2. Actigraphy sleep/wake: 3-night home study vs. PSG (n=15). Compute sensitivity, specificity, accuracy per Chinoy 2020 protocol. Target: sensitivity ≥0.90, specificity ≥0.40 (upper half of Chinoy's 0.18–0.54 range; improvement requires algorithm work, not a given).
3. Early-fade logic: Replay recorded actigraphy + microphone data from bench study; compute false-early-fade rate (trigger while PSG shows wake) and missed-early-fade rate (no trigger within 5 min of PSG sleep onset). Target: false-early-fade <10%, missed-early-fade <20%.
4. Battery life: 7-night continuous wear test (n=5) with 25 Hz accel + 25 Hz PPG + BLE burst every 30 s. Measure actual mAh consumed. Target: ≥168 h (7 nights). **Mark as unvalidated until measured.**
5. Microphone sleep-onset specificity: If microphone path is built, compare respiratory-rate-derived sleep-onset calls vs. PSG in same 3-night study. **No target — this is an unvalidated hypothesis.**

**User study** (wellness, not medical)
- 4-week crossover (n=30): Week 1-2: fixed 30-min timer (control); Week 3-4: Sleep-Onset Sound Gate (early-fade enabled). Primary: sleep-onset latency (actigraphy). Secondary: self-reported sleep quality (PSQI), number of nights user pressed stop button. No PSG; actigraphy only.

## Risks and limits

- **Wristband wake specificity 0.18–0.54**: Even with dual-signal early-fade rule, false sleep classifications will occur. The user stop button is the ultimate safety control.
- **Microphone path unvalidated**: No published study validates phone-microphone respiratory-rate tracking for sleep-onset specificity versus actigraphy. If built, it must be opt-in and off by default.
- **Battery life unvalidated**: 300 mAh target of 7 nights assumes aggressive duty cycling and deep sleep; real-world BLE overhead, sensor drift, and temperature may reduce this.
- **Calibration dependency**: 46 dB SPL at pillow depends on phone placement, speaker, room acoustics. User calibration step adds friction; error of ±3 dB is likely.
- **Single-sensor PPG**: Motion artifact during restless sleep onset may degrade HRV features used by classifier.
- **No medical claims**: This is a wellness tool. It does not diagnose or treat insomnia or any sleep disorder.
- **Population limits**: Tested in healthy adults. Not validated for sleep apnea, PLMD, or medication-affected sleep architecture.

## Open questions

1. **Microphone value**: Does adding respiratory-rate tracking meaningfully reduce false-early-fade rate versus wristband alone? Requires the 3-night PSG study with microphone recording.
2. **Early-fade threshold**: Is 2 consecutive epochs (60 s) optimal, or should it be 3 (90 s) to further reduce false fades? Trade-off: fewer false fades vs. later fade (more post-onset noise).
3. **Battery chemistry**: 300 mAh Li-polymer in 22 g enclosure — can we fit 350 mAh with a custom pouch cell? Cost vs. runtime trade-off.
4. **Classifier retraining**: Chinoy 2021 confusion matrix is from a specific device (Empatica E4). Our sensor suite differs. How much labeled data (PSG nights) is needed to adapt the model?
5. **Android audio latency**: AudioWorklet on iOS is low-latency; Android AudioRecord varies by device. Does calibration tone + SPL meter app work reliably across top 10 Android models?
6. **Stop button discoverability**: Will users find and use the physical button in a drowsy state? Needs formative usability test (n=5–8).

## What makes it new

- **Timer-primary, detector-secondary architecture**: Fixed hold timer (user-set, default 30 min) is the control; wristband + optional microphone can only *shorten* the fade, never extend it. This inverts the Kokoon model (detector-primary).
- **Dual-signal early-fade gate**: Requires wristband sleep classification **and** microphone respiratory pattern (if enabled) **and** 15-min minimum hold — three independent conditions — before fading early.
- **User stop control as first-class safety**: Physical button on wristband + app button, both immediately override all logic. Designed explicitly for the wristband's low wake specificity (0.18–0.54).
- **Calibrated 46 dB SPL target**: Tied to Messineo 2017's effective level (+6 dB above quiet baseline), with in-app calibration flow using phone at pillow.
- **Maximum 60-min play**: Hard cap prevents all-night exposure, unlike all-night machines or open-ended timers.
- **Wellness framing, no medical claims**: Explicitly not a sleep disorder treatment; designed for people who want noise to fall asleep but not stay asleep.

## Viability

**Who it helps**: People who use white noise to fall asleep but find it disruptive later — light sleepers, people in noisy environments, shift workers napping daytime, travelers. Also people with ADHD or anxiety who use sound as a wind-down cue but don't want all-night exposure.

**What it takes to build**:
- **Hardware**: Custom PCB (nRF52840 + BMI270 + MAX30102 + 300 mAh Li-poly + pogo charging + tactile button) in TPU/PC enclosure. ~4–6 layer board. Tooling: injection mold for enclosure (~$8–12k), PCBA fixture (~$2k).
- **Firmware**: FreeRTOS + TFLite Micro classifier (int8, ~50 KB), BLE 5.0 GATT service for epoch classifications, button interrupt handler, battery monitoring.
- **App**: iOS (Swift, AudioWorklet) + Android (Kotlin, AudioRecord) with calibrated noise generator, wind-down timer, early-fade toggle, microphone opt-in, stop button, calibration flow.
- **Validation**: 3-night PSG study (n=15) for actigraphy; 7-night battery test (n=5); 4-week crossover user study (n=30).

**Rough cost (at 1,000 units)**:
- BOM: MCU $3.50 + Accel $1.20 + PPG $2.00 + Battery $1.80 + Enclosure $2.50 + Button $0.40 + PCB $1.50 + Assembly $3.00 = **~$15.90**
- Tooling amortized: ~$22k / 1,000 = **$22**
- Firmware/app dev: ~3 engineer-months (~$45k) = **$45**
- Validation studies: PSG nights ~$2k/night × 45 = $90k + user study ~$15k = **$105**
- **Total per unit at 1k: ~$188** (dominated by validation). At 10k: ~$60.

**Easiest first test**:
1. Build 5 prototype wristbands (off-the-shelf dev kits: nRF52840 DK + BMI270 shuttle + MAX30102 breakout + 300 mAh Li-poly + 3D-printed case).
2. Run 3-night PSG validation (n=5) for actigraphy sensitivity/specificity vs. Chinoy 2020 protocol.
3. Run 7-night battery test (n=3) with actual firmware (25 Hz accel + 25 Hz PPG + BLE burst/30 s).
4. If sensitivity ≥0.90 and battery ≥5 nights, proceed to app + early-fade logic + user study.

**Decision gate**: If PSG specificity <0.35 or battery <4 nights, redesign sensor duty cycling or classifier before app investment.