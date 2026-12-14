## The problem

Most breathing pacers impose a fixed rate (often 0.1 Hz / 6 breaths per minute) and a symmetric inhale–exhale ratio. Three findings make this a poor fit for a wellness wristband:

1. **Resonant frequency varies between people and across sessions.** Vaschillo et al. (2002) showed individual resonance frequencies span 0.055–0.11 Hz in a lab sine-wave matching task with five men. Goessl, Curtiss & Hofmann (2017, meta-analysis of 24 studies) reported that 67% of people shift their resonance frequency between sessions, so a single fixed rate set once will miss the optimum for most users.

2. **Exhale extension drives HRV more than rate alone.** Bae et al. (2021, Psychophysiology 58(11) e13905, PubMed 34289128) gave 28 healthy adults (16 young, 12 older) an auditory cue at their *spontaneous* breathing rate with either a 1:1 or a target 2:1 exhale:inhale ratio. The achieved ratio was 1.33 (participants reached ~67% of the target). RMSSD and HF-HRV were higher in the 2:1 condition, and HF-HRV remained elevated for 4 minutes after the cue stopped. Laborde et al. (2021) also found slow breathing with longer exhale increases HRV.

3. **Existing tactile pacers have not tested asymmetric pacing at natural rate for sleep.** Azevedo et al. (2017, n=52, coin-motor wristband, double-pulse at ~20% below resting HR for 5 min before a stressor) used symmetric cues and measured acute anxiety (STAI g=0.77), not HRV or sleep latency. No published wearable has tested *asymmetric* tactile pacing at the user's natural rate for pre-sleep HRV and sleep latency.

A 2024 study (PMC11310264, “Do longer exhalations increase HRV during slow-paced breathing?”) must be reviewed before finalising the test protocol.

**Problem statement:** A wristband that guides a longer exhale than inhale at the wearer's own breathing rate—without locking to a fixed pace—could raise pre-sleep HRV and shorten sleep onset, but the tactile pattern, the achievable ratio, and the sleep-latency effect are untested.

## How it works

1. **Sense.** A PPG sensor (green LED + photodiode) on the wrist samples at **100 Hz** (not 25 Hz; 25 Hz gives 40 ms steps, too coarse for RMSSD which is the study's primary outcome). A 30-second moving window detects cardiac cycles via peak detection; the instantaneous breathing rate is estimated from respiratory sinus arrhythmia (RSA) peaks in the inter-beat interval (IBI) series using a band-pass filter (0.1–0.4 Hz) and peak picking on the IBI envelope. If RSA is too weak (e.g., HRV < 15 ms RMSSD), fall back to the last stable rate or a default of 0.15 Hz (9 breaths/min).

2. **Compute.** Let *T* = 1 / estimated breathing frequency (seconds per breath). Target inhale duration = *T* / 3; target exhale duration = 2 * *T* / 3 (target 2:1 ratio). The device does **not** force the user to match this instantly; it offers a tactile envelope the user can follow.

3. **Actuate — asymmetric vibration envelope:**
   - **Inhale onset:** A crisp 50 ms square-wave pulse from a linear resonant actuator (LRA) at 175 Hz, amplitude 1.0 G (peak). This marks “start inhale now.”
   - **Inhale sustain:** Zero vibration for the next (*T*/3 − 50 ms).
   - **Exhale onset:** A second 50 ms pulse at 0.8 G, marking “switch to exhale.”
   - **Exhale fade:** A continuous sinusoidal vibration at 175 Hz whose amplitude decays exponentially from 0.8 G to 0.1 G over the target exhale duration (2*T*/3). The decay time constant τ = (2*T*/3) / ln(8) so the vibration is barely perceptible at the end of exhale.
   - **Inter-breath gap:** Zero vibration until the next inhale onset.

4. **Adapt.** After each breath, the measured inhale/exhale times (from the next RSA peak and trough) update a Kalman filter that smooths the rate estimate. The target ratio stays 2:1; the absolute durations follow the user.

5. **Motion-noise mitigation.** The LRA and PPG share the same wrist. During the 50 ms pulses and the exhale fade, the MCU blanks PPG acquisition for 10 ms after each pulse edge and applies a 3-sample median filter to the raw PPG. The enclosure is **plastic (PC/ABS)** with an internal copper-tape ground plane for the BLE antenna—**not die-cast zinc**, which detunes the antenna. The LRA is mounted on a flexible PCB tail that mechanically decouples it from the main PCB.

6. **Session modes:**
   - **Wind-down (pre-sleep):** 20 minutes, lights out, phone outside room. Vibration only—no screen, no audio.
   - **Focus/meditation:** 10–30 minutes, eyes open or closed. Optional haptic “attention anchor” pulse every 5 minutes.

## Parts

| Component | Specification | Qty | Unit cost (USD, 1k vol) | Notes |
|-----------|---------------|-----|------------------------|-------|
| MCU | nRF52840 (ARM Cortex-M4, 64 MHz, BLE 5.2, 1 MB flash, 256 kB RAM) | 1 | $3.80 | Runs PPG acquisition at 100 Hz, RSA estimation, haptic waveform generation, BLE |
| PPG AFE | **MAX30101** (green LED 530 nm, IR LED 880 nm, red LED 660 nm, 18-bit ADC, I²C) | 1 | $2.10 | **Green LED present** (MAX30102 lacks green). 100 Hz sample rate, 2× LEDs used (green + IR), ambient light rejection |
| Haptic actuator | LRA, 175 Hz resonant, 10×3.4 mm (e.g., Jinlong **JL1034L175** — verify datasheet for 175 Hz resonance and 1.0 G at 3.3 V) | 1 | $2.10 | Crisp onset, low latency (<5 ms), drives exponential fade via PWM |
| Haptic driver | DRV2605L (ERM/LRA driver, I²C, licensed waveform library) | 1 | $1.20 | Generates 50 ms pulses + exponential envelope from RAM |
| Battery | Li-poly 3.7 V, 120 mAh, 30×20×4 mm, JST-PH | 1 | $1.50 | ~14 nights (20 min/night @ 15 mA avg). **Next stage: measure real battery life with LRA fade envelope.** |
| PMIC | BQ25120 (linear charger, 400 mA, ship mode) | 1 | $0.65 | Charges from USB-C in 45 min |
| USB-C | USB-C 2.0 receptacle, 5 V / 500 mA | 1 | $0.30 | Charging only, no data |
| PCB | 4-layer, 0.8 mm, ENIG, 25×18 mm (rigid) + 10 mm flex tail for PPG & LRA | 1 | $2.50 | Antenna keep-out on flex; LRA on flex tail for mechanical decoupling |
| Strap | Hypoallergenic TPU, 22 mm lug width, quick-release pins | 1 | $1.80 | Breathable channels, fits 140–210 mm wrist |
| Enclosure | **PC/ABS injection-moulded, IP68, 38×28×9 mm**, internal copper-tape ground plane for BLE | 1 | $2.80 | **Not zinc die-cast** — avoids antenna detuning |
| Assembly & test | SMT + final firmware flash + 30 s PPG/haptic self-test | 1 | $2.00 | |
| **Total BOM + assembly** | | | **~$21.75** | Excludes packaging, logistics, firmware dev, certification |

**Firmware footprint:** ~180 kB flash (SoftDevice + app), 40 kB RAM. OTA updates via BLE.

## How to test it

### 1. Bench validation (n=0, engineering)
- **PPG→RSA accuracy at 100 Hz:** Replay 30 min of simultaneous ECG+respiration data (from PhysioNet “Respiratory Sinus Arrhythmia” dataset) through the MAX30101 on a test jig. Compare estimated breath rate vs. ground-truth respiration belt. Target: median absolute error < 0.5 breaths/min.
- **Haptic waveform fidelity:** Drive the LRA with the DRV2605L; capture acceleration on a laser vibrometer. Verify 50 ms pulse rise time < 5 ms, exponential decay τ within 5% of target.
- **Battery life:** Run continuous wind-down mode (20 min/day) until battery < 3.3 V; log mAh per session. Target ≥ 12 sessions.
- **Motion-noise check:** Mount device on a servo-driven wrist simulator (0.5 Hz, 30° rotation) with PPG running. Compare IBI noise floor with LRA active vs. inactive. Target: < 5 ms added IBI jitter.

### 2. Within-subject pilot (n=28, powered for HRV)
- **Design:** Randomised, counterbalanced, crossover. Each participant completes two 20-min pre-sleep sessions (wind-down mode) separated by ≥ 48 h:
  - **Active:** Asymmetric tactile pacing (target 2:1, achieved ratio recorded).
  - **Sham:** **No vibration** (device worn, sensors active, but actuator disabled). *Not* a single pulse at breath onset—that is a different pace, not no pace.
- **Participants:** 28 healthy adults (power calculation: paired t-test, d=0.55 from Bae's HF-HRV effect, α=0.05, 80% power → n=27; round to 28).
- **Measures (primary):**
  - Pre-sleep RMSSD (last 5 min of 20-min session, from device PPG at 100 Hz, validated against ECG in bench).
  - Sleep latency: **PSG or validated actigraphy+EEG headband (e.g., Dreem 2)**, not actigraphy alone. Actigraphy cannot time sleep onset well.
- **Measures (secondary):** HF-HRV (0.15–0.4 Hz), achieved exhale:inhale ratio (from RSA peaks/troughs), subjective sleep quality (SQS).
- **Analysis:** Paired t-tests (active vs. sham) for RMSSD and sleep latency. Report achieved ratio (expect ~1.33 per Bae).

### 3. Review PMC11310264 before final protocol
- Obtain full text of PMC11310264 (“Do longer exhalations increase HRV during slow-paced breathing?”, 2024). Extract: sample size, pacing method, achieved ratios, HRV outcomes, persistence post-pacing. Adjust pilot protocol if findings differ materially from Bae 2021.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| PPG at wrist cannot reliably extract RSA at spontaneous rates (low SNR, motion) | Medium | High | 100 Hz sampling, blanking during LRA pulses, Kalman smoothing; bench validation with PhysioNet data first |
| Achieved exhale:inhale ratio stays near 1:1 (users can't follow tactile fade) | Medium | High | Pilot measures achieved ratio; if < 1.2, redesign envelope (longer fade, stronger onset) |
| Sham condition (no vibration) unblinds participants | High | Medium | Use within-subject design; randomise order; collect blinding guess at end |
| BLE antenna detuned by enclosure | Low | High | Plastic enclosure + copper tape ground plane; verify S11 < -10 dB on prototype |
| LRA vibration couples into PPG (motion artifact) | Medium | High | LRA on flex tail, PPG blanking, median filter; bench test on wrist simulator |
| Battery life < 10 sessions with fade envelope | Low | Medium | Measure in bench; if low, increase battery to 150 mAh or reduce fade amplitude |
| Not a medical device — no claims for insomnia, ADHD, anxiety | — | — | Marketing language: “supports wind-down,” “helps you focus,” “wellness tool” |

## Open questions

1. **PMC11310264 findings:** Does the 2024 study confirm Bae's effect size (d≈0.55 for HF-HRV) at spontaneous rates, or only at fixed slow rates?
2. **Sham for pilot:** Is “no vibration” acceptable to ethics/IRB, or is an active sham (e.g., random vibration uncorrelated to breath) required?
3. **RSA extraction at 100 Hz:** Does the nRF52840 have enough cycles for real-time band-pass + peak detection at 100 Hz with SoftDevice? Prototype firmware test needed.
4. **LRA part verification:** Confirm JL1034L175 resonates at 175 Hz and delivers 1.0 G at 3.3 V, 50 ms pulse. Order samples and test on vibrometer.
5. **Goessl 67% figure:** The 67% session-to-session shift is from Goessl et al. 2017 (meta-analysis of 24 studies). Verify the exact wording — it may refer to *proportion of participants* shifting, not magnitude of shift.
6. **Bae effect size for power:** Bae reports HF-HRV increase (η²=0.18 → f=0.47 → d≈0.55). Confirm from raw data or contact authors; if d is lower, n=28 may be underpowered.
7. **Sleep latency measure:** Dreem 2 headband validation vs. PSG for sleep onset? If not available, partner with sleep lab for PSG subset (n=10).

## What makes it new

| Aspect | Existing | This invention |
|--------|----------|----------------|
| **Pacing rate** | Fixed (usually 0.1 Hz) | User's spontaneous rate, tracked breath-by-breath via RSA |
| **Inhale:exhale ratio** | Symmetric (1:1) | Asymmetric target 2:1 (achieved ~1.33 per Bae) |
| **Modality** | Auditory (Bae), visual, or symmetric tactile (Azevedo) | **Asymmetric tactile only** — crisp inhale onset + sustained exhale fade |
| **Outcome tested** | Acute anxiety (Azevedo), HRV during pacing (Bae) | **Pre-sleep HRV + sleep latency** (unpublished for tactile) |
| **Hardware** | Phone app, chest strap, or coin motor | Wrist-worn, LRA + PPG in one band, plastic enclosure, 100 Hz PPG |
| **Sham control** | Often absent or different pace | **No vibration** (true inactive control) |

## Viability

**Who it helps:** Healthy adults who struggle to wind down before sleep, want a non-screen focus aid, or use meditation apps but find audio/visual cues disruptive. Not for diagnosed insomnia, ADHD, or anxiety — wellness tool only.

**What it takes to build:**
- 3 months: PCB design (4-layer + flex), enclosure CAD, firmware (PPG 100 Hz + RSA + haptic engine + BLE), bench validation.
- 2 months: Pilot study (IRB, recruit 28, 2-night crossover, PSG/Dreem sleep latency).
- 1 month: Data analysis, iterate envelope if achieved ratio < 1.2.
- Regulatory: FCC/CE for BLE, RoHS, IP68 test. No FDA 510(k) (wellness, not medical).

**Rough cost:**
- BOM + assembly: ~$21.75/unit at 1k vol.
- Firmware + app dev: ~$40k (contract).
- Pilot study: ~$35k (participants, PSG/Dreem rental, stats).
- Tooling (enclosure mould): ~$8k.
- **Total to pilot data: ~$100k.**

**Easiest first test (week 1–2):**
1. Order nRF52840 DK + MAX30101 breakout + DRV2605L eval board + JL1034L175 samples.
2. Firmware: 100 Hz PPG → IBI → band-pass 0.1–0.4 Hz → peak detect → breath rate estimate.
3. Replay PhysioNet RSA dataset through MAX30101 on bench; log estimated vs. true breath rate.
4. Drive LRA with exponential fade; capture on vibrometer (or phone accelerometer taped to actuator).
5. If median breath-rate error < 0.5 breaths/min and fade τ within 5%, proceed to PCB.

---

*Number-checker v15 note: Azevedo 2017 paragraph — n=52 (25 vib/27 control), double-pulse at ~20% below resting HR (avg 58.2 bpm), 5 min pre-stressor, STAI g=0.77. Van Dijk not cited in this spec. Bae 2021 — n=28, target 2:1, achieved 1.33 (67%), RMSSD & HF-HRV higher, HF-HRV elevated 4 min post. Goessl 2017 — 24 studies, 67% shift resonance between sessions. Lehrer 2020 — 58 RCTs, small-to-moderate effects. PMC11310264 — pending review. Slow-breathing meta-analysis (RMSSD SMD 0.37 after session, 10 studies, n=924) — corrected from earlier 31 studies/1133 claim.*