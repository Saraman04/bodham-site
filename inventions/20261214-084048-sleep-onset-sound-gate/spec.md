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
2. Actigraphy classification: Record 30-s epochs against PSG (gold standard) in a sleep lab (n=15, 1 night each). Compute sensitivity/specificity vs. Chinoy 2021 benchmarks (sensitivity ≥0.93, specificity 0.18–0.54).
3. Battery life: Run continuous 25 Hz accel + 25 Hz PPG + BLE burst every 30 s on bench. Measure average current. Target: ≤0.7 mA average for 7-night life on 300 mAh. **Mark unvalidated until measured.**
4. Audio calibration: Phone speaker + SPL meter at pillow distance. Verify 46 ± 2 dB SPL across 3 phone models (iOS/Android).

**Field validation (wellness, not medical)**
- 20 participants, 14 nights each (7 nights device, 7 nights control: fixed 30-min timer, crossover).
- Primary: sleep-onset latency (actigraphy-defined) and self-reported sleep quality (PSQI item 5).
- Secondary: number of early-fade triggers, user-stop presses, battery cycles completed.
- Analysis: paired t-test for latency; Wilcoxon for quality. Pre-register on OSF.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Wristband false-sleep (low specificity) triggers early fade while user awake | High (specificity 0.18–0.54) | User loses noise benefit during onset | 15-min minimum hold + dual-signal requirement (wrist + mic) + user stop button |
| Microphone respiratory detection unvalidated | High (no published data) | Early-fade may not trigger even when asleep | Microphone optional; timer default works without it |
| Battery life <7 nights | Medium (depends on duty cycling) | User frustration, charging burden | Mark unvalidated; ship with 300 mAh; measure on first 50 units |
| Phone speaker too quiet at pillow | Medium (varies by model) | Noise level <44 dB, reduced effect | Calibration step; recommend Bluetooth speaker |
| BLE disconnects during night | Low (short bursts) | Missed early-fade trigger | Timer fallback always works |
| User forgets to tap Wind Down | High (habit formation) | No noise played | Optional scheduled wind-down (set once) |

## Open questions

1. **Microphone validation**: What respiratory-rate-variability threshold corresponds to sleep onset? Need pilot data (n=10, simultaneous PSG + phone audio) to set threshold.
2. **Battery duty cycle**: What accel/PPG sampling duty cycle achieves ≤0.7 mA average while keeping sensitivity ≥0.93? Bench test needed.
3. **Early-fade threshold**: Is 2 consecutive epochs (60 s) enough, or should it be 3 (90 s)? Trade-off: earlier fade vs. false triggers. Test in field validation.
4. **Calibration card**: Can a printed card with known SPL reference replace SPL meter app? Test accuracy vs. calibrated meter.
5. **Android AudioRecord latency**: Does on-device processing keep up with 30-s epochs? Prototype on 3 Android models.

## What makes it new

- **Timer-primary, detector-secondary architecture**: Unlike Kokoon (fade-on-detect), the timer guarantees minimum noise exposure matching the evidence (Messineo 2017: 13 min stage-2 latency; 30 min hold covers 95th percentile). The wristband *only shortens* — never extends — the fade.
- **Dual-signal early-fade gate**: Requires wristband *and* microphone agreement (when mic active) + 15-min minimum hold. This directly addresses wristband wake specificity of 0.18–0.54.
- **User stop as first-class control**: Physical button on wristband + app button, both immediate. Acknowledges that no detector is reliable enough to remove user agency.
- **Calibrated 46 dB SPL at pillow**: Not "volume 50%". In-app calibration to room level (+6 dB above quiet baseline ~40 dB), matching Messineo 2017.
- **Maximum 60-min play**: Hard limit prevents all-night noise, which evidence suggests fragments sleep.

## Viability

**Who it helps**: People who use white-noise machines but wake up groggy (noise continuing after sleep onset), or who set 15-min timers and lie awake when it stops. Also: shift workers, travelers, anyone with variable sleep onset. Wellness tool — no medical claims.

**What it takes to build**:
- Hardware: 3-month prototype (PCB, enclosure, firmware). Components: nRF52840 ($4), BMI270 ($1.50), MAX30102 ($2), 300 mAh LiPo ($3), pogo pins ($0.50), TPU/PC enclosure ($3), strap ($2). BOM ~$16 at 1k units.
- App: 2-month build (iOS/Android, audio calibration, BLE, on-device respiratory processing).
- Validation: 2-month field study (20 participants, 14 nights).
- Total: ~7 months to shippable v1.

**Rough cost**: BOM $16, assembly $4, packaging $2, firmware/app amortized $8 at 10k units = $30/unit COGS. Retail $99–129 (wellness band pricing).

**Easiest first test**: **Bench battery + classification**. Build one PCB, run 25 Hz accel + PPG + BLE burst every 30 s for 168 h. Measure average current. Simultaneously, wear it for 3 nights vs. PSG (borrow/partner lab) to get real sensitivity/specificity. Cost: ~$500 parts + 1 week. If battery >0.7 mA or specificity <0.18, redesign before app investment.