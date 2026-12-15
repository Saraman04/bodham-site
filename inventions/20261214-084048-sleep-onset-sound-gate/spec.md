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
| Battery | **300 mAh Li-polymer (3.7 V)** | **Target**: ≥7 nights with 25 Hz accel + 25 Hz PPG + BLE bursts. Requires **≤0.7 mA average draw** (300 mAh / 168 h = 1.79 mA; with 60% duty cycling ≈ 1.1 mA; deep-sleep between epochs needed). **Mark as engineering target until measured.** |
| Charging | Magnetic pogo pins (5 V, 100 mA) | No USB port; maintains water resistance |
| Enclosure | Hypoallergenic TPU overmold on polycarbonate core, 22 mm watch strap lugs | IP68; weight ~22 g (larger battery) |
| Phone app | iOS 16+ / Android 13+; on-device audio processing (AudioWorklet / AudioRecord) | Microphone active only during user-set wind-down window (max 60 min); no cloud upload |
| Sound output | Phone speaker or paired Bluetooth speaker (calibrated to 46 dB SPL at pillow, room level) | Calibration: in-app tone + user places phone at pillow, measures with SPL meter app (or provided calibration card). Target: 46 ± 2 dB SPL (room level, +6 dB above quiet baseline ~40 dB). |
| Firmware | FreeRTOS; sleep/wake classifier quantized to int8 (TensorFlow Lite Micro) | Model trained on open datasets (MESA Sleep, Apple Heart and Movement) + Chinoy 2021 confusion matrix. Output: 30-s epoch classification (sleep/wake), not probability. |

## How to test it

**Bench validation**
1. PPG accuracy: Compare wristband HR vs. ECG (Polar H10) at rest, slow breathing (6 br/min), and during simulated sleep movements (n=10). Target: RMSE <3 bpm at rest, <6 bpm during movement.
2. Actigraphy sleep/wake: 3-night home study vs. PSG (n=15). Compute sensitivity, specificity, accuracy per Chinoy 2020 protocol. Target: sensitivity ≥0.90, specificity ≥0.40 (upper half of Chinoy's 0.18–0.54 range; improvement requires algorithm work, not a given).
3. Early-fade logic: Replay recorded actigraphy + microphone data from bench study; compute false-early-fade rate (trigger while PSG shows wake) and missed-early-fade rate (no trigger within 5 min of PSG sleep onset). Target: false-early-fade <10%, missed-early-fade <15%.
4. Sound level: Calibrate 46 dB SPL at pillow across 5 phone models + 2 BT speakers. Tolerance ±2 dB.
5. Battery life: 7-night continuous wear test (n=5 units) with wind-down triggered nightly, 30-min hold, no early-fade. Log mAh consumed per night. Target: ≤40 mAh/night (≤0.7 mA average).

**User study (RCT, within-subject, n=30 target)**
- **Condition A (adaptive)**: Wind-down + 30-min hold + early-fade enabled (wristband + microphone).
- **Condition B (fixed timer)**: Wind-down + 30-min hold, no early-fade (matches current consumer timers).
- **Condition C (no noise)**: Wind-down routine only, no sound (baseline).
- **Washout**: 1 night between conditions. Order randomized.
- **Primary outcomes** (measured by PSG or validated home sleep test):
  1. **Minutes of noise after sleep onset** (Condition A vs B — A should be lower).
  2. **Wake after sleep onset (WASO)** (Condition A vs C — A should not increase WASO; B may increase it).
- **Secondary outcomes**: Sleep-onset latency (exploratory; A and B both play noise from t=0, so no difference expected), total sleep time, subjective sleep quality (Likert).
- **Statistical plan**: Linear mixed models with condition as fixed effect, participant as random effect. Pairwise comparisons with Holm correction. Pre-register on OSF.

## Risks and limits

| Risk | Likelihood | Mitigation |
|---|---|---|
| Wristband wake specificity too low (0.18–0.54) → early-fade triggers while awake | High | Dual-signal requirement (wristband + microphone), 15-min minimum hold, timer is primary control |
| Microphone respiratory detection unvalidated for sleep onset | High | Make microphone optional; early-fade requires wristband agreement; log microphone-only decisions for offline analysis |
| Battery life <7 nights at target draw | Medium | 300 mAh cell; duty-cycle PPG (e.g., 10 s on / 20 s off after first 15 min); deep-sleep MCU between epochs; measure early |
| Phone speaker cannot reach 46 dB SPL at pillow without distortion | Medium | Support Bluetooth speaker; provide calibration card; warn if measured level <42 dB |
| User forgets to tap "Wind Down" | High | Optional bedtime reminder; NFC tag on nightstand for one-tap start |
| Noise at 46 dB disturbs bed partner | Medium | Directional speaker or bone-conduction pillow speaker as accessory; user-adjustable down to 40 dB |
| Classifier trained on lab data fails in home environment | Medium | On-device fine-tuning (federated) after 7 nights; fallback to timer-only mode |

## Open questions

1. **Microphone respiratory detection**: No published validation exists for sleep-onset specificity vs. actigraphy. Can we validate in the bench study (item 3 above) or is a separate study needed?
2. **PPG duty cycling**: What is the minimum on-time for reliable HR/HRV features at sleep onset? Test 10 s on / 20 s off vs. continuous.
3. **Early-fade threshold**: ≥2 consecutive sleep epochs (1 min) after 15-min hold — is this optimal? Grid-search in replay data (bench study item 3).
4. **Battery chemistry**: 300 mAh Li-polymer in 22 g enclosure — confirm vendor (e.g., VARTA CoinPower, Murata) and cycle life (>300 cycles to 80%).
5. **Regulatory**: Wellness tool (no medical claims). Confirm FCC/CE for BLE + charger; no FDA 510(k) needed if no diagnostic claims.
6. **Android audio latency**: AudioWorklet not available; use AudioRecord + Opus encode. Verify <100 ms latency for calibration tone.

## What makes it new

- **Timer-primary, detector-secondary architecture**: Fixed hold time (matching consumer timer controls) with *optional* early fade requiring *two independent signals* (wristband + microphone) and a 15-min minimum. No existing product uses this conservative gate; Kokoon and others fade *on* single-signal detection.
- **Outcome aligned to mechanism**: Primary test outcomes are *minutes of noise after sleep onset* and *WASO*, not sleep-onset latency (which cannot differ between timer and adaptive conditions because both play noise from t=0).
- **No all-night noise**: Hard 60-min maximum prevents the fragmentation risk of continuous white noise.
- **Calibrated room-level SPL**: 46 ± 2 dB at pillow (+6 dB above quiet baseline), not arbitrary volume steps.

## Viability

**Who it helps**: Adults who use white-noise machines or phone apps to fall asleep but wake unrefreshed or dislike all-night noise. Not for clinical insomnia (no diagnostic claims).

**What it takes to build**:
- **Hardware**: 300 mAh Li-polymer, nRF52840, BMI270, MAX30102, magnetic pogo charger, TPU/PC enclosure (~$18 BOM at 1k units).
- **Firmware**: FreeRTOS + TFLite Micro classifier (int8, ~50 KB), BLE 5.0, PPG duty-cycling logic.
- **App**: iOS (Swift, AudioWorklet) + Android (Kotlin, AudioRecord), on-device respiratory analysis, calibration flow, RCT mode for study.
- **Validation**: 3-night PSG study (n=15) for actigraphy; 7-night battery test (n=5); 30-person RCT (within-subject, 3 conditions).

**Rough cost** (1k units):
- BOM: ~$18/unit
- PCBA + assembly: ~$7/unit
- Enclosure + strap: ~$5/unit
- Firmware + app dev: ~$40k (contractor, 3 months)
- Validation studies: ~$25k (PSG nights, participant pay, analysis)
- **Total**: ~$95k for first 1k units + validation.

**Easiest first test**:
1. Build 5 prototype wristbands (nRF52840 dev kit + BMI270 + MAX30102 on perfboard, 300 mAh cell).
2. Run 3-night PSG validation (n=5) for actigraphy sensitivity/specificity.
3. Run 7-night battery log (n=5) with wind-down script nightly.
4. If sensitivity ≥0.90 and battery ≤40 mAh/night, proceed to app + RCT.

**Wellness disclaimer**: This is a wellness tool, not a medical device. It does not diagnose, treat, or cure any sleep disorder. Benefits described are based on Messineo 2017 (n=18, stage-2 latency) and Chinoy 2021 (wristband performance); individual results vary.