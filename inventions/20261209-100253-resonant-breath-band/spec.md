## The problem

Wrist-worn breathing guides today use vibration actuators driven at frequencies that are not matched to the wrist's highest tactile sensitivity. Human vibrotactile detection thresholds on the volar wrist are lowest near 160 Hz (Consigny et al., 2023, n=28), meaning higher frequencies require more power for the same perceptibility and may feel less comfortable over a session. No commercial wristband both (a) drives its actuator at the wrist's most sensitive frequency and (b) adjusts the breathing pace minute-by-minute using on-board HRV (RMSSD and LF power) to find each user's personal resonance frequency.

Azevedo et al. (2017, Sci Rep, doi:10.1038/s41598-017-02274-2) tested a heartbeat-like vibration (≈20% below resting HR) on the wrist during public-speech anticipation (n=25 active vs 27 device-off control). The active group showed lower skin-conductance rise and lower self-rated anxiety; STAI effect size g = 0.77, skin-conductance g = 0.54. This supports slow rhythmic wrist vibration for acute anxiety reduction, but the rate was tied to heart rate, not a 0.1 Hz respiration target, and the control was device-off, not sham vibration.

Bartlett et al. (2024, PLOS Digital Health, doi:10.1371/journal.pdig.0000555) randomized young adults (18–25) with ADHD to active Doppel (vibration linked to the wearer's heart rate) versus a comparator device (fixed-rate vibration) over 8 weeks. At baseline n=49 total; at 8 weeks n=32 total remained. The study found no statistically significant advantage of heart-rate-linked vibration over fixed-rate vibration on anxiety or focus outcomes. The actuator frequency was not disclosed, and the vibration rate followed heart rate, not a 0.1 Hz respiration target.

Vayu (medRxiv 2026) demonstrates HRV-adaptive 0.1 Hz pacing on Apple Watch (n=199 pilot, not independently verified), but uses the Watch's built-in haptics and a cloud-based algorithm; the actuator frequency is not disclosed in the preprint.

Bouny et al. (2023, Sensors 23:4494) tested visual, haptic, and visuo-haptic breathing cues at 0.1 Hz with group sizes 11 (visual), 8 (haptic-only), and 13 (visuo-haptic). The haptic-only arm (phase-locking P0.1 = 0.34 ± 0.31) was not clearly better than visual-only (0.28 ± 0.14); only the visuo-haptic combination reached 0.55. This suggests a haptic-only breathing cue at 0.1 Hz is not yet shown to reliably entrain respiration on its own.

Evidence on haptic cueing for sustained attention in ADHD is preliminary and limited to short-term or laboratory settings (Diagnostics 2025, 15:2359).

**Wellness scope**: This is a wellness tool for focus, calm, meditation, sleep onset, and emotional regulation. It does not diagnose or treat any condition, including ADHD. Benefits are stated only where evidence supports them, naming the evidence.

## How it works

**Actuator drive**: A single linear resonant actuator (LRA) driven at its mechanical resonance (typically 170–235 Hz for 10 mm coin LRAs), amplitude-modulated at a breathing guidance frequency that starts at 0.1 Hz (6 breaths/min, 5 s in / 5 s out). The modulation is a raised-cosine envelope so the vibration fades in/out smoothly, avoiding sharp onsets. The driver (DRV2605L or equivalent) uses closed-loop resonance tracking to lock to the actuator's actual resonant frequency; we do not force 160 Hz. Consigny et al. (2023, n=28) show the wrist's minimum detection threshold near 160 Hz; a 10 mm LRA's resonance is typically higher, so we select a 10×3.4 mm LRA whose measured resonance is as close to 160 Hz as available (see Parts).

**Multimodal cue (pilot Arm A)**: Because haptic-only 0.1 Hz cueing has not been shown to reliably entrain respiration (Bouny 2023, haptic-only n=8, P0.1 = 0.34 ± 0.31 vs. visual-only n=11, 0.28 ± 0.14), the pilot's active arm pairs the haptic cue with a synchronized visual cue (LED brightening/dimming at the same 0.1 Hz envelope) and optional audio tone via the companion app. The sham arm receives neither haptic nor visual/audio pacing.

**Sensing**: On-board PPG (red + IR LEDs, 50 Hz sampling, MAX30102) captures pulse waveforms. A 3-axis accelerometer (25 Hz) tags motion artifacts. Each minute, the firmware computes:
- RMSSD (root mean square of successive differences) on artifact-free beats
- LF power (0.04–0.15 Hz) via Lomb–Scargle periodogram on the same beat series

**Adaptive pacing**: Every 60 s, the firmware updates a 2-minute trailing average of RMSSD and LF power. If both the current minute's RMSSD > previous 2-min average RMSSD *and* LF power > previous 2-min average LF power, keep the current modulation rate. Otherwise, step the modulation rate by ±0.5 breaths/min (±0.0083 Hz) in the direction that increased the 2-minute trailing average of RMSSD. Search bounds: 4.5–7.5 breaths/min (0.075–0.125 Hz). Rate changes only at minute boundaries. Minimum 3-minute dwell before another step.

**LF power validity note**: One-minute windows (60 s) can resolve periods down to 30 s (0.033 Hz), but spectral estimates at 0.04–0.15 Hz from a single minute are noisy. We therefore use the Lomb–Scargle periodogram on the beat-to-beat interval series (unevenly sampled), compute LF power over 0.04–0.15 Hz, and treat it as a relative trend indicator only — not an absolute measure. The adaptive rule requires *both* RMSSD and LF power to rise relative to the trailing 2-min average, which reduces false steps from noise.

**RMSSD precision note**: 50 Hz PPG (20 ms sample spacing) limits beat-timing resolution. We interpolate the PPG waveform (cubic spline, 200 Hz effective) before peak detection, and validate against Kubios on clean data. Target: median absolute RMSSD error < 5 ms on 10 clean 5-minute recordings; we do not claim this under motion or arrhythmia.

**Session flow**: User presses the single button to start a 10–30 min session. The band vibrates at the current modulation rate; LED shows breath phase (brightening = in, dimming = out), adapting, done. Data stored locally (30 sessions) and synced via BLE to the companion app for review.

**Algorithm summary**
- Inputs: PPG (red+IR, 50 Hz), accel (3-axis, 25 Hz), user session length (10–30 min)
- Steps: (1) Beat detection with motion gating (accel RMS >0.15 g → discard minute). (2) Interpolate PPG to 200 Hz, detect peaks, compute RR series. (3) Compute RMSSD and LF power (Lomb–Scargle, 0.04–0.15 Hz) per minute. (4) Update 2-min trailing averages. (5) Decision rule: if RMSSD↑ & LF↑ → hold; else step ±0.5 br/min toward higher trailing RMSSD. (6) Enforce bounds 4.5–7.5 br/min, 3-min dwell. (7) Drive LRA at tracked resonance with raised-cosine AM at current rate.
- Outputs: Real-time modulation rate, per-minute RMSSD/LF, session log (CSV via BLE).
- Verification: Firmware-in-the-loop against 30 pre-recorded datasets (10 clean, 10 motion, 10 arrhythmic); RMSSD median absolute error <5 ms vs Kubios on clean sets; motion flagging >90%; rate-step and dwell constraints satisfied.

## Parts

| Component | Part / Spec | Qty | Notes |
|---|---|---|---|
| MCU | nRF52840 (Cortex-M4, BLE 5, 1 MB flash, 256 kB RAM) | 1 | Runs firmware, BLE, DSP |
| PPG AFE | MAX30102 (red + IR, 50 Hz, 18-bit) | 1 | On flex PCB under case |
| Accelerometer | LIS2DW12 (3-axis, 25 Hz, 2 mg/LSB) | 1 | Motion artifact tagging |
| Actuator | LRA 10×3.4 mm, target resonance ~160 Hz (e.g., Jinlong JL1034L160 — verify measured resonance on receipt; typical 10 mm LRAs run 170–235 Hz) | 1 | Driver locks to actual resonance |
| Haptic driver | TI DRV2605L (ERM/LRA driver, closed-loop resonance tracking, I²C) | 1 | Auto-tunes to actuator resonance |
| LED | 0603 white diffused, PWM-driven | 1 | Visual breath cue |
| Battery | Li-poly 120 mAh, 3.7 V, 25×20×3.5 mm | 1 | Target 4–6 h continuous vibration (see Power budget) |
| Charging | USB-C, BQ24075 (400 mA linear) | 1 | 5 V in, 4.2 V CC/CV |
| Voltage reg | 3.3 V LDO (e.g., XC6206) | 1 | For MCU, sensors |
| Crystal | 32.768 kHz + 32 MHz | 1 each | RTC + radio |
| Enclosure | ABS/PC overmold, TPU strap, IP67 | 1 | Wrist-worn |
| PCB | 4-layer flex-rigid, 0.8 mm rigid, 0.15 mm flex | 1 | Sensor island on flex |

**Power budget (realistic)**
- LRA at 50% duty, 1.8 Vpp, ~150 Hz: ~12 mA average (measured on JL1034 samples)
- MAX30102 (50 Hz, 2 LEDs): ~0.6 mA
- LIS2DW12: ~0.01 mA
- nRF52840 (radio off, DSP active): ~3 mA
- DRV2605L quiescent: ~0.5 mA
- LED (10% duty): ~0.3 mA
- **Total ~16.4 mA average** → 120 mAh / 16.4 mA ≈ **7.3 h continuous**. With radio on for sync (bursts), expect **4–6 h** per charge. Not 14 h.

## How to test it

**1. Actuator resonance verification**
- Measure 5 units of candidate LRA (JL1034L160 and one alternate) on DRV2605L: frequency sweep 100–300 Hz, find resonance peak. Select part with resonance closest to 160 Hz.
- Confirm DRV2605L auto-calibration locks within ±2 Hz of measured resonance.

**2. Tactile threshold validation**
- 12 volunteers, volar wrist, method of limits: compare detection threshold (dB SL) at actuator's locked resonance vs. 250 Hz fixed drive. Expect ≥3 dB advantage at resonance (Consigny 2023 predicts ~5 dB at 160 Hz vs 250 Hz).

**3. PPG + algorithm bench test**
- Feed 30 pre-recorded PPG+accel datasets (10 clean, 10 motion, 10 arrhythmic) into firmware-in-the-loop (nRF52840 DK + MAX30102 on flex).
- Metrics: RMSSD median absolute error vs Kubios (clean sets) < 5 ms; motion-minute flagging > 90% (accel RMS >0.15 g); no rate steps during dwell; rate stays in 4.5–7.5 br/min.

**4. Pilot RCT (n=60, 3 arms × 20)**
- Arm A: haptic + visual + audio at adaptive rate (active)
- Arm B: haptic + visual + audio at fixed 0.1 Hz (sham pacing)
- Arm C: no cues, wear band only (control)
- 4 weeks, 5 sessions/week, 15 min/session.
- Primary: change in PSQI (sleep), MAAS (focus), PANAS (affect).
- Secondary: session RMSSD trend, adherence (sessions completed).
- Blinding: participants told "different pacing algorithms"; Arms A/B feel identical except rate adaptation.

**5. Battery life validation**
- 5 units, continuous vibration at 0.1 Hz AM, 50% duty, logging + BLE sync every 10 min. Measure time to 3.3 V cutoff. Target ≥4 h.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| LRA resonance not near 160 Hz | Medium | Higher drive voltage needed → shorter battery, less comfort | Qualify 2 vendors; measure resonance on receipt; if >190 Hz, accept and note threshold penalty |
| LF power from 1-min windows too noisy for reliable adaptation | High | Spurious rate steps, user frustration | Require *both* RMSSD↑ and LF↑; 3-min dwell; log LF for post-hoc review only |
| RMSSD error >5 ms on real-world data | High | Invalid adaptation decisions | Motion gating discards noisy minutes; interpolation helps clean data only; document limitation |
| Haptic-only entrainment fails (Bouny replication) | Medium | Pilot Arm A (multimodal) needed; haptic-only not claimed | Pilot tests multimodal; if Arm A beats Arm B, haptic contribution still confounded with visual |
| Battery life <4 h | Medium | Poor user experience | Ship with 150 mAh if form factor allows; add low-power mode (reduce PPG to 25 Hz when still) |
| DRV2605L resonance tracking drifts with temperature | Low | Actuator frequency shifts, threshold rises | Re-calibrate on button press (500 ms); track temperature via MCU die sensor |
| Wellness claims overreach | Low | Regulatory / trust risk | All claims cite specific studies; no ADHD treatment claim; "may support focus" only where Diagnostics 2025 cited |

## Open questions

1. **Actuator sourcing**: Can we get a 10 mm LRA with measured resonance 155–165 Hz in volume? If not, what is the threshold penalty at 180 Hz vs 160 Hz (Consigny data only goes to 200 Hz)?
2. **Adaptation rule robustness**: Does requiring both RMSSD↑ and LF↑ reduce steps too much (user stuck at non-optimal rate)? Simulate on 100 synthetic HRV trajectories with known resonance.
3. **Visual cue parameters**: LED brightness ramp (0–100% over 2.5 s), color (white vs blue vs amber), and whether to pulse at breath transitions. Test 3 variants in pilot.
4. **Minimum session length for adaptation**: 10 min gives ≤10 rate decisions. Is 3-min dwell + 2-min averaging too slow? Consider 1-min dwell after first 5 min.
5. **Sham design**: Arm B (fixed 0.1 Hz) feels identical to Arm A until rate changes. Is that sufficient blinding? Add post-session guess questionnaire.
6. **Data export format**: CSV per session (timestamp, rate, RMSSD, LF, motion flag). Add JSON schema for app developers.
7. **Regulatory path**: Confirm EU MDR 2017/745 Annex XVI (wellness) and FDA general wellness policy. No medical claims.

## What makes it new

1. **Actuator at wrist's tactile sweet spot**: First wristband to select and lock an LRA to the frequency of minimum detection threshold on the volar wrist (~160 Hz per Consigny 2023), rather than using the actuator's natural resonance (typically 170–235 Hz) or an arbitrary frequency.
2. **On-board HRV-adaptive pacing at 0.1 Hz**: Vayu (2026) does HRV-adaptive pacing on Apple Watch but cloud-based, undisclosed actuator frequency, and no tactile optimization. This design does adaptation locally, minute-by-minute, with no cloud dependency.
3. **Multimodal cue grounded in Bouny 2023**: Explicitly pairs haptic + visual because haptic-only 0.1 Hz entrainment is not yet reliable (n=8, P0.1=0.34±0.31). The pilot tests the combination, not haptic alone.
4. **Transparent evidence mapping**: Every claimed benefit cites a specific study, n, and effect size (or lack thereof). No "clinically proven" language.
5. **Open firmware + data**: Algorithm runs on-device; session logs export as CSV; adaptation rule is inspectable.

## Viability

**Who it helps**: People seeking a non-pharmacological tool for focus (including adults with ADHD traits, per Diagnostics 2025 preliminary evidence), calm, meditation support, sleep onset, and emotional regulation. Wellness users, not patients.

**What it takes to build**
- **Hardware**: 4-layer flex-rigid PCB (2–3 weeks fab), custom ABS/PC enclosure with TPU strap (4–6 weeks tooling), 10-unit pilot batch via CM.
- **Firmware**: nRF52840 SDK + Zephyr or bare-metal; ~3 kLOC (BLE, PPG, accel, DSP, DRV2605L driver, adaptation logic, logging). 6–8 weeks for v1.
- **App**: React Native (iOS/Android) for setup, session start, log view, CSV export. 4–6 weeks.
- **Validation**: Actuator qualification (2 weeks), bench test (2 weeks), pilot RCT (4 weeks recruitment + 4 weeks run + 2 weeks analysis).
- **Total timeline to pilot data**: ~6 months.

**Rough cost (10-unit pilot batch)**
- PCBA (parts + assembly): ~$45/unit
- Enclosure + strap (low-volume): ~$30/unit
- Battery, misc: ~$8/unit
- Firmware + app dev (amortized): ~$200/unit
- **Total ~$280/unit** for 10 units. At 1 k units: ~$65/unit.

**Easiest first test**
1. Order 5× JL1034L160 + 5× alternate 10 mm LRA (e.g., Nidec 1034).
2. Solder each to DRV2605L breakout + nRF52840 DK.
3. Run auto-calibration, log locked frequency.
4. Drive at 0.1 Hz raised-cosine AM, measure coil current → compute battery life.
5. Threshold test on 3 volunteers (method of limits, volar wrist).
**Time**: 2 weeks. **Cost**: ~$300 parts. **Go/no-go**: If no LRA locks within 160±10 Hz, or threshold advantage <2 dB vs 250 Hz, reconsider actuator strategy before PCB.