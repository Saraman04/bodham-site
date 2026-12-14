## The problem

Most breathing pacers impose a fixed rate (often 0.1 Hz / 6 breaths per minute) and a symmetric inhale–exhale ratio. Two findings make this a poor fit for a wellness wristband:

1. **Resonant frequency varies between people and across sessions.** Vaschillo et al. (2002) showed individual resonance frequencies span 0.055–0.11 Hz in a lab sine-wave matching task. Goessl, Curtiss & Hofmann (2017) noted that 67% of people shift their resonance frequency between sessions, so a single fixed rate set once will miss the optimum for most users.

2. **Exhale extension drives HRV more than rate alone.** Bae et al. (2021, Psychophysiology 58(11) e13905, PubMed 34289128) gave 28 healthy adults (16 young, 12 older) an auditory cue at their *spontaneous* breathing rate with either a 1:1 or a target 2:1 exhale:inhale ratio. The achieved ratio was 1.33 (participants reached ~67% of the target). RMSSD and HF-HRV were higher in the 2:1 condition, and HF-HRV remained elevated for 4 minutes after the cue stopped. Laborde et al. (2021) also found slow breathing with longer exhale increases HRV.

A 2024 study (PMC11310264, “Do longer exhalations increase HRV during slow-paced breathing?”) must be reviewed before finalising the test protocol.

Existing tactile pacers (e.g., Azevedo 2017, n=52, coin-motor wristband, double-pulse at ~20% below resting HR for 5 min before a stressor) used symmetric cues and measured acute anxiety (STAI g=0.77), not HRV or sleep. No published wearable has tested *asymmetric* tactile pacing at the user's natural rate for pre-sleep HRV and sleep latency.

**Problem statement:** A wristband that guides a longer exhale than inhale at the wearer's own breathing rate—without locking to a fixed pace—could raise pre-sleep HRV and shorten sleep onset, but the tactile pattern, the achievable ratio, and the sleep-latency effect are untested.

## How it works

1. **Sense.** A PPG sensor (green LED + photodiode) on the wrist samples at 25 Hz. A 30-second moving window detects cardiac cycles; the instantaneous breathing rate is estimated from respiratory sinus arrhythmia (RSA) peaks in the inter-beat interval series. If RSA is too weak (e.g., HRV < 15 ms RMSSD), fall back to the last stable rate or a default of 0.15 Hz (9 breaths/min).

2. **Compute.** Let *T* = 1 / estimated breathing frequency (seconds per breath). Target inhale duration = *T* / 3; target exhale duration = 2 * *T* / 3 (target 2:1 ratio). The device does **not** force the user to match this instantly; it offers a tactile envelope the user can follow.

3. **Actuate — asymmetric vibration envelope:**
   - **Inhale onset:** A crisp 50 ms square-wave pulse from a linear resonant actuator (LRA) at 175 Hz, amplitude 1.0 G (peak). This marks “start inhale now.”
   - **Inhale sustain:** Zero vibration for the next (*T*/3 − 50 ms).
   - **Exhale onset:** A second 50 ms pulse at 0.8 G, marking “switch to exhale.”
   - **Exhale fade:** A continuous sinusoidal vibration at 175 Hz whose amplitude decays exponentially from 0.8 G to 0.1 G over the target exhale duration (2*T*/3). The decay time constant τ = (2*T*/3) / ln(8) so the vibration is barely perceptible at the end of exhale.
   - **Inter-breath gap:** Zero vibration until the next inhale onset.

4. **Adapt.** After each breath, the measured inhale/exhale times (from the next RSA peak and trough) update a Kalman filter that smooths the rate estimate. The target ratio stays 2:1; the absolute durations follow the user.

5. **Session modes:**
   - **Wind-down (pre-sleep):** 20 minutes, lights out, phone outside room. Vibration only—no screen, no audio.
   - **Focus/meditation:** 10–30 minutes, eyes open or closed. Optional haptic “attention anchor” pulse every 5 minutes.

## Parts

| Component | Specification | Qty | Unit cost (USD, 1k vol) | Notes |
|-----------|---------------|-----|------------------------|-------|
| MCU | nRF52840 (ARM Cortex-M4, 64 MHz, BLE 5.2, 1 MB flash, 256 kB RAM) | 1 | $3.80 | Runs PPG acquisition, RSA estimation, haptic waveform generation, BLE | 
| PPG AFE | MAX30102 (green LED 530 nm, IR LED 880 nm, 18-bit ADC, I²C) | 1 | $1.90 | 25 Hz sample rate, 2× LEDs, ambient light rejection |
| Haptic actuator | LRA, 175 Hz resonant, 10×3.4 mm (e.g., Jinlong JL1034L175) | 1 | $2.10 | Crisp onset, low latency (<5 ms), drives exponential fade via PWM |
| Haptic driver | DRV2605L (ERM/LRA driver, I²C, licensed waveform library) | 1 | $1.20 | Generates 50 ms pulses + exponential envelope from RAM |
| Battery | Li-poly 3.7 V, 120 mAh, 30×20×4 mm, JST-PH | 1 | $1.50 | ~14 nights (20 min/night @ 15 mA avg) |
| PMIC | BQ25120 (linear charger, 400 mA, ship mode) | 1 | $0.65 | Charges from USB-C in 45 min |
| USB-C | USB-C 2.0 receptacle, 5 V / 500 mA | 1 | $0.30 | Charging only, no data |
| PCB | 4-layer, 0.8 mm, ENIG, 25×18 mm (rigid) + 10 mm flex tail for PPG | 1 | $2.20 | Antenna keep-out on flex |
| Strap | Hypoallergenic TPU, 22 mm lug width, quick-release pins | 1 | $1.80 | Breathable channels, fits 140–210 mm wrist |
| Enclosure | Zinc-alloy die-cast, PVD coated, IP68, 38×28×9 mm | 1 | $3.50 | Acts as ground plane for BLE |
| Assembly & test | SMT + final firmware flash + 30 s PPG/haptic self-test | 1 | $2.00 | |
| **Total BOM + assembly** | | | **~$21.00** | Excludes packaging, logistics, firmware dev, certification |

**Firmware footprint:** ~180 kB flash (SoftDevice + app), 40 kB RAM. OTA updates via BLE.

## How to test it

### 1. Bench validation (n=0, engineering)
- **PPG→RSA accuracy:** Replay 30 min of simultaneous ECG+respiration data (from PhysioNet “Respiratory Sinus Arrhythmia” dataset) through the MAX30102 on a test jig. Compare estimated breath rate vs. ground-truth respiration belt. Target: median absolute error < 0.5 breaths/min.
- **Haptic waveform fidelity:** Drive the LRA with the DRV2605L; capture acceleration on a laser vibrometer. Verify 50 ms pulse rise time < 5 ms, exponential decay τ within 5% of target.
- **Battery life:** Run wind-down mode continuously at 0.15 Hz; measure discharge to 3.3 V cutoff. Target ≥ 14 sessions (20 min each).

### 2. Pilot within-subject study (n=24 healthy adults, 18–45 y)
**Design:** Randomised, counterbalanced, crossover. Three nights per condition, 1-week washout.
- **Condition A (Exhale-Extended):** Asymmetric envelope as above, target 2:1 ratio at spontaneous rate.
- **Condition B (Symmetric control):** Identical inhale pulse + exhale pulse, but equal durations (1:1 ratio) at same spontaneous rate.
- **Condition C (Sham):** Single 50 ms pulse at breath onset only (no sustained fade), same rate.

**Procedure per night:**
1. 21:00 — participant showers, no caffeine/alcohol after 16:00.
2. 21:30 — wristband donned, lights out, phone outside room.
3. 21:30–21:50 — 20 min paced session (or sham).
4. 21:50 — session ends; wristband continues recording PPG (no vibration) for 30 min or until sleep onset.
5. Sleep measured by wrist actigraphy (validated algorithm, e.g., Sadeh) + morning sleep diary.

**Primary outcomes:**
- Pre-sleep HRV: RMSSD and HF-HRV (ms²) averaged over the last 5 min of the 20 min session.
- Post-session persistence: HF-HRV at 4 min post-session (per Bae 2021).
- Sleep latency: minutes from lights-out (21:50) to first epoch scored as sleep by actigraphy.

**Sample size justification:** Bae 2021 reported within-subject HF-HRV increase (2:1 vs 1:1) with effect size d≈0.6. For a three-condition crossover, 24 completers gives 80% power at α=0.05 to detect d=0.55 on RMSSD. Add 20% for dropouts → recruit 30.

**Analysis:** Linear mixed models with condition as fixed effect, participant as random intercept. Pre-specify contrasts: A vs B (exhale extension), A vs C (any pacing), B vs C (symmetric pacing).

**Pre-registration:** OSF, before recruitment.

### 3. Read PMC11310264 first
Before finalising the protocol, read the 2024 paper “Do longer exhalations increase HRV during slow-paced breathing?” (PMC11310264) and adjust target ratio, session duration, or outcome measures if it shows the effect is rate-dependent or absent at spontaneous rates.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| **Achieved ratio << target** | High (Bae: 1.33 vs 2.0 target) | Core mechanism weaker than claimed | Pilot measures *actual* E:I from PPG-derived RSA; analyse as dose–response. |
| **PPG-derived RSA fails at low HRV** | Medium (stress, meds, vascular tone) | Rate estimate drifts, cue desynchronises | Fallback to last stable rate; if < 3 stable breaths, pause vibration and blink LED (user can ignore). |
| **No sleep-latency effect** | High (no prior evidence for tactile exhale extension) | Primary wellness claim unsupported | Pre-register sleep latency as exploratory; power for HRV primary. |
| **Skin irritation / discomfort** | Low (TPU, IP68, < 25 g) | Returns, bad reviews | ISO 10993-5/10 biocompatibility on final materials; 30-day wear test n=10. |
| **BLE interference / dropout** | Low | Missed OTA, no data sync | Store 7 nights locally (2 MB flash); sync on next connect. |
| **Regulatory misclassification** | Medium if claims drift | FDA/CE enforcement | Label “wellness device”; no diagnosis/treatment claims; follow FDA General Wellness guidance. |
| **Actuator fatigue** | Low (LRA rated 10⁷ cycles) | Haptic fails after ~1 year | Derate amplitude to 0.8 G; monitor drive voltage, flag in app. |

## Open questions

1. **What is the minimum effective achieved E:I ratio?** Bae reached 1.33. If users only reach 1.2, is HRV still elevated? Pilot will answer.
2. **Does the effect persist night after night?** Goessl 2017 notes resonance shifts; does the *tactile* cue entrain a stable pattern or does the user habituate?
3. **Is 20 minutes necessary?** Tsai 2015 used 20 min paced breathing for sleep; Messineo 2017 used steady sound. Could 10 min work?
4. **Does the fade envelope matter vs. a simple square-wave “exhale longer” pulse?** Azevedo 2017 used double-pulse; no one has tested exponential fade.
5. **Can the wristband detect sleep onset and auto-stop?** Actigraphy on the same MCU is feasible but adds validation burden.
6. **How does this interact with ADHD stimulant meds?** No data. Exclude current stimulant users from pilot; later observational study.
7. **PMC11310264 findings:** May change target ratio, session length, or population.

## What makes it new

| Dimension | Existing | This invention |
|-----------|----------|----------------|
| **Cue modality** | Auditory (Bae 2021), visual, symmetric tactile (Azevedo 2017) | **Asymmetric tactile**: crisp inhale onset + sustained exponential exhale fade |
| **Rate reference** | Fixed 0.1 Hz (most pacers) or metronome | **User's spontaneous rate** estimated continuously from wrist PPG (RSA) |
| **Ratio target** | 1:1 or fixed 4:6 (0.1 Hz) | **Target 2:1 at whatever rate the user breathes**; adapts breath-by-breath |
| **Post-cue persistence** | Not measured in wearables | Designed to replicate Bae's 4-min HF-HRV persistence; measured in pilot |
| **Sleep latency** | Not tested with exhale-extended pacing | Primary exploratory outcome in pre-sleep protocol |
| **Form factor** | Phone app, chest strap, bulky wrist devices | **Slim wristband (9 mm thick, < 25 g), no screen, no phone in room** |

**Not a replication of Bae 2021.** Bae used sound, healthy adults in a lab, no sleep measure, achieved ratio 1.33. This invention translates the *principle* (exhale extension at spontaneous rate) to a *tactile* wearable for *pre-sleep* use, with a *different* envelope (exponential fade) and *new* outcomes (pre-sleep HRV persistence, sleep latency).

## Viability

### Who it helps
- **Primary:** Adults (18–65) with difficulty winding down, high pre-sleep arousal, or interest in HRV biofeedback. Includes people with ADHD traits (attention regulation, emotional dysregulation) — *as a wellness support, not treatment*.
- **Secondary:** Meditators wanting a non-visual, non-auditory anchor; shift workers needing rapid down-regulation.
- **Excluded:** People with implanted cardiac devices, severe peripheral vascular disease, or current stimulant medication (pilot only).

### What it takes to build
| Phase | Duration | Key milestones | Cost (USD) |
|-------|----------|----------------|------------|
| EVT (engineering validation) | 8 weeks | 5 working prototypes, bench validation passed | $18k (parts, lab time) |
| DVT (design validation) | 6 weeks | 50 units, pilot study devices, IP68, BLE cert | $45k (tooling, cert, units) |
| Pilot study | 16 weeks | 30 recruited, 24 completers, data analysed | $60k (IRB, compensation, actigraphy, stats) |
| PVT / first production | 8 weeks | 1,000 units, packaging, app beta | $85k (BOM $21k, assembly, logistics) |
| **Total to first 1k sellable units** | **~38 weeks** | | **~$208k** |

### Rough cost
- **BOM + assembly:** ~$21/unit at 1k volume.
- **Land cost (incl. duty, freight):** ~$24/unit.
- **Target retail (wellness DTC):** $129–$149 (5.4–6.2× land).
- **Gross margin at $139:** ~83%.

### Easiest first test (do this week)
**“Breadboard exhale-fade vs. symmetric pulse”**
1. Parts: nRF52840 DK, MAX30102 breakout, DRV2605L breakout, LRA (JL1034L175), Li-poly 120 mAh.
2. Firmware: implement the asymmetric envelope (Section “How it works”) and a symmetric 1:1 square-wave control. Log PPG + actuator drive to SD card.
3. Self-test (n=1, you): 3 nights each condition, 20 min pre-sleep, actigraphy watch on other wrist. Note sleep latency (diary) and morning HRV (HRV4Training app, camera PPG).
4. Success criterion: You can follow the fade envelope without cognitive effort; the asymmetric night feels subjectively “longer exhale” vs. symmetric; no skin irritation.
5. If it passes → order EVT PCBs. If not → adjust τ, amplitude, or pulse timing.

This test costs ~$60 in parts, takes 2 evenings to solder, 6 nights to run. No IRB, no recruitment, immediate feedback on the core haptic idea.