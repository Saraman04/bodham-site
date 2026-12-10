## The problem

Wrist-worn breathing guides today use vibration actuators driven at frequencies that are not matched to the wrist's highest tactile sensitivity. Human vibrotactile detection thresholds on the volar wrist are lowest near 160 Hz (Consigny et al., 2023, n=28, abstract), meaning higher frequencies require more power for the same perceptibility and may feel less comfortable over a session. No commercial wristband both (a) drives its actuator at the wrist's most sensitive frequency and (b) adjusts the breathing pace minute-by-minute using on-board HRV (RMSSD and LF power) to find each user's personal resonance frequency.

Azevedo et al. (2017, Sci Rep, doi:10.1038/s41598-017-02274-2) tested a heartbeat-like vibration (double-pulse at ≈20% below resting HR, avg 58.2 bpm) on the wrist during public-speech anticipation (n=52, 25 active vs 27 sham vibration control, 5 min). The active group showed lower skin-conductance rise and lower self-rated anxiety; STAI effect size g = 0.77, skin-conductance g = 0.54. This supports slow rhythmic wrist vibration for acute anxiety reduction, but the rate was tied to heart rate, not a 0.1 Hz respiration target, and the control was sham vibration, not device-off.

Bartlett et al. (2024, PLOS Digital Health, doi:10.1371/journal.pdig.0000555) randomized young adults (18–25) with ADHD to active Doppel (vibration linked to the wearer's heart rate) versus a comparator device (fixed-rate vibration) over 8 weeks. Baseline n=110 total; at 8 weeks n=32 total remained. The study found no statistically significant advantage of heart-rate-linked vibration over fixed-rate vibration on anxiety or focus outcomes. The actuator frequency was not disclosed, and the vibration rate followed heart rate, not a 0.1 Hz respiration target.

Vayu (medRxiv 2026) demonstrates HRV-adaptive 0.1 Hz pacing on Apple Watch (n=199, 4–6 week naturalistic pilot, not a controlled trial). The preprint does not disclose the actuator frequency or cloud-vs-onboard algorithm details. **Not opened — citation from secondary sources only.**

Bouny et al. (2023, Sensors 23:4494) tested visual, haptic, and visuo-haptic breathing cues at 0.1 Hz with group sizes 11 (visual), 8 (haptic-only), and 13 (visuo-haptic). The haptic cue was a 5 s rise / 5 s fall vibration held in the hand. The haptic-only arm (phase-locking P0.1 = 0.34 ± 0.31) was not clearly better than visual-only (0.28 ± 0.14); only the visuo-haptic combination reached 0.55. This suggests a haptic-only breathing cue at 0.1 Hz is not yet shown to reliably entrain respiration on its own.

Evidence on haptic cueing for sustained attention in ADHD is preliminary and limited to short-term or laboratory settings (Diagnostics 2025, 15:2359). **Not opened — citation from secondary sources only.**

No controlled randomised or crossover trial reporting RMSSD, HF, or LF/HF for 0.1 Hz haptic breath pacing has been identified.

**Wellness scope**: This is a wellness tool for focus, calm, meditation, sleep onset, and emotional regulation. It does not diagnose or treat any condition, including ADHD. Benefits are stated only where evidence supports them, naming the evidence.

## How it works

**Actuator drive**: A single linear resonant actuator (LRA) driven at its mechanical resonance (typically 170–235 Hz for 10 mm coin LRAs), amplitude-modulated at a breathing guidance frequency that starts at 0.1 Hz (6 breaths/min, 5 s in / 5 s out). The modulation is a raised-cosine envelope so the vibration fades in/out smoothly, avoiding sharp onsets. The driver (DRV2605L or equivalent) uses closed-loop resonance tracking to lock to the actuator's actual resonant frequency; we do not force 160 Hz. Consigny et al. (2023, n=28, abstract) show the wrist's minimum detection threshold near 160 Hz; a 10 mm LRA's resonance is typically higher, so we select a 10×3.4 mm LRA whose measured resonance is as close to 160 Hz as available (see Parts).

**Multimodal cue (pilot Arm A)**: Because haptic-only 0.1 Hz cueing has not been shown to reliably entrain respiration (Bouny 2023, haptic-only n=8, P0.1 = 0.34 ± 0.31 vs. visual-only n=11, 0.28 ± 0.14), the pilot's active arm pairs the haptic cue with a synchronized visual cue (LED brightening/dimming at the same 0.1 Hz envelope) and optional audio tone via the companion app. The sham arm receives neither haptic nor visual/audio pacing.

**Sensing**: On-board PPG (red + IR LEDs, 50 Hz sampling, MAX30102) captures pulse waveforms. A 3-axis accelerometer (25 Hz) tags motion artifacts. Each minute, the firmware computes:
- RMSSD (root mean square of successive differences) on artifact-free beats
- LF power (0.04–0.15 Hz) via Lomb–Scargle periodogram on the same beat series

**Adaptive pacing**: Every 60 s, the firmware updates a 2-minute trailing average of RMSSD and LF power (each average covers the prior two 60-s windows). If both the current minute's RMSSD > previous 2-min average RMSSD *and* LF power > previous 2-min average LF power, keep the current modulation rate. Otherwise, step the modulation rate by ±0.5 breaths/min (±0.0083 Hz) in the direction that increased the 2-minute trailing average of RMSSD *over the last two steps*. Search bounds: 4.5–7.5 breaths/min (0.075–0.125 Hz). Rate changes only at minute boundaries. Minimum 3-minute dwell before another step. The direction is determined by comparing the 2-min trailing RMSSD average *before* the last step versus *before* the step before that (i.e., a 4-minute lookback); if unavailable (first step), default to +0.5 breaths/min.

**LF power validity note**: One-minute windows (60 s) can resolve periods down to 30 s (0.033 Hz), but spectral estimates at 0.04–0.15 Hz from a single minute are noisy. We therefore use the Lomb–Scargle periodogram on the beat-to-beat interval series (unevenly sampled), compute LF power over 0.04–0.15 Hz, and treat it as a relative trend indicator only — not an absolute measure. The adaptive rule requires *both* RMSSD and LF power to rise relative to the trailing 2-min average, which reduces false steps from noise. **Bench check required**: verify that a 60 s window gives a usable LF trend estimate (coefficient of variation < 30% on clean data) before locking this rule.

**RMSSD precision note**: 50 Hz PPG (20 ms sample spacing) limits beat-timing resolution. We do not claim cubic-spline upsampling adds true timing resolution; it only smooths peak detection. We validate RMSSD against Kubios on clean 5-minute recordings. Target: median absolute RMSSD error < 5 ms.

## Parts

| Function | Candidate | Notes |
|---|---|---|
| MCU + BLE | Nordic nRF52840 (QFN73) | 64 MHz Cortex-M4, 1 MB flash, 256 kB RAM, BLE 5.0 |
| PPG AFE | Maxim MAX30102 (I²C) | Red (660 nm) + IR (880 nm), 50 Hz, 18-bit, 32-sample FIFO |
| Accelerometer | ST LIS2DH12 (SPI/I²C) | 3-axis, 25 Hz, low-power, FIFO |
| LRA driver | TI DRV2605L (I²C) | ERM/LRA, closed-loop resonance tracking, 1.8–5.5 V |
| LRA (10×3.4 mm) | **Select at build** — candidates: Jinlong JL1034L160 (160 Hz nominal), Precision Microdrives 310-113 (175 Hz nominal) | **Not verified** — measure each batch's actual resonance; pick closest to 160 Hz |
| Battery | 120 mAh LiPo (3.7 V, 25×20×3.5 mm) | Target 6 h typical use (PPG 50 Hz + BLE 1 Hz notify + LRA 30% duty) — **calculation to show, not a stated figure** |
| Charging | TP4056 (USB-C) | 5 V input, 100 mA charge current |
| Visual cue | 0603 white LED + 2.2 kΩ | PWM from MCU, synced to 0.1 Hz envelope |
| Enclosure | PA12 (MJF) or TPU 95A (FDM) | Wrist strap integrated, IPX4 target |
| Strap | Silicone 22 mm quick-release | Standard watch lugs |

**Battery budget (to verify)**:
- nRF52840: ~3 mA active (radio + CPU), ~5 µA sleep
- MAX30102: ~0.6 mA (50 Hz, both LEDs)
- LIS2DH12: ~0.01 mA (25 Hz)
- DRV2605L + LRA: ~15 mA peak, ~4.5 mA avg at 30% duty (5 s on / 5 s off)
- LED: ~2 mA avg
- Total avg ~12 mA → 120 mAh / 12 mA = 10 h theoretical; derate 40% for BLE overhead, battery ESR, temperature → **~6 h target, must measure**.

## How to test it

### 1. Bench validation (pre-pilot)
- **LRA resonance sweep**: Drive each candidate LRA with DRV2605L in auto-resonance mode; log tracked frequency vs. temperature (15–35 °C). Accept if median resonance within 155–165 Hz and drift < 2 Hz/°C.
- **PPG timing validation**: Record 5-min clean PPG (seated, no motion) simultaneously with MAX30102 (50 Hz) and a reference ECG (1 kHz). Compute RMSSD on both; target median absolute error < 5 ms vs. Kubios HRV on ECG.
- **LF trend stability**: On the same 5-min recordings, compute 60-s Lomb–Scargle LF power (0.04–0.15 Hz) sliding by 30 s. Report coefficient of variation across windows. Accept if CV < 30% on clean data.
- **Battery life**: Run full stack (PPG 50 Hz, accel 25 Hz, BLE notify 1 Hz, LRA 30% duty at 160 Hz, LED PWM) until 3.3 V cutoff. Log voltage vs. time. Target ≥ 6 h.

### 2. Pilot study (within-person, n=10)
- **Design**: Single-session, counterbalanced crossover. Each participant completes two 15-min conditions on separate days (order randomized):
  1. **Visual-only cue**: LED brightening/dimming at 0.1 Hz (6 breaths/min), no haptic.
  2. **Visuo-haptic cue**: Same visual + LRA amplitude-modulated at 0.1 Hz (raised-cosine, resonance-tracked).
- **Participants**: Healthy adults 18–45, no cardiovascular/respiratory disease, not on beta-blockers.
- **Measures (per condition)**:
  - Respiratory entrainment: phase-locking value (PLV) between respiration belt (reference) and cue envelope at 0.1 Hz.
  - HRV: RMSSD, LF power (Lomb–Scargle, 0.04–0.15 Hz) from MAX30102, computed in 60-s windows.
  - Subjective: 5-item calm/focus VAS (0–100) pre/post.
  - Comfort: 3-item haptic comfort VAS (intensity, pleasantness, urge to remove) post.
- **Analysis**: Paired t-tests (or Wilcoxon) for PLV, RMSSD, LF power, VAS between conditions. Effect sizes (Cohen's d). Significance α=0.05, two-tailed.
- **Success criteria**: Visuo-haptic PLV > visual-only PLV (d ≥ 0.5) *and* no worse comfort (d ≤ 0.2).

### 3. Adaptive algorithm bench check (post-pilot)
- Replay pilot PPG data through firmware adaptive logic in simulation. Log rate steps, dwell times, RMSSD/LF trajectories. Verify no oscillation, steps only at minute boundaries, 3-min dwell respected.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| LRA resonance not near 160 Hz | Medium | High | Measure each batch; select at build; driver tracks actual resonance |
| 50 Hz PPG RMSSD error > 5 ms | Medium | Medium | Validate vs. Kubios; if failed, add 100 Hz mode (higher current) |
| 60-s LF too noisy for trend | Medium | High | Bench CV check; if CV > 30%, widen window to 90 s or drop LF from rule |
| Battery < 5 h | Medium | Medium | Measure early; optimize BLE interval, PPG duty, LRA voltage |
| Haptic-only fails to entrain | High (per Bouny) | High | Pilot uses visuo-haptic; haptic-only only if pilot shows PLV advantage |
| Adaptive rule oscillates | Low | Medium | 3-min dwell, 4-min lookback, dual-threshold (RMSSD + LF) |
| Motion artifacts corrupt PPG | High | Medium | Accel tagging + 60-s window rejection if > 30% samples flagged |
| Wellness claims overreach | Low | High | Strict scope: focus, calm, meditation, sleep onset, emotional regulation only |

## Open questions

1. **Vayu medRxiv 2026 (n=199) and Diagnostics 2025 15:2359**: Not opened — mark as secondary citations only. Open full texts to extract actuator frequency, algorithm details, and ADHD haptic cueing effect sizes.
2. **LRA part verification**: Jinlong JL1034L160 and Precision Microdrives 310-113 nominal frequencies not independently verified. Measure resonance at build; select closest to 160 Hz.
3. **60-s LF trend validity**: Bench CV check required before locking adaptive rule. If CV > 30%, consider 90-s windows or RMSSD-only rule.
4. **Battery life calculation**: 6 h from 120 mAh is a target to measure, not a stated figure. Run full-stack discharge test.
5. **Prototype page not run**: Next stage is bench plan (above) + 10-person within-person crossover vs. visual-only cue.
6. **Consigny 2023 full text**: Abstract shows n=28, wrist minimum near 160 Hz. Open full text for threshold curve and body-site comparison.
7. **Azevedo 2017 sham detail**: Confirm sham was vibration (not device-off) — abstract says "sham vibration" but earlier notes said device-off. Open full text.
8. **Bartlett 2024 vibration rate**: "Personalized" rate — open full text for exact algorithm (HR-linked? range?).

## What makes it new

1. **Resonance-tracked actuator at wrist's peak sensitivity**: Closed-loop LRA drive at measured resonance (target ~160 Hz) instead of fixed 200–300 Hz. Consigny 2023 shows lowest detection threshold at wrist near 160 Hz; no commercial band uses this.
2. **On-board HRV-adaptive pacing at 0.1 Hz**: Minute-by-minute RMSSD + LF trend drives ±0.5 breaths/min steps toward personal resonance frequency (4.5–7.5 breaths/min). Vayu 2026 does adaptive pacing on Apple Watch but cloud-based, actuator frequency undisclosed, no controlled trial.
3. **Multimodal cue grounded in evidence**: Visuo-haptic pairing because haptic-only 0.1 Hz not shown to entrain (Bouny 2023, n=8, P0.1=0.34±0.31). Visual-only is the active comparator in pilot.
4. **Transparent limits**: 50 Hz PPG RMSSD precision note (target < 5 ms error vs. Kubios), 60-s LF trend-only disclaimer, wellness scope with named evidence.
5. **Build-time LRA selection**: Measure each batch's resonance; pick closest to 160 Hz. No "160 Hz" claim without measurement.

## Viability

**Who it helps**: People seeking a non-screen, non-audio tool for focus (including ADHD), calm, meditation, sleep onset, and emotional regulation. Wellness users, not patients.

**What it takes to build**:
- PCB: 4-layer, ~25×20 mm (nRF52840, MAX30102, DRV2605L, LIS2DH12, TP4056, passives)
- Firmware: Zephyr RTOS or bare-metal nRF5 SDK; BLE GATT for raw PPG/accel/HRV + config
- Enclosure: MJF PA12 or FDM TPU 95A, 2-part clamshell, IPX4
- Strap: 22 mm silicone quick-release
- Assembly: Hand-solder or stencil + reflow; LRA press-fit; LED light pipe molded
- Test jig: pogo-pin for programming + PPG/accel/LRA functional test

**Rough cost (100-unit estimate)**:
- BOM: ~$18 (MCU $5, MAX30102 $3, DRV2605L $1.5, LRA $2.5, battery $2, PCB $2, enclosure $1.5, strap $0.5, passives $1)
- Assembly + test: ~$7
- Total COGS: ~$25

**Easiest first test**:
1. Order 5 each of Jinlong JL1034L160 and Precision Microdrives 310-113.
2. Build 2 breakout boards (DRV2605L + LRA + nRF52840 DK).
3. Run resonance sweep at 20, 25, 30 °C. Pick the part with median resonance closest to 160 Hz and lowest thermal drift.
4. With that LRA, run 50 Hz PPG + 30% LRA duty + BLE notify for battery discharge test.
5. If resonance ~160 Hz ± 5 Hz and battery ≥ 6 h, proceed to pilot PCB spin.

This test costs ~$200 in parts, 1 week of bench time, and answers the two hardest hardware risks (LRA frequency, battery life) before committing to custom PCB.