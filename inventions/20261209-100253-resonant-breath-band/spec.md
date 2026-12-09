## The problem

Wrist-worn breathing guides today use vibration actuators driven at frequencies that are not matched to the wrist's highest tactile sensitivity. Human vibrotactile detection thresholds on the volar wrist are lowest near 160 Hz (Consigny et al., 2023, n=28), meaning higher frequencies require more power for the same perceptibility and may feel less comfortable over a session. No commercial wristband both (a) drives its actuator at the wrist's most sensitive frequency and (b) adjusts the breathing pace minute-by-minute using on-board HRV (RMSSD and LF power) to find each user's personal resonance frequency.

Vayu (medRxiv 2026, n=199 pilot) demonstrates HRV-adaptive 0.1 Hz pacing on Apple Watch, but uses the Watch's built-in haptics and a cloud-based algorithm; the actuator frequency is not disclosed in the preprint. The Doppel RCT (Bartlett et al., 2024, PLOS Digital Health, doi:10.1371/journal.pdig.0000555) randomized 110 young adults (18–25) with ADHD to active Doppel (vibration linked to the wearer's heart rate) versus a comparator device (fixed-rate vibration) over 8 weeks. At baseline n=49 per arm; at 8 weeks n=32 per arm remained. The study found no statistically significant advantage of heart-rate-linked vibration over fixed-rate vibration on anxiety or focus outcomes. The actuator frequency was not disclosed, and the vibration rate followed heart rate, not a 0.1 Hz respiration target.

Bouny et al. (2023, Sensors 23:4494) tested visual, haptic, and visuo-haptic breathing cues at 0.1 Hz (n=8 per arm). The haptic-only arm (P0.1 = 0.34 ± 0.31) was not clearly better than visual-only (0.28 ± 0.14); only the visuo-haptic combination reached 0.55. This suggests a haptic-only breathing cue at 0.1 Hz is not yet shown to reliably entrain respiration on its own.

## How it works

**Actuator drive**: A single linear resonant actuator (LRA) driven at 160 Hz (the wrist's minimum detection threshold; Consigny 2023, n=28), amplitude-modulated at a breathing guidance frequency that starts at 0.1 Hz (6 breaths/min, 5 s in / 5 s out). The modulation is a raised-cosine envelope so the vibration fades in/out smoothly, avoiding sharp onsets.

**Multimodal cue (pilot Arm A)**: Because haptic-only 0.1 Hz cueing has not been shown to reliably entrain respiration (Bouny 2023, n=8, haptic-only 0.34 ± 0.31 vs. visual-only 0.28 ± 0.14), the pilot's active arm pairs the 160 Hz haptic cue with a synchronized visual cue (LED brightening/dimming at the same 0.1 Hz envelope) and optional audio tone via the companion app. The sham arm receives neither haptic nor visual/audio pacing.

**Sensing**: On-board PPG (red + IR LEDs, 50 Hz sampling, MAX30102) captures pulse waveforms. A 3-axis accelerometer (25 Hz) tags motion artifacts. Each minute, the firmware computes:
- RMSSD (root mean square of successive differences) on artifact-free beats
- LF power (0.04–0.15 Hz) via Lomb–Scargle periodogram on the same beat series

**Adaptive pacing**: Every 60 s, the firmware updates a 2-minute trailing average of RMSSD and LF power. If both the current minute's RMSSD > previous 2-min average RMSSD *and* LF power > previous 2-min average LF power, keep the current modulation rate. Otherwise, step the modulation rate by ±0.5 breaths/min (±0.0083 Hz) in the direction that increased the 2-minute trailing average of RMSSD. Search bounds: 4.5–7.5 breaths/min (0.075–0.125 Hz). Rate changes only at minute boundaries. Minimum 3-minute dwell before another step.

**Session flow**: User presses the single button to start a 10–30 min session. The band vibrates at the current modulation rate; LED shows breath phase (brightening = in, dimming = out), adapting, done. Data stored locally (30 sessions) and synced via BLE to the companion app for review.

## Parts

| Component | Part / Spec | Qty | Notes |
|---|---|---|---|
| MCU | nRF52840 (Cortex-M4, BLE 5, 1 MB flash, 256 kB RAM) | 1 | Runs firmware, BLE, DSP |
| PPG AFE | MAX30102 (red + IR, 50 Hz, 18-bit) | 1 | On flex PCB under case |
| Accelerometer | LIS2DW12 (3-axis, 25 Hz, 2 mg/LSB) | 1 | Motion artifact tagging |
| Actuator | LRA 10×3.4 mm, 160 Hz resonant (e.g., Jinlong JL1034L160) | 1 | Driven by H-bridge DRV2605L |
| Haptic driver | DRV2605L (I2C, closed-loop resonance tracking) | 1 | Keeps LRA at 160 Hz |
| Battery | 120 mAh LiPo (3.7 V, 6×20×30 mm) | 1 | ~14 h continuous vibration at 50% duty |
| Charging | BQ24075 (USB-C, 100 mA CC/CV) | 1 | Magnetic pogo-pin dock |
| LED | 0603 RGB (common anode) | 1 | Status + breath phase (visual cue) |
| Button | Tactile, IP68, 2 mm travel | 1 | Start/stop, long-press for pairing |
| Case | PA12 (nylon) SLS-printed, 42×30×11 mm | 1 | Skin-contact surface radius ≥8 mm |
| Strap | Silicone, 22 mm quick-release, hypoallergenic | 1 | Standard watch lugs |
| PCB | 4-layer flex-rigid, 0.8 mm total | 1 | Rigid section for MCU/BLE, flex under sensor |

## How to test it

1. **Threshold verification**: Recruit 20 adults. Measure vibrotactile detection threshold (method of limits) on the volar wrist for 160 Hz vs. 300 Hz sinusoidal bursts (200 ms). Confirm 160 Hz threshold ≤ 300 Hz threshold (Consigny replication).

2. **Comfort over session**: Same 20 participants wear the band for 20 min at 0.1 Hz modulation, 50% duty. Rate comfort every 5 min on 0–10 VAS. Target: median VAS ≤2 at 20 min.

3. **HRV adaptive algorithm (bench)**: Replay 30 pre-recorded PPG+accel datasets (10 clean, 10 motion, 10 arrhythmic) through firmware-in-the-loop. Verify:
   - RMSSD error <5 ms vs. offline Kubios on clean data
   - Motion minutes flagged >90% (accel RMS >0.15 g)
   - Rate steps only at minute boundaries, never >±0.5 breaths/min
   - Minimum 3-min dwell enforced

4. **Pilot RCT (n=60, 3 arms × 20)**:
   - Arm A: Resonant Breath Band (adaptive 160 Hz haptic + synchronized visual LED cue)
   - Arm B: Same hardware, fixed 0.1 Hz, 160 Hz actuator, visual cue only (active control for multimodal cue)
   - Arm C: Identical band, actuator off, LED off (sham)
   - 10 min daily × 14 days. Primary: change in morning RMSSD (supine, 5 min). Secondary: PSQI sleep quality, MAAS attention, self-rated calm (0–100 VAS).
   - Analysis: ANCOVA with baseline covariate; effect sizes with 95% CI.

5. **Regulatory**: IEC 60601-1-11 (home healthcare), FCC Part 15 BLE, RoHS. No medical claims; label as "wellness device for guided breathing".

## Risks and limits

- **Per-minute RMSSD noise**: Wrist PPG RMSSD at 1-minute windows has CV ≈25% even at rest (Schafer & Vagedes, 2013). A ±0.5 breaths/min step each minute will chase noise. Mitigation: use a 2-minute trailing average for the adaptation decision; require concordance of RMSSD *and* LF power; add a minimum 3-minute dwell before another step.
- **Motion artifact**: Walking, typing, wrist flexion corrupt PPG. Accelerometer gating discards ~30% of minutes in daily life. Algorithm must hold the last valid rate during artifact gaps.
- **Actuator frequency drift**: LRA resonance shifts ±3 Hz with temperature and case pressure. DRV2605L closed-loop tracking corrects this, but must be validated across 15–35 °C skin temperature.
- **Battery life**: 120 mAh gives ~14 h at 50% duty. A 30-min daily session = 28 days. Charging dock adds friction.
- **Haptic-only entrainment unproven**: Bouny 2023 (n=8) found haptic-only 0.1 Hz cue (0.34 ± 0.31) not clearly better than visual-only (0.28 ± 0.14); only visuo-haptic reached 0.55. Pilot Arm A therefore pairs haptic with visual cue. If Arm A outperforms Arm B (visual-only), the multimodal combination is supported; if not, the haptic component's contribution remains uncertain.
- **Vayu prior art**: Vayu (2026) demonstrates HRV-adaptive 0.1 Hz pacing on Apple Watch. Novelty here is the 160 Hz actuator + on-device closed-loop without cloud + multimodal cue. Patent landscape review needed.

## Open questions

1. Does the 160 Hz actuator + visual cue combination produce stronger respiratory entrainment than visual cue alone? (Pilot RCT Arm A vs. Arm B)
2. What is the minimum session length for reliable resonance-frequency identification? Current 10 min/day × 14 days is a guess.
3. Can the Lomb–Scargle LF power estimate run on nRF52840 within the 1-minute budget? Benchmark needed.
4. Does the DRV2605L's closed-loop tracking maintain 160 Hz ±2 Hz across the full 15–35 °C skin temperature range with the PA12 case?
5. What is the test-retest reliability of the personal resonance frequency found by this algorithm? (Within-subject across days)

## What makes it new

- **Actuator at 160 Hz**: Driven at the wrist's measured minimum detection threshold (Consigny 2023, n=28), not at 200–300 Hz. Lower power for same perceptibility; potentially more comfortable over sessions.
- **On-device closed-loop HRV adaptation**: RMSSD + LF power computed on-board each minute; pacing rate adjusts ±0.5 breaths/min to maximize 2-min trailing HRV. No cloud, no phone required during session.
- **Multimodal cue by default**: Because haptic-only 0.1 Hz entrainment is not yet established (Bouny 2023), the design pairs 160 Hz haptic with synchronized visual (LED) and optional audio cues. The pilot tests this combination against visual-only and sham.
- **Wellness positioning, not medical**: No ADHD, anxiety, or sleep claims. Labelled as a guided-breathing wellness tool. Evidence cited where it exists (Consigny 2023 for 160 Hz threshold; Bouny 2023 for multimodal cue rationale; Bartlett 2024 for null result on heart-rate-linked vibration).

## Viability

**Who it helps**: People seeking a non-screen, non-audio breathing guide for focus, calm, meditation, or sleep onset. Includes adults with self-reported attention difficulties (wellness, not clinical ADHD).

**What it takes to build**:
- Firmware: nRF52840 SDK, Zephyr or bare-metal; PPG processing (filtering, peak detection, RMSSD, Lomb–Scargle); BLE GATT for sync; DRV2605L I2C driver with resonance tracking.
- Hardware: 4-layer flex-rigid PCB (rigid: MCU, BLE, driver, accel; flex: MAX30102, LED, button, battery connector). SLS PA12 case, silicone strap. Pogo-pin dock.
- App: iOS/Android (React Native or native) for session history, HRV trends, settings.
- Regulatory: IEC 60601-1-11 test report, FCC Part 15, RoHS declaration. No FDA 510(k).

**Rough cost (1k units)**:
- BOM: ~$18 (MCU $6, MAX30102 $3, LRA+DRV2605L $4, battery $1.50, PCB $2, case/strap $1.50)
- Assembly/test: ~$7
- Dock: ~$3
- Total COGS: ~$28
- Retail target: $99–129

**Easiest first test**: Build 5 prototype units (hand-soldered rigid PCB, 3D-printed case, off-the-shelf LRA at 160 Hz). Run Test 1 (threshold verification, n=5) and Test 3 (bench algorithm validation with 30 replay datasets). If 160 Hz threshold ≤ 300 Hz and algorithm meets bench criteria, proceed to pilot RCT hardware build.