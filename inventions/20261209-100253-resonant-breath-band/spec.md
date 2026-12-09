## The problem

Wrist-worn breathing guides today use vibration actuators driven at frequencies that are not matched to the wrist's highest tactile sensitivity. Human vibrotactile detection thresholds on the volar wrist are lowest near 160 Hz (Consigny et al., 2023, n=28), meaning higher frequencies require more power for the same perceptibility and may feel less comfortable over a session. No commercial wristband both (a) drives its actuator at the wrist's most sensitive frequency and (b) adjusts the breathing pace minute-by-minute using on-board HRV (RMSSD and LF power) to find each user's personal resonance frequency.

Azevedo et al. (2017, Sci Rep, doi:10.1038/s41598-017-02274-2) tested a heartbeat-like vibration (≈20% below resting HR) on the wrist during public-speech anticipation (n=25 active vs 27 device-off control). The active group showed lower skin-conductance rise and lower self-rated anxiety; effect sizes were not reported in the excerpt. This supports slow rhythmic wrist vibration for acute anxiety reduction, but the rate was tied to heart rate, not a 0.1 Hz respiration target, and the control was device-off, not sham vibration.

Bartlett et al. (2024, PLOS Digital Health, doi:10.1371/journal.pdig.0000555) randomized 110 young adults (18–25) with ADHD to active Doppel (vibration linked to the wearer's heart rate) versus a comparator device (fixed-rate vibration) over 8 weeks. At baseline n=49 total; at 8 weeks n=32 total remained. The study found no statistically significant advantage of heart-rate-linked vibration over fixed-rate vibration on anxiety or focus outcomes. The actuator frequency was not disclosed, and the vibration rate followed heart rate, not a 0.1 Hz respiration target.

Vayu (medRxiv 2026) demonstrates HRV-adaptive 0.1 Hz pacing on Apple Watch (n=199 pilot, not independently verified), but uses the Watch's built-in haptics and a cloud-based algorithm; the actuator frequency is not disclosed in the preprint.

Bouny et al. (2023, Sensors 23:4494) tested visual, haptic, and visuo-haptic breathing cues at 0.1 Hz with group sizes 11 (visual), 8 (haptic-only), and 13 (visuo-haptic). The haptic-only arm (phase-locking P0.1 = 0.34 ± 0.31) was not clearly better than visual-only (0.28 ± 0.14); only the visuo-haptic combination reached 0.55. This suggests a haptic-only breathing cue at 0.1 Hz is not yet shown to reliably entrain respiration on its own.

Evidence on haptic cueing for sustained attention in ADHD is preliminary and limited to short-term or laboratory settings (Diagnostics 2025, 15:2359).

**Wellness scope**: This is a wellness tool for focus, calm, meditation, sleep onset, and emotional regulation. It does not diagnose or treat any condition, including ADHD. Benefits are stated only where evidence supports them, naming the evidence.

## How it works

**Actuator drive**: A single linear resonant actuator (LRA) driven at 160 Hz (the wrist's minimum detection threshold; Consigny 2023, n=28), amplitude-modulated at a breathing guidance frequency that starts at 0.1 Hz (6 breaths/min, 5 s in / 5 s out). The modulation is a raised-cosine envelope so the vibration fades in/out smoothly, avoiding sharp onsets.

**Multimodal cue (pilot Arm A)**: Because haptic-only 0.1 Hz cueing has not been shown to reliably entrain respiration (Bouny 2023, haptic-only n=8, P0.1 = 0.34 ± 0.31 vs. visual-only n=11, 0.28 ± 0.14), the pilot's active arm pairs the 160 Hz haptic cue with a synchronized visual cue (LED brightening/dimming at the same 0.1 Hz envelope) and optional audio tone via the companion app. The sham arm receives neither haptic nor visual/audio pacing.

**Sensing**: On-board PPG (red + IR LEDs, 50 Hz sampling, MAX30102) captures pulse waveforms. A 3-axis accelerometer (25 Hz) tags motion artifacts. Each minute, the firmware computes:
- RMSSD (root mean square of successive differences) on artifact-free beats
- LF power (0.04–0.15 Hz) via Lomb–Scargle periodogram on the same beat series

**Adaptive pacing**: Every 60 s, the firmware updates a 2-minute trailing average of RMSSD and LF power. If both the current minute's RMSSD > previous 2-min average RMSSD *and* LF power > previous 2-min average LF power, keep the current modulation rate. Otherwise, step the modulation rate by ±0.5 breaths/min (±0.0083 Hz) in the direction that increased the 2-minute trailing average of RMSSD. Search bounds: 4.5–7.5 breaths/min (0.075–0.125 Hz). Rate changes only at minute boundaries. Minimum 3-minute dwell before another step.

**Session flow**: User presses the single button to start a 10–30 min session. The band vibrates at the current modulation rate; LED shows breath phase (brightening = in, dimming = out), adapting, done. Data stored locally (30 sessions) and synced via BLE to the companion app for review.

**Algorithm summary**
- Inputs: PPG (red+IR, 50 Hz), accel (3-axis, 25 Hz), user session length (10–30 min)
- Steps: (1) Beat detection with motion gating (accel RMS >0.15 g → discard minute). (2) Compute RMSSD and LF power (Lomb–Scargle) per minute. (3) Update 2-min trailing averages. (4) Decision rule: if RMSSD↑ & LF↑ → hold; else step ±0.5 br/min toward higher trailing RMSSD. (5) Enforce bounds 4.5–7.5 br/min, 3-min dwell. (6) Drive LRA at 160 Hz with raised-cosine AM at current rate.
- Outputs: Real-time modulation rate, per-minute RMSSD/LF, session log (CSV via BLE).
- Verification: Firmware-in-the-loop against 30 pre-recorded datasets (10 clean, 10 motion, 10 arrhythmic); RMSSD error <5 ms vs Kubios offline; motion flagging >90%; rate-step and dwell constraints satisfied.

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
   - Arm C: Identical band, actuator off, LED off (sham control)
   - Primary: Change in RMSSD from baseline to last 5 min of session.
   - Secondary: Self-rated calm (0–10 VAS), session completion rate, adverse events (skin irritation, discomfort).
   - Blinding: Participants told they are testing "different breathing guidance modes"; Arm C feels no vibration, sees no light.
   - Analysis: ANCOVA with baseline RMSSD as covariate; per-protocol and intention-to-treat.

5. **Safe-volume calculator (side thread until 11 Dec)**: Implement nightly_minutes = weekly_minutes / 7 (cap 1440). Add pytest tests for 80 dBA × 40 h and 75 dBA × 40 h weekly exposure limits.

## Risks and limits

- **Haptic-only entrainment unproven**: Bouny 2023 (n=8 haptic-only) did not show reliable respiratory entrainment vs visual-only. The multimodal cue (haptic + visual) is a design choice to mitigate this; the pilot tests it against visual-only and sham.
- **Adaptive algorithm may chase noise**: RMSSD and LF power are noisy minute-to-minute. The 2-min trailing average and 3-min dwell reduce but don't eliminate this. Bench test with motion/arrhythmic data is critical.
- **160 Hz LRA availability**: Few LRAs specify 160 Hz resonance; Jinlong JL1034L160 is one example. If unavailable, a custom LRA or off-resonance drive at 160 Hz (less efficient) may be needed.
- **PPG motion artifacts at wrist**: Even with accel gating, high motion (exercise, gesturing) may corrupt HRV. The band is designed for seated/lying use; not for active movement.
- **No sham vibration in pilot**: Arm C is device-off. A true sham (sub-threshold vibration) would be better but adds complexity; acknowledged as a limitation.
- **ADHD focus claim not supported**: Bartlett 2024 found no advantage of HR-linked vibration over fixed-rate for anxiety/focus in ADHD (n=110, 8 weeks). Haptic cueing evidence for ADHD attention is preliminary (short-term lab studies only). The spec makes no ADHD treatment claim.
- **Vayu n=199 not verified**: Cited as preprint only; not used as evidence for efficacy.
- **Regulatory**: Wellness device only. No medical claims. FDA general wellness policy applies if marketed in US.

## Open questions

1. **Optimal AM envelope**: Raised-cosine vs. square vs. sine — which feels most natural and drives entrainment best? Pilot could A/B test envelopes.
2. **LF power computation window**: Lomb–Scargle on 1 min of beat intervals (≈60–70 beats) has low frequency resolution. Longer windows (2–3 min) improve LF estimate but slow adaptation. Trade-off needs empirical tuning.
3. **Personalization initialization**: Start at 0.1 Hz for all users, or estimate resonance from a 2-min paced-breathing calibration at 6, 5.5, 5 br/min? The latter adds friction but may converge faster.
4. **Visual cue brightness**: LED visible in daylight? May need brighter LED or light pipe for outdoor use.
5. **Battery life with BLE streaming**: 14 h estimate assumes no BLE streaming. Live HRV streaming to app will reduce this; need to measure.
6. **Skin contact pressure**: Strap tension affects PPG quality and LRA coupling. Case radius ≥8 mm helps, but user variability remains.
7. **Long-term adherence**: 8-week RCT (Bartlett) had 35% attrition. Pilot is single-session; a longitudinal study would be needed for adherence data.

## What makes it new

1. **160 Hz actuator drive**: Matches the wrist's minimum vibrotactile detection threshold (Consigny 2023, n=28), reducing power and improving comfort vs. typical 200–300 Hz drives.
2. **On-device HRV-adaptive pacing at 0.1 Hz target**: Vayu (2026) does cloud-based HRV-adaptive pacing on Apple Watch; this does it on-board, offline, with RMSSD + LF dual metric, minute-by-minute, bounded search (4.5–7.5 br/min).
3. **Multimodal cue grounded in evidence**: Bouny 2023 showed haptic-only 0.1 Hz (n=8) did not reliably entrain; visuo-haptic did. The design pairs 160 Hz haptic with synchronized visual LED, not because it's proven, but because evidence suggests haptic alone is insufficient.
4. **Wellness scope with evidence-linked claims**: Only claims supported by cited studies (Azevedo 2017 for acute anxiety reduction with heartbeat-like vibration; Consigny 2023 for 160 Hz sensitivity; Bouny 2023 for multimodal > haptic-only). No ADHD treatment claim.
5. **Open, reproducible test plan**: Threshold replication, comfort, bench algorithm validation, and a 3-arm pilot RCT with sham control — all specified with n, metrics, and analysis plan.

## Viability

**Who it helps**: People seeking a non-pharmacological tool for focus, calm, meditation, sleep onset, or emotional regulation. Includes students, knowledge workers, meditators, poor sleepers. Not a treatment for ADHD, anxiety disorders, or any medical condition.

**What it takes to build**:
- Firmware: nRF52840 SDK, Zephyr or bare-metal; DSP for beat detection, RMSSD, Lomb–Scargle (≈2 kB RAM for buffers).
- Hardware: 4-layer flex-rigid PCB assembly, SLS nylon case, silicone strap. Standard SMT + flex lamination.
- App: BLE GATT service for session sync; React Native or Swift/Kotlin for iOS/Android.
- Regulatory: FCC/CE for BLE; RoHS/REACH for materials; general wellness positioning.

**Rough cost (1k units)**:
- BOM: ~$22 (MCU $5, MAX30102 $3, LRA+driver $4, battery $2, PCB $3, case/strap $3, misc $2)
- Assembly/test: ~$8
- Total COGS: ~$30
- Retail target (4×): ~$120

**Easiest first test**: **Threshold verification (Test 1)**. Recruit 20 adults, use a benchtop shaker (e.g., C2 tactor) at 160 Hz and 300 Hz, 200 ms bursts, method of limits. Takes 1 day, ~$500 participant compensation, no custom hardware needed. Confirms the core sensory premise before building the band.

**Next concrete step**: Order Jinlong JL1034L160 LRA samples and DRV2605L eval board. Build a breadboard firmware that drives 160 Hz with raised-cosine AM at 0.1 Hz. Verify vibration quality and current draw. Then spin the flex-rigid PCB.