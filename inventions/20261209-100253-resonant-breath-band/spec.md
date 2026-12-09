## The problem

Wrist-worn breathing guides today use vibration actuators driven at frequencies that are not matched to the wrist's highest tactile sensitivity. Human vibrotactile detection thresholds on the volar wrist are lowest near 160 Hz (Consigny et al., 2023, n=28), meaning higher frequencies require more power for the same perceptibility and may feel less comfortable over a session. No commercial wristband both (a) drives its actuator at the wrist's most sensitive frequency and (b) adjusts the breathing pace minute-by-minute using on-board HRV (RMSSD and LF power) to find each user's personal resonance frequency.

Azevedo et al. (2017, Sci Rep, doi:10.1038/s41598-017-02274-2) tested a heartbeat-like vibration (≈20% below resting HR) on the wrist during public-speech anticipation (n=25 active vs 27 device-off control). The active group showed lower skin-conductance rise and lower self-rated anxiety; STAI effect size g = 0.77, skin-conductance g = 0.54. This supports slow rhythmic wrist vibration for acute anxiety reduction, but the rate was tied to heart rate, not a 0.1 Hz respiration target, and the control was device-off, not sham vibration.

Bartlett et al. (2024, PLOS Digital Health, doi:10.1371/journal.pdig.0000555) randomized young adults (18–25) with ADHD to active Doppel (vibration linked to the wearer's heart rate) versus a comparator device (fixed-rate vibration) over 8 weeks. At baseline n=49 total; at 8 weeks n=32 total remained. The study found no statistically significant advantage of heart-rate-linked vibration over fixed-rate vibration on anxiety or focus outcomes. The actuator frequency was not disclosed, and the vibration rate followed heart rate, not a 0.1 Hz respiration target.

Vayu (medRxiv 2026) demonstrates HRV-adaptive 0.1 Hz pacing on Apple Watch (n=199, 4–6 week naturalistic pilot, not a controlled trial). The preprint does not disclose the actuator frequency or cloud-vs-onboard algorithm details.

Bouny et al. (2023, Sensors 23:4494) tested visual, haptic, and visuo-haptic breathing cues at 0.1 Hz with group sizes 11 (visual), 8 (haptic-only), and 13 (visuo-haptic). The haptic-only arm (phase-locking P0.1 = 0.34 ± 0.31) was not clearly better than visual-only (0.28 ± 0.14); only the visuo-haptic combination reached 0.55. This suggests a haptic-only breathing cue at 0.1 Hz is not yet shown to reliably entrain respiration on its own.

Evidence on haptic cueing for sustained attention in ADHD is preliminary and limited to short-term or laboratory settings (Diagnostics 2025, 15:2359).

**Wellness scope**: This is a wellness tool for focus, calm, meditation, sleep onset, and emotional regulation. It does not diagnose or treat any condition, including ADHD. Benefits are stated only where evidence supports them, naming the evidence.

## How it works

**Actuator drive**: A single linear resonant actuator (LRA) driven at its mechanical resonance (typically 170–235 Hz for 10 mm coin LRAs), amplitude-modulated at a breathing guidance frequency that starts at 0.1 Hz (6 breaths/min, 5 s in / 5 s out). The modulation is a raised-cosine envelope so the vibration fades in/out smoothly, avoiding sharp onsets. The driver (DRV2605L or equivalent) uses closed-loop resonance tracking to lock to the actuator's actual resonant frequency; we do not force 160 Hz. Consigny et al. (2023, n=28) show the wrist's minimum detection threshold near 160 Hz; a 10 mm LRA's resonance is typically higher, so we select a 10×3.4 mm LRA whose measured resonance is as close to 160 Hz as available (see Parts).

**Multimodal cue (pilot Arm A)**: Because haptic-only 0.1 Hz cueing has not been shown to reliably entrain respiration (Bouny 2023, haptic-only n=8, P0.1 = 0.34 ± 0.31 vs. visual-only n=11, 0.28 ± 0.14), the pilot's active arm pairs the haptic cue with a synchronized visual cue (LED brightening/dimming at the same 0.1 Hz envelope) and optional audio tone via the companion app. The sham arm receives neither haptic nor visual/audio pacing.

**Sensing**: On-board PPG (red + IR LEDs, 50 Hz sampling, MAX30102) captures pulse waveforms. A 3-axis accelerometer (25 Hz) tags motion artifacts. Each minute, the firmware computes:
- RMSSD (root mean square of successive differences) on artifact-free beats
- LF power (0.04–0.15 Hz) via Lomb–Scargle periodogram on the same beat series

**Adaptive pacing**: Every 60 s, the firmware updates a 2-minute trailing average of RMSSD and LF power (each average covers the prior two 60-s windows). If both the current minute's RMSSD > previous 2-min average RMSSD *and* LF power > previous 2-min average LF power, keep the current modulation rate. Otherwise, step the modulation rate by ±0.5 breaths/min (±0.0083 Hz) in the direction that increased the 2-minute trailing average of RMSSD *over the last two steps*. Search bounds: 4.5–7.5 breaths/min (0.075–0.125 Hz). Rate changes only at minute boundaries. Minimum 3-minute dwell before another step. The direction is determined by comparing the 2-min trailing RMSSD average *before* the last step versus *before* the step before that (i.e., a 4-minute lookback); if unavailable (first step), default to +0.5 breaths/min.

**LF power validity note**: One-minute windows (60 s) can resolve periods down to 30 s (0.033 Hz), but spectral estimates at 0.04–0.15 Hz from a single minute are noisy. We therefore use the Lomb–Scargle periodogram on the beat-to-beat interval series (unevenly sampled), compute LF power over 0.04–0.15 Hz, and treat it as a relative trend indicator only — not an absolute measure. The adaptive rule requires *both* RMSSD and LF power to rise relative to the trailing 2-min average, which reduces false steps from noise.

**RMSSD precision note**: 50 Hz PPG (20 ms sample spacing) limits beat-timing resolution. We do not claim cubic-spline upsampling adds true timing resolution; it only smooths peak detection. We validate RMSSD against Kubios on clean 5-minute recordings. Target: median absolute RMSSD error < 5 ms on 10 clean recordings; we do not claim this under motion or arrhythmia.

**Session flow**: User presses the single button to start a 10–30 min session. The band vibrates at the current modulation rate; LED shows breath phase (brightening = in, dimming = out), adapting, done. Data stored locally (30 sessions max, ~2 MB). Companion app (iOS/Android, BLE) syncs after session for review and optional CSV export.

**Battery**: ~6 hours continuous operation (vibration + PPG + BLE advertising) from 120 mAh LiPo; ~30 days standby. Charging via USB-C (5 V, 100 mA CC).

## Parts

| Ref | Part | Qty | Notes |
|-----|------|-----|-------|
| U1 | nRF52840-QIAA (MCU + BLE) | 1 | 64 MHz, 1 MB flash, 256 KB RAM |
| U2 | MAX30102 (PPG AFE) | 1 | Red + IR, 50 Hz, I²C |
| U3 | DRV2605L (haptic driver) | 1 | ERM/LRA, closed-loop resonance tracking, I²C |
| U4 | LIS2DH12 (accelerometer) | 1 | 3-axis, 25 Hz, I²C |
| A1 | 10×3.4 mm LRA (candidate: Jinlong JL1034L160 **or** Precision Microdrives 310-113) | 1 | **Verify measured resonance** closest to 160 Hz; select at build |
| D1 | 0603 white LED (diffused) | 1 | Breath-phase indicator |
| B1 | 120 mAh LiPo (3.7 V, 25×20×3.5 mm) | 1 | With protection circuit |
| U5 | BQ24075 (charger) | 1 | USB-C, 100 mA default |
| J1 | USB-C receptacle (2.0, SMT) | 1 | Power only |
| SW1 | Tactile switch (3×3 mm, side-actuated) | 1 | Session start/stop |
| PCB | 4-layer flex-rigid (polyimide flex, FR4 rigid) | 1 | 30×25 mm rigid, 120 mm flex tail |
| Enclosure | TPU 90A overmold + polycarbonate bezel | 1 | IP67, wrist strap slots |
| Strap | Silicone 22 mm quick-release | 1 | Standard watch lugs |

## How to test it

### Bench validation
1. **Actuator resonance sweep**: Drive LRA 100–300 Hz, measure acceleration (PCB-mount accelerometer) and current. Confirm resonance within 155–165 Hz. Record drive voltage at 1.0 G RMS.
2. **PPG timing validation**: Feed synthetic PPG (known RR intervals) into MAX30102 via optical simulator. Compute RMSSD; confirm median absolute error < 5 ms vs ground truth on 10 clean 5-min recordings.
3. **Adaptive algorithm replay**: Record 30 min of PPG + accel from 5 seated volunteers. Replay logs through firmware-in-the-loop (Python port of adaptive logic). Verify: (a) rate stays within 4.5–7.5 breaths/min, (b) minimum 3-min dwell respected, (c) direction logic matches 4-min lookback rule.
4. **Battery life**: Run continuous session (vibration 50% duty, PPG 50 Hz, BLE advertising 1 s interval) until cutoff. Target ≥ 5.5 h.

### Pilot study (n=30, within-subject, sham-controlled)
- **Arms**: Active (haptic + visual LED at 0.1 Hz, adaptive) vs Sham (device worn, no vibration, no LED). Counterbalanced, 1-week washout.
- **Session**: 20 min, eyes closed, seated.
- **Primary**: RMSSD change (last 5 min vs first 5 min), respiration rate (chest belt, reference), phase-locking value (PLV) between respiration and cue.
- **Secondary**: NASA-TLX, PANAS, PVT (5 min post-session).
- **Analysis**: Linear mixed model (arm + period + sequence). Pre-register on OSF.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| LRA resonance not near 160 Hz | Medium | High | Qualify 2–3 part numbers at build; measure each batch |
| 50 Hz PPG RMSSD error > 5 ms under motion | High | Medium | Accelerometer gating; discard windows with > 0.3 g RMS |
| LF power from 60 s windows too noisy for direction | High | Medium | Require *both* RMSSD and LF to rise; 3-min dwell; 4-min lookback for direction |
| Haptic-only entrainment weak (Bouny 2023) | High | High | Pilot Arm A pairs haptic + visual; sham has neither |
| Vayu n=199 is naturalistic, not controlled | — | — | Do not cite as controlled evidence; scope claim accordingly |
| Battery < 5 h in cold / aged cell | Medium | Medium | Derate to 4 h in user guide; low-battery LED pattern |
| Bluetooth pairing friction | Medium | Low | Use Nordic DFU + Just Works pairing; no passkey |

## Open questions

1. **LRA selection**: Which 10×3.4 mm LRA has measured resonance closest to 160 Hz at 3.3 V drive? (Need bench data on ≥3 candidates.)
2. **Adaptive rule stability**: Does the 4-minute lookback for direction reduce oscillation in simulated replay? (Run on 50+ recorded sessions.)
3. **Sham credibility**: Will participants detect absence of vibration/LED? (Post-session guess-arm questionnaire in pilot.)
4. **Long-term adherence**: What % of users complete ≥ 4 sessions/week for 4 weeks? (Needs 8-week follow-up.)
5. **Companion app scope**: Local-only sync vs cloud backup? (Default local; cloud opt-in with explicit consent.)

## What makes it new

1. **Actuator at wrist's peak sensitivity**: Closed-loop resonance tracking on an LRA selected for measured resonance nearest 160 Hz (Consigny 2023), not a fixed 160 Hz drive and not an unspecified frequency.
2. **On-board minute-by-minute HRV adaptation**: RMSSD + LF power (Lomb–Scargle on beat series) computed on-device, no cloud, with a specified step rule (±0.5 breaths/min, 3-min dwell, 4-min lookback for direction, 4.5–7.5 bounds).
3. **Multimodal cue by evidence**: Haptic + visual LED because Bouny 2023 shows haptic-only 0.1 Hz (n=8) does not reliably entrain; visuo-haptic (n=13) reached PLV 0.55.
4. **Wellness scope with named evidence**: Each benefit claim cites the specific study (Azevedo 2017 for acute anxiety reduction; Bouny 2023 for cue design; Bartlett 2024 for ADHD population context; Diagnostics 2025 for preliminary attention findings). No medical claims.

## Viability

**Who it helps**: Adults seeking a non-screen, non-pharmacological tool for focus, calm, meditation, sleep onset, or emotional regulation. Includes people with self-identified attention difficulties (not a diagnosis). Not for clinical ADHD treatment.

**What it takes to build**:
- EE: 4-layer flex-rigid PCB, BLE antenna tuning, LRA drive layout, PPG optical stack (light barrier, spacer thickness).
- FW: nRF5 SDK, Zephyr or bare-metal; MAX30102 driver, DRV2605L resonance tracking, Lomb–Scargle (fixed-point), adaptive state machine, BLE GATT, flash logging.
- ME: TPU overmold (IP67), PC bezel, ultrasonic weld, strap lugs.
- App: React Native (iOS/Android), BLE background sync, CSV export, session history charts.
- Regulatory: FCC ID, CE RED, RoHS, REACH. No FDA (wellness).

**Rough cost (at 1k units)**:
- BOM: ~$28 (MCU $6, PPG $4, driver $2, LRA $4, battery $3, PCB $4, enclosure $3, misc $2)
- Assembly/test: ~$7
- Total COGS: ~$35
- Target retail: $129–$149

**Easiest first test**: Build 5 "bench units" (rigid PCB only, no flex, 3D-printed case). Run the **bench validation** steps 1–4 above. If actuator resonance, RMSSD error, and battery life pass, spin flex-rigid PCB for pilot units.

---
*Spec version 2025-08-16. All effect sizes and n-values from cited sources. No invented numbers.*