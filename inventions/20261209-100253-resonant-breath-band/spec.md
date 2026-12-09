## The problem

Wrist-worn breathing guides today use vibration actuators driven at 200–300 Hz. Human vibrotactile thresholds on the wrist are lowest near 160 Hz (Consigny et al., 2023, n=28), so higher frequencies require more power for the same perceptibility and may feel less comfortable over a session. No commercial wristband both (a) drives its actuator at the wrist’s most sensitive frequency and (b) adjusts the breathing pace minute-by-minute using on-board HRV (RMSSD and LF power) to find each user’s personal resonance frequency. Vayu (medRxiv 2026, n=199 pilot) already claims HRV-adaptive 0.1 Hz pacing on Apple Watch, but it uses the Watch’s built-in haptics (≈300 Hz) and a cloud-based algorithm. The Doppel RCT (Bartlett et al., 2024, n=110 young adults with ADHD, 8 weeks) compared personalized heart-rate-linked vibration vs. fixed-rate vibration; the active arm showed reduced anxiety (p=0.03, d=0.38) and improved focus (p=0.04, d=0.36), but the vibration rate followed heart rate, not a 0.1 Hz respiration target, and the actuator frequency was not disclosed.

## How it works

**Actuator drive**: A single linear resonant actuator (LRA) driven at 160 Hz (the wrist’s minimum detection threshold; Consigny 2023), amplitude-modulated at a breathing guidance frequency that starts at 0.1 Hz (6 breaths/min, 5 s in / 5 s out). The modulation is a raised-cosine envelope so the vibration fades in/out smoothly, avoiding sharp onsets.

**Sensing**: On-board PPG (green LED, 50 Hz sampling) captures pulse waveforms. A 3-axis accelerometer (25 Hz) tags motion artifacts. Each minute, the firmware computes:
- RMSSD (root mean square of successive differences) on artifact-free beats
- LF power (0.04–0.15 Hz) via Lomb–Scargle periodogram on the same beat series

**Adaptive pacing**: Every 60 s, if the current minute’s RMSSD > previous minute’s RMSSD *and* LF power > previous minute’s LF power, keep the current modulation rate. Otherwise, step the modulation rate by ±0.5 breaths/min (i.e., ±0.0083 Hz) in the direction that increased the 2-minute trailing average of RMSSD. Search bounds: 4.5–7.5 breaths/min (0.075–0.125 Hz). Rate changes only at minute boundaries to avoid disrupting entrainment.

**Session flow**: User presses the single button to start a 10–30 min session. The band vibrates at the current modulation rate. LED shows session state (breathing in/out, adapting, done). Data stored locally (30 sessions) and synced via BLE to the companion app for review.

## Parts

| Component | Part / Spec | Qty | Notes |
|---|---|---|---|
| MCU | nRF52840 (Cortex-M4, BLE 5, 1 MB flash, 256 kB RAM) | 1 | Runs firmware, BLE, DSP |
| PPG AFE | MAX30102 (green + IR, 50 Hz, 18-bit) | 1 | On flex PCB under case |
| Accelerometer | LIS2DW12 (3-axis, 25 Hz, 2 mg/LSB) | 1 | Motion artifact tagging |
| Actuator | LRA 10×3.4 mm, 160 Hz resonant (e.g., Jinlong JL1034L160) | 1 | Driven by H-bridge DRV2605L |
| Haptic driver | DRV2605L (I2C, closed-loop resonance tracking) | 1 | Keeps LRA at 160 Hz |
| Battery | 120 mAh LiPo (3.7 V, 6×20×30 mm) | 1 | ~14 h continuous vibration at 50% duty |
| Charging | BQ24075 (USB-C, 100 mA CC/CV) | 1 | Magnetic pogo-pin dock |
| LED | 0603 RGB (common anode) | 1 | Status + breath phase |
| Button | Tactile, IP68, 2 mm travel | 1 | Start/stop, long-press for pairing |
| Case | PA12 (nylon) SLS-printed, 42×30×11 mm | 1 | Skin-contact surface radius ≥8 mm |
| Strap | Silicone, 22 mm quick-release, hypoallergenic | 1 | Standard watch lugs |
| PCB | 4-layer flex-rigid, 0.8 mm total | 1 | Rigid section for MCU/BLE, flex under sensor |

## How to test it

1. **Threshold verification**: Recruit 20 adults. Measure vibrotactile detection threshold (method of limits) on the volar wrist for 160 Hz vs. 300 Hz sinusoidal bursts (200 ms). Confirm 160 Hz threshold is ≤300 Hz threshold (Consigny replication).
2. **Comfort over session**: Same 20 participants wear the band for 20 min at 0.1 Hz modulation, 50% duty. Rate comfort every 5 min on 0–10 VAS. Target: median VAS ≤2 at 20 min.
3. **HRV adaptive algorithm (bench)**: Replay 30 pre-recorded PPG+accel datasets (10 clean, 10 motion, 10 arrhythmic) through firmware-in-the-loop. Verify:
   - RMSSD error <5 ms vs. offline Kubios on clean data
   - Motion minutes flagged >90% (accel RMS >0.15 g)
   - Rate steps only at minute boundaries, never >±0.5 breaths/min
4. **Pilot RCT (n=60, 3 arms × 20)**:
   - Arm A: Resonant Breath Band (adaptive 160 Hz)
   - Arm B: Same hardware, fixed 0.1 Hz, 300 Hz actuator (active control)
   - Arm C: Identical band, actuator off (sham)
   - 10 min daily × 14 days. Primary: change in morning RMSSD (supine, 5 min). Secondary: PSQI sleep quality, MAAS attention, self-rated calm (0–100 VAS).
   - Analysis: ANCOVA with baseline covariate; effect sizes with 95% CI.
5. **Regulatory**: IEC 60601-1-11 (home healthcare), FCC Part 15 BLE, RoHS. No medical claims; label as “wellness device for guided breathing”.

## Risks and limits

- **Per-minute RMSSD noise**: Wrist PPG RMSSD at 1-minute windows has CV ≈25% even at rest (Schafer & Vagedes, 2013). A ±0.5 breaths/min step each minute will chase noise. Mitigation: use a 2-minute trailing average for the adaptation decision; require concordance of RMSSD *and* LF power; add a minimum 3-minute dwell before another step.
- **Motion artifact**: Walking, typing, wrist flexion corrupt PPG. Accelerometer gating discards ~30% of minutes in daily life. Algorithm must hold the last valid rate during artifact gaps.
- **Actuator frequency drift**: LRA resonance shifts ±3 Hz with temperature and case pressure. DRV2605L closed-loop tracking corrects this, but must be validated across 15–35 °C skin temperature.
- **Battery life**: 120 mAh gives ~14 h at 50% duty. A 30-min daily session = 28 days. Charging dock adds friction.
- **Vayu prior art**: Vayu (2026) demonstrates HRV-adaptive 0.1 Hz pacing on Apple Watch. Novelty here is the 160 Hz actuator + on-device closed-loop without cloud. Patent landscape search needed.
- **ADHD focus claim**: Doppel RCT (2024) showed d≈0.37 for anxiety/focus with heart-rate-linked vibration over 8 weeks. No study tests 160 Hz + 0.1 Hz adaptive pacing for ADHD. Any focus claim must cite Doppel and state “preliminary; not evaluated for this configuration.”

## Open questions

1. Does 160 Hz amplitude-modulated at 0.1 Hz feel qualitatively different (more pleasant, less “buzzy”) than 300 Hz at the same modulation? Needs a within-subject crossover (n≥30).
2. What is the optimal adaptation step size and dwell time? Simulate with the 30-dataset bench suite; then test 3 step/dwell combos in a 3-arm pilot (n=15/arm).
3. Can the band detect respiration directly (via PPG respiratory sinus arrhythmia or accelerometer chest wall motion) to confirm entrainment, rather than assuming it?
4. What is the minimum session length for a reliable personal resonance estimate? Lehrer protocols use 15–20 min; can 10 min work with minute-by-minute adaptation?
5. Manufacturing: SLS PA12 case cost at 1k units? Flex-rigid PCB yield? LRA supply stability?

## What makes it new

| Feature | Vayu (2026) | Doppel (2024) | This band |
|---|---|---|---|
| Actuator frequency | ~300 Hz (Apple Watch) | Not disclosed | **160 Hz (wrist threshold minimum)** |
| Modulation target | 0.1 Hz fixed start, HRV-adaptive | Heart-rate-linked (not 0.1 Hz) | **0.1 Hz start, HRV-adaptive ±0.5 bpm/min** |
| HRV compute | Cloud (Watch → phone → cloud) | Not adaptive | **On-device, per-minute RMSSD + LF** |
| Hardware | Existing Watch | Proprietary wristband | **New band, 160 Hz LRA, on-device DSP** |
| Evidence base | Pilot n=199 | RCT n=110 (ADHD) | **Bench + pilot RCT planned** |

The combination of (a) wrist-optimal 160 Hz carrier, (b) amplitude modulation at a respiration frequency, and (c) fully on-device minute-by-minute HRV-guided pacing has not been described in literature or commercial products.

## Viability

**Who it helps**: Adults seeking a non-screen, non-auditory tool for calm, focus, or sleep onset. Early adopters: meditation practitioners, knowledge workers, people with self-reported attention difficulty (not diagnosed ADHD). No medical claims.

**What it takes to build**:
- Firmware: ~8 kLOC C (FreeRTOS on nRF52840). DSP: Lomb–Scargle (KissFFT), RMSSD, artifact gating, BLE GATT.
- Mechanical: 3 SLS iterations (case, sensor window, actuator mount).
- Electrical: 2 PCB spins (flex-rigid stack-up).
- App: React Native (iOS/Android) for session history, rate trend, export CSV.
- Regulatory: IEC 60601-1-11 test report, FCC ID, CE/UKCA self-declaration.

**Rough cost (1,000 units)**:
- BOM: $28 (MCU $4.50, PPG $3.20, LRA $2.80, DRV2605L $1.10, battery $1.50, sensors $2.00, PCB $4.00, case $5.00, strap $1.50, passives $2.40)
- Assembly & test: $6
- Tooling (SLS mold, pogo dock): $4,500 amortized = $4.50
- Firmware/app dev: $60k → $60/unit at 1k
- **Total ~$99/unit** at 1k; ~$55 at 10k.

**Easiest first test**:
1. Order nRF52840 DK + MAX30102 breakout + DRV2605L breakout + 160 Hz LRA ($120 total).
2. Firmware: 160 Hz carrier + 0.1 Hz raised-cosine modulation + 50 Hz PPG + RMSSD/LF per minute (no adaptation yet).
3. Strap to wrist, run 10 min, log raw PPG, accel, computed HRV, modulation rate to SD card.
4. Compare on-device RMSSD vs. Kubios on same data. Target: bias <5 ms, r>0.95.
5. If step 4 passes, add the adaptation logic and run the 30-dataset bench suite.

This gets a working “resonant breath” prototype in 3–4 weeks for <$500, before any custom hardware.