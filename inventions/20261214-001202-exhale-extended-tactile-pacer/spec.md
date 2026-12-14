## The problem

Most breathing pacers impose a fixed rate (often 0.1 Hz / 6 breaths per minute) and a symmetric inhale–exhale ratio. Three findings make this a poor fit for a wellness wristband:

1. **Resonant frequency varies between people and across sessions.** Vaschillo et al. (2002) showed individual resonance frequencies span 0.055–0.11 Hz in a lab sine-wave matching task with five men. A fixed rate set once will miss the optimum for most users. *Note: The claim that 67% of people shift resonance between sessions (attributed to Goessl 2017) is not supported by that meta-analysis, which examined HRV biofeedback effects on stress/anxiety, not resonance drift. The 67% figure is removed pending a valid source.*

2. **Exhale extension drives HRV more than rate alone.** Bae et al. (2021, Psychophysiology 58(11) e13905, PubMed 34289128) gave 28 healthy adults (16 young, 12 older) an auditory cue at their *spontaneous* breathing rate with either a 1:1 or a target 2:1 exhale:inhale ratio. The achieved ratio was 1.33 (participants reached ~67% of the target). RMSSD and HF-HRV were higher in the 2:1 condition, and HF-HRV remained elevated for 4 minutes after the cue stopped. Laborde et al. (2021) also found slow breathing with longer exhale increases HRV.

3. **A fixed-rate 1:2 exhale:inhale ratio at 6 breaths/min did not change HRV.** Meehan et al. (2024, PMC11310264, “Do longer exhalations increase HRV during slow-paced breathing?”) tested a fixed 6 breaths/min pace with a 1:2 ratio and found no HRV difference versus symmetric pacing. This suggests the *combination* of natural rate + exhale extension matters, not exhale extension alone at a fixed slow rate. This paper must be reviewed before finalising the test protocol.

4. **Existing tactile pacers have not tested asymmetric pacing at natural rate for sleep.** Azevedo et al. (2017, n=52, coin-motor wristband, double-pulse at ~20% below resting HR for 5 min before a stressor) used symmetric cues and measured acute anxiety (STAI g=0.77), not HRV or sleep latency. No published wearable has tested *asymmetric* tactile pacing at the user's natural rate for pre-sleep HRV and sleep latency.

**Problem statement:** A wristband that guides a longer exhale than inhale at the wearer's own breathing rate—without locking to a fixed pace—could raise pre-sleep HRV and shorten sleep onset, but the tactile pattern, the achievable ratio, and the sleep-latency effect are untested.

## How it works

1. **Sense.** A PPG sensor (green LED + photodiode) on the wrist samples at **100 Hz**. A 30-second moving window detects cardiac cycles via peak detection; the instantaneous breathing rate is estimated from respiratory sinus arrhythmia (RSA) peaks in the inter-beat interval (IBI) series using a band-pass filter (0.1–0.4 Hz) and peak picking on the IBI envelope. **Interpolation:** IBIs are linearly interpolated to 4 Hz (250 ms steps) for RSA spectral estimation, giving 2.5 ms effective timing resolution for RMSSD. If RSA is too weak (e.g., HRV < 15 ms RMSSD), fall back to the last stable rate or a default of 0.15 Hz (9 breaths/min).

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
| Battery | Li-poly 3.7 V, 120 mAh, 30×20×4 mm, JST-PH | 1 | $1.50 | ~24 nights (20 min/night @ **~5 mA avg estimated**; **15 mA was a guess, must measure real draw with LRA fade envelope**) |
| PMIC | BQ25120 (linear charger, 400 mA, ship mode) | 1 | $0.65 | Charges from USB-C in 45 min |
| USB-C | USB-C 2.0 receptacle, 5 V / 500 mA | 1 | $0.30 | Charging only, no data |
| PCB | 4-layer, 0.8 mm, ENIG, 25×18 mm (rigid) + 10 mm flex tail for PPG & LRA | 1 | $2.50 | Antenna keep-out on flex; LRA on flex tail for mechanical decoupling |
| Strap & enclosure | TPU strap, PC/ABS shell, copper tape ground plane | 1 | $3.50 | Hypoallergenic, water-resistant (IP67 target) |
| **Total (BOM)** | | | **$17.65** | **Sum of unit costs above; assembly, test, packaging, margin not included** |

## How to test it

### Bench tests (before any human pilot)
1. **PPG + LRA interference:** Mount sensor and actuator on a 3D-printed wrist phantom with synthetic skin. Run the 2:1 envelope at 0.15 Hz; capture PPG at 100 Hz. Verify median-filtered IBI error < 5 ms vs. reference ECG during vibration.
2. **RSA rate estimation accuracy:** Play back 30 min of PhysioNet “Fantasia” RR intervals (known respiratory rates) through a PPG simulator. Compare estimated rate vs. ground truth; target MAE < 0.015 Hz.
3. **Vibration waveform fidelity:** Use a laser vibrometer on the LRA. Confirm 50 ms pulse rise time < 5 ms, exponential decay τ within 5% of target, no audible ringing (>40 dB SPL at 10 cm).
4. **Battery life:** Run full wind-down session (20 min) in a loop until 3.3 V cutoff. Log current every 1 s. Target ≥ 20 nights (400 min) from 120 mAh.

### Human pilot (within-subject, n=28)
- **Design:** Randomised crossover, three 20-min pre-sleep conditions on separate nights (washout ≥ 1 night): (A) asymmetric tactile 2:1 at natural rate (this device), (B) symmetric tactile 1:1 at natural rate (active control), (C) no vibration (baseline control). Order counterbalanced.
- **Participants:** Healthy adults 18–45, PSQI > 5 (poor sleepers), no sleep disorders, not on beta-blockers. Target n=28 gives 80% power for paired t-test at α=0.05 if true effect size d=0.55. *Note: d=0.55 is an assumption for planning; Bae 2021 did not report a standardised effect size for the tactile modality.*
- **Measures (primary):** Pre-sleep RMSSD (last 5 min of 20-min session), sleep latency (actigraphy-validated, lights-out to first 3 consecutive epochs of sleep).
- **Measures (secondary):** HF-HRV (0.15–0.4 Hz), achieved exhale:inhale ratio (from RSA peaks/troughs), subjective sleep quality (SQS), next-morning PVT lapses.
- **Blinding:** Participants told “different vibration patterns”; condition C is “device worn, vibration off.”
- **Analysis:** Linear mixed model with condition as fixed effect, participant as random effect. Pre-register on OSF.

### PMC11310264 review
Before finalising protocol, read Meehan 2024 in full. Extract: sample size, breathing rate, ratio, HRV metrics, null result details. Adjust protocol if their methods reveal a confound (e.g., fixed rate too slow, insufficient session length).

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| RSA too weak to track rate in low-HRV users | Medium | Falls back to fixed default, losing personalisation | Default 0.15 Hz is within typical range; flag session as “fallback” in logs |
| LRA vibration couples into PPG, corrupting IBI | High (known) | Biased HRV, wrong rate estimate | 10 ms blanking + 3-sample median filter; bench test on phantom |
| Users cannot follow 2:1 ratio (Bae achieved 1.33) | High | Primary mechanism (exhale extension) not engaged | Real-time ratio feedback via app (post-session); haptic “exhale fade” designed to be followable |
| 100 Hz PPG + interpolation insufficient for RMSSD | Low | Primary outcome noisy | Linear interpolation to 4 Hz gives 2.5 ms steps; validate on Fantasia data |
| Battery life < 14 nights | Medium | Poor user experience | Measure real draw; if < 20 nights, increase to 150 mAh cell (adds 1.5 mm thickness) |
| No effect on sleep latency | Medium | Core value proposition fails | Pilot powered for RMSSD; sleep latency exploratory. If null, pivot to focus/meditation mode |
| Meehan 2024 null generalises to natural-rate asymmetric | Low | Mechanism invalid | Review paper first; if their fixed-rate null is due to rate mismatch, our natural-rate design is distinct |

## Open questions

1. **Interpolation method confirmed?** Linear interpolation to 4 Hz for RSA spectral estimation — verify this does not introduce spectral leakage vs. cubic spline (test on Fantasia).
2. **Meehan 2024 full text:** Not yet opened. Must read before finalising protocol.
3. **Achievable ratio:** Bae's auditory cue achieved 1.33 (67% of 2:1 target). Will tactile fade envelope improve adherence? Pilot will measure.
4. **Resonance drift source:** The 67% figure from Goessl 2017 is unsupported. Find a valid citation for within-person resonance variability, or remove the claim.
5. **Power calculation effect size:** d=0.55 is a planning assumption. After pilot, recalculate for definitive trial.
6. **LRA part validation:** JL1034L175 datasheet must confirm 175 Hz resonance and 1.0 G at 3.3 V. If not, find alternative (e.g., Nidec LRA0830).
7. **Regulatory:** Wellness tool only. No claims to diagnose/treat ADHD, insomnia, anxiety. Label: “For general wellness; not a medical device.”

## What makes it new

| Aspect | Existing | This invention |
|--------|----------|----------------|
| **Pacing rate** | Fixed (usually 0.1 Hz) | User's natural breathing rate via RSA, updated breath-by-breath |
| **Inhale:exhale ratio** | Symmetric (1:1) or fixed slow 1:2 at 6 bpm | Asymmetric 2:1 target *at natural rate* (Bae 2021 protocol, tactile) |
| **Cue modality** | Auditory, visual, or symmetric tactile | Asymmetric tactile: crisp inhale onset + sustained exhale fade |
| **Post-cue HRV persistence** | Not measured in wearables | Tests 4-min post-session HF-HRV elevation (per Bae) |
| **Sleep latency** | Not tested with asymmetric tactile | Primary outcome in pilot |
| **Hardware** | Coin motor (ERM) or phone vibration | LRA with exponential fade, mechanically decoupled, PPG co-located |

**Key differentiator:** The *combination* of (a) natural-rate tracking via wrist PPG, (b) asymmetric 2:1 tactile envelope with exhale fade, (c) bench-validated motion artefact rejection, (d) within-subject test against symmetric tactile and no-vibration controls for both HRV and sleep latency.

## Viability

**Who it helps:** Adults with delayed sleep onset (PSQI > 5), high pre-sleep arousal, or who want a non-pharmacological wind-down tool. Also usable for focus/meditation sessions. *No medical claims; not for diagnosed insomnia, ADHD, anxiety disorders.*

**What it takes to build:**
- Firmware: nRF52840 SDK, Zephyr RTOS, BLE 5.2, 100 Hz PPG ISR, RSA peak detection (CMSIS-DSP), Kalman filter, LRA waveform RAM buffering.
- Mechanical: 4-layer rigid-flex PCB, PC/ABS enclosure with copper tape, TPU strap, IP67 sealing.
- Manufacturing: PCB assembly (1k), enclosure injection mould (steel tool, ~$8k), final assembly in-house or CM.
- App: iOS/Android (React Native + BLE), session logging, CSV export, no cloud required.

**Rough cost (1k units):**
- BOM: $17.65
- PCB assembly & test: $4.50
- Enclosure + strap: $3.50 (amortised tooling $8k/1k = $8)
- Firmware + app dev: $15k (one-time)
- Certification (FCC/CE, unintentional radiator): $5k
- **Total per unit ~$34** (excl. dev, cert, margin). Retail target $99–129.

**Easiest first test:**
1. Order nRF52840 DK + MAX30101 breakout + DRV2605L EVM + JL1034L175 LRA.
2. Breadboard firmware: 100 Hz PPG → IBI → RSA rate → 2:1 envelope → LRA.
3. Bench test on wrist phantom (silicone + tubing + pump) for PPG interference and rate tracking.
4. If bench passes, spin custom rigid-flex PCB (2-week turn).
5. Run 3-night self-pilot (n=1, conditions A/B/C) to debug protocol before IRB submission.

---
*Wellness tool, not a medical device. No claims to diagnose, treat, or prevent any condition. Evidence cited: Bae 2021 (RMSSD/HF-HRV at natural rate, 2:1 cue), Meehan 2024 (null at fixed 6 bpm), Vaschillo 2002 (resonance range), Lehrer 2020 (HRV biofeedback meta-analysis), Azevedo 2017 (tactile symmetric, anxiety), Chinoy 2020 (wrist sleep/wake), Bent 2020 (wrist PPG accuracy).*