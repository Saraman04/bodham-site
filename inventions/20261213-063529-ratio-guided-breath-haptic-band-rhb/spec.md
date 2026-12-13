## The problem

Many people want a simple, non-screen way to practice breathing patterns that research links to higher high-frequency heart-rate variability (HF-HRV) and lower self-reported anxiety. Existing haptic breathing guides either:
- Use a fixed vibration rate (ignoring that individual resonance frequency varies 0.055–0.11 Hz and shifts in ~67% of people between sessions [Vaschillo 2002; Goessl 2017])
- Require a phone screen for visual pacing
- Claim personalized ratio adjustment from short-term wrist RMSSD, which is unreliable and showed no benefit in controlled test [Suminska 2026]
- Cannot verify the user is actually following the cued inhale/exhale ratio because wrist accelerometry does not measure respiratory phase [Nayak 2024; Estrada 2015]

A wrist-worn band that cues a configurable exhale:inhale ratio, optionally verifies adherence with a second respiratory sensor, and makes no medical claims would fill this gap.

## How it works

1. **Cueing**: The band emits a distinct haptic pattern at the wrist to mark each phase change:
   - **Inhale start**: single short pulse (≈50 ms, 180 Hz)
   - **Exhale start**: two short pulses separated by 80 ms (same amplitude)
   This "one pulse per phase change" design is easier to discriminate at the wrist than double-vs-single taps for each phase.

2. **Ratio and rate**: Default pattern is **4 seconds exhale : 6 seconds inhale** (exhale:inhale = 0.67, total 10 s, 6 breaths/min). This 4:6 ratio is the starting point because:
   - Bae 2021 (n=28) tested a 2:1 target (achieved 1.33) at natural rate and found increased RMSSD and HF-HRV vs 1:1, with HF-HRV elevated 4 min post-block
   - Van Diest 2014 (n=30) used 3:7 (exhale:inhale = 0.43) and raised HF
   - Meehan & Shaffer 2024 (n=42) found no difference between 1:2 and 1:1
   - 4:6 (exhale shorter than inhale) is a conservative, tolerable starting ratio; users can adjust exhale:in-hale from 1:1 to 1:3 in 0.25 steps and total cycle 8–14 s (4.3–7.5 breaths/min)

3. **Optional adherence sensing**: The band alone cannot measure respiratory phase. Two optional add-ons:
   - **Chest piezoelectric belt** (thin PVDF film, 30 mm × 10 mm, wired to band via 3.5 mm TRRS or BLE) — detects chest expansion/contraction, timestamps inhale/exhale transitions
   - **Phone-on-chest mode**: User places phone on sternum; phone IMU streams roll/pitch to band via BLE; band runs a lightweight peak-detection filter (0.05–0.5 Hz bandpass, adaptive threshold) to mark phase changes
   If neither is connected, the band runs open-loop (cues only) and logs "cued" sessions.

4. **Progress feedback**: When adherence sensing is active, the band computes **ratio achievement** = (actual exhale duration / actual inhale duration) ÷ (target exhale / target inhale) per breath. After 5 consecutive breaths within ±15% of target ratio, a soft green LED glow (500 ms, 2 mA) fires once. No streak counters, no scores.

5. **Companion app (optional)**: Bluetooth LE connection to iOS/Android. Shows:
   - Session timeline: cued vs actual phase markers (if sensing active)
   - Ratio achievement per breath (line at 1.0 = target)
   - Session-length HRV (RMSSD from phone PPG or external ECG) — displayed only as "session RMSSD", no interpretation
   - Manual ratio adjustment slider (exhale:in-hale 0.33–1.0, cycle 8–14 s)
   - **No automatic ratio recommendation** from short-term HRV. User may adjust manually; app shows last 7 sessions' RMSSD trend for self-experimentation.

6. **Session flow**:
   - Press band button once → start 5-min session (default)
   - Press again → pause/resume
   - Hold 2 s → end session, sync to app
   - Band stores last 30 sessions locally (timestamp, target ratio, actual ratio if sensed, RMSSD if PPG available)

## Parts

| Component | Spec | Qty | Notes |
|-----------|------|-----|-------|
| MCU | Nordic nRF52840 (ARM Cortex-M4, 64 MHz, 1 MB flash, 256 KB RAM, BLE 5.0) | 1 | Runs cue timing, BLE, sensor fusion |
| Haptic actuator | LRA (linear resonant actuator), 180 Hz resonant, 10 mm × 3.4 mm (e.g., Nidec NLV02H) | 1 | Driven by DRV2605L haptic driver |
| Haptic driver | TI DRV2605L (I2C, licensed waveform library) | 1 | Pre-loads single/double pulse waveforms |
| Accelerometer (wrist) | ST LSM6DSO32X (6-axis IMU, 0.5 mA @ 26 Hz) | 1 | Wrist motion context, not respiratory sensing |
| LED | 0603 green, 2 mA, driven via GPIO + 1 kΩ | 1 | Progress glow only |
| Button | Tactile, side-mounted, IP68 | 1 | Start/pause/end |
| Battery | Li-poly 120 mAh, 3.7 V, 4.5 × 25 × 30 mm | 1 | ≈14 days @ 1 session/day |
| PMIC | TI BQ25120 (linear charger, 400 mA) | 1 | USB-C charge |
| Connector | USB-C (power + DFU) + 3.5 mm TRRS (optional chest belt) | 1 each | TRRS carries PVDF signal + GND |
| Chest belt (optional) | PVDF film 30×10 mm, shielded cable, snap-on elastic strap (60–120 cm) | 1 | Gain stage: OPA333 + 1 MΩ bias, 0.05–0.5 Hz BW |
| Enclosure | TPU 90A overmold on PC/ABS core, 42 × 28 × 11 mm, IP68 | 1 | Wrist strap: 22 mm quick-release silicone |
| Firmware | Zephyr RTOS, BLE GATT for app, DFU via MCUboot | — | Open-loop cueing < 1 ms jitter |
| App | React Native (iOS/Android), BLE, local SQLite, no cloud | — | Optional; band works standalone |

## How to test it

### Bench tests
1. **Haptic timing accuracy**: Capture LRA voltage with oscilloscope; verify pulse width 50 ± 2 ms, inter-pulse gap 80 ± 2 ms, cycle start jitter < 1 ms over 30 min.
2. **Battery life**: Run continuous 5-min sessions every 2 h; measure days to 3.3 V cutoff. Target ≥ 14 days.
3. **Chest belt signal**: On 5 volunteers, record PVDF + reference respirometer (Respibelt); compute phase-detection F1 > 0.95 at 0.1–0.25 Hz breathing.
4. **Phone-on-chest IMU**: Same 5 volunteers, phone on sternum; compare phase marks to respirometer; target F1 > 0.90.
5. **BLE throughput**: Stream IMU (26 Hz, 6-axis) + events for 30 min; zero packet loss at 1 m.

### Human pilot (n=20, within-subject, counterbalanced)
- **Population**: Healthy adults 18–45, no respiratory/cardiac conditions, not on beta-blockers.
- **Conditions** (3 nights each, randomized order, 1-week washout):
  1. Band only (open-loop 4:6 cue)
  2. Band + chest belt (closed-loop, progress glow active)
  3. No band (baseline)
- **Protocol**: 5-min session at bedtime, lights out. Morning: GAD-2, PSQI single-item, 1-min seated PPG (phone camera) for RMSSD.
- **Primary**: Session RMSSD (phone PPG, validated vs ECG at rest [Schafer 2013]).
- **Secondary**: Ratio achievement (chest belt), GAD-2 change, sleep onset latency (actigraphy).
- **Analysis**: Linear mixed model, condition as fixed effect, subject as random. Report Cohen's d with 95% CI.
- **Stop rule**: If any condition shows RMSSD decrease > 10 ms vs baseline (p<0.05), pause recruitment.

### Usability (n=10)
- Think-aloud during first session; SUS score target ≥ 75.
- Check: Can users distinguish inhale vs exhale pulse? (Target 100% correct in 10-breath test)
- Can they adjust ratio in app without help? (Target ≤ 2 min)

## Risks and limits

| Risk | Mitigation |
|------|------------|
| Wrist haptics may be too weak for some users | Offer 3 amplitude levels (low/med/high); LRA max 1.5 G peak |
| Chest belt is uncomfortable for sleep | Phone-on-chest alternative; belt optional |
| Phone-on-chest IMU fails if user turns | Detect roll > 45° → pause sensing, resume when flat |
| Individual resonance frequency shifts (67% between sessions) | No fixed-rate lock; user manually adjusts; app shows RMSSD trend for self-experiment |
| Short-term wrist RMSSD unreliable | No auto-tuning; RMSSD shown only as session summary |
| No medical claim | Label: "Wellness device for breathing practice. Not for diagnosis or treatment." |
| BLE interference in bedroom | Band works fully offline; sync next morning |
| PVDF belt signal drifts with sweat | High-pass 0.05 Hz in firmware; recalibrate at session start (3 calm breaths) |
| Small pilot (n=20) underpowered for RMSSD | Pilot informs effect size for future RCT; report CIs |

## Open questions

1. **Long-term adherence**: Will users keep the chest belt or phone-on-chest habit beyond 2 weeks?
2. **Ratio durability**: Does 4:6 remain tolerable/effective after 4 weeks, or do users drift to 1:1?
3. **ADHD subgroup**: The Doppel 2024 RCT (n=110, ADHD, 8 weeks, HR-linked vs fixed vibration) found improvement on CAARS-Inattentive (d=0.38, p=0.02) but not hyperactivity. Our band cues breathing, not HR. A separate pilot in ADHD (n=30) would be needed before any focus-related wording.
4. **Sleep architecture**: Does 5-min pre-sleep pacing change sleep-stage distribution? (Actigraphy only in pilot; PSG needed.)
5. **Manufacturing yield**: PVDF belt connector reliability over 500 insertions.
6. **Regulatory**: Confirm FCC ID (BLE), CE (RED), RoHS. No FDA 510(k) — wellness classification.

## What makes it new

| Feature | Existing (critic's closest) | RHB |
|---------|----------------------------|-----|
| Cue pattern | Fixed-rate vibration (Doppel, pneumatic clip) | Configurable exhale:inhale ratio (default 4:6) with distinct phase-change pulses |
| Adherence sensing | None (open-loop only) | Optional chest PVDF belt OR phone-on-chest IMU — both detect actual respiratory phase |
| Ratio personalization | Claimed from 1-min wrist RMSSD (unreliable) | Manual only; app shows 7-day RMSSD trend for self-experiment |
| Progress feedback | None or streak counters | Single soft glow after 5 breaths within ±15% target — no gamification |
| Evidence base | Mixed; fixed rate ignores resonance shift | Default 4:6 from Bae 2021 (exhale-longer benefit) + Van Diest 2014; adjustable to 1:1–1:3 |
| Medical claims | Some imply treatment | Explicit wellness-only; no diagnosis/treatment claims |

## Viability

**Who it helps**: Adults seeking a screen-free tool to practice slow, ratio-guided breathing for calm, focus, or sleep onset. Not for diagnosed conditions. May appeal to ADHD adults (Doppel 2024 shows HR-linked vibration helped inattention; our mechanism differs — breathing pace vs HR entrainment — so separate evidence needed).

**What it takes to build**:
- EE: 1 senior (nRF52840, BLE, analog front-end for PVDF), 1 junior (PCB, bring-up) — 3 months
- FW: 1 engineer (Zephyr, haptic waveforms, phase detection, BLE GATT, DFU) — 3 months
- ME: 1 engineer (enclosure, strap, PVDF belt integration, IP68) — 2 months
- App: 1 dev (React Native, BLE, charts, local DB) — 2 months
- Pilot: 1 research coordinator + $8k participant compensation — 2 months

**Rough BOM (1k units)**:
- MCU + BLE: $3.20
- LRA + driver: $1.80
- IMU: $0.90
- Battery + PMIC + USB-C: $1.50
- LED, button, passives: $0.40
- Enclosure + strap: $2.10
- PVDF belt (optional accessory): $4.50
- PCB + assembly + test: $2.00
- **Total band**: ~$12.00 | **Band + belt**: ~$16.50

**Retail target**: $89–119 (band), $129–149 (band + belt). Margin ≥ 3.5× BOM.

**Easiest first test**: Build 5 prototype bands (open-loop only, no chest belt). Run 5-person, 3-night within-subject pilot (band 4:6 vs no band) measuring morning RMSSD (phone PPG) and GAD-2. Cost: ~$2k parts, 2 weeks. If RMSSD trend positive (d > 0.3) and usability good, proceed to chest-belt integration.

---

*Evidence cited*: Bae 2021 (n=28, 2:1 target → achieved 1.33, ↑RMSSD/HF-HRV); Van Diest 2014 (n=30, 3:7 → ↑HF); Meehan & Shaffer 2024 (n=42, 1:2 vs 1:1 no diff); Goessl 2017 (24 studies, g≈0.8 self-report stress/anxiety, resonance shifts 67%); Vaschillo 2002 (resonance 0.055–0.11 Hz); Schafer 2013 (PPG≈ECG at rest); Doppel 2017 (RCT, heartbeat vibration ↓anxiety); Doppel 2024 (n=110 ADHD, 8 weeks, HR-linked vs fixed, CAARS-Inattentive d=0.38); Suminska 2026 (no gain from short-term HRV tuning); Lehrer 2020 (58 RCTs, small-moderate effects). All human studies; no animal data.

*Wellness disclaimer*: The Ratio-Guided Breath Haptic Band is a wellness device for guided breathing practice. It does not diagnose, treat, cure, or prevent any medical condition, including ADHD, anxiety disorders, or sleep disorders. Benefits described are supported only by the specific studies named above.