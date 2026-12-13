## The problem

Many people want a simple, non-screen way to practice breathing patterns that research links to higher high-frequency heart-rate variability (HF-HRV) and lower self-reported anxiety. Existing haptic breathing guides either:
- Use a fixed vibration rate (ignoring that individual resonance frequency varies 0.055–0.11 Hz [Vaschillo 2002, n=5 sine-wave matching] and shifts in ~67% of people between sessions [Capdevila 2021, n=21, 66.7% shifted ≥0.5 bpm])
- Require a phone screen for visual pacing
- Claim personalized ratio adjustment from short-term wrist RMSSD, which is unreliable and showed no benefit in controlled test [Suminska 2026]
- Cannot verify the user is actually following the cued inhale/exhale ratio because wrist accelerometry does not measure respiratory phase [Nayak 2024; Estrada 2015]

A wrist-worn band that cues a configurable exhale:inhale ratio, optionally verifies adherence with a second respiratory sensor, and makes no medical claims would fill this gap.

## How it works

1. **Cueing**: The band emits a distinct haptic pattern at the wrist to mark each phase change:
   - **Inhale start**: single short pulse (≈50 ms, 180 Hz)
   - **Exhale start**: two short pulses separated by 80 ms (same amplitude)
   This "one pulse per phase change" design is easier to discriminate at the wrist than double-vs-single taps for each phase.

2. **Ratio and rate**: Default pattern is **inhale 4 seconds : exhale 6 seconds** (exhale:inhale = 1.5, total 10 s, 6 breaths/min). This 4:6 inhale:exhale ratio is the starting point because:
   - Bae 2021 (n=28) tested a 2:1 exhale:inhale target (achieved 1.33) at natural rate and found increased RMSSD and HF-HRV vs 1:1, with HF-HRV elevated 4 min post-block
   - Van Diest 2014 (n=30) used I:E 3:7 (inhale 3 s, exhale 7 s, exhale:inhale = 2.33) and raised HF
   - Meehan & Shaffer 2024 (n=42) found no difference between 1:2 and 1:1 exhale:inhale
   - 4:6 inhale:exhale (exhale 1.5× inhale) is a conservative, tolerable starting ratio; users can adjust exhale:inhale from 1:1 to 3:1 in 0.25 steps and total cycle 8–14 s (4.3–7.5 breaths/min)

3. **Optional adherence sensing**: The band alone cannot measure respiratory phase. Two optional add-ons:
   - **Chest piezoelectric belt** (thin PVDF film, 30 mm × 10 mm, wired to band via 3.5 mm TRRS or BLE) — detects chest expansion/contraction, timestamps inhale/exhale transitions
   - **Phone-on-chest mode**: User places phone on sternum; phone IMU streams roll/pitch to band via BLE; band runs a lightweight peak-detection filter (0.05–0.5 Hz bandpass, adaptive threshold) to mark phase changes
   If neither is connected, the band runs open-loop (cues only) and logs "cued" sessions.

4. **Progress feedback**: When adherence sensing is active, the band computes **ratio achievement** = (actual exhale duration / actual inhale duration) ÷ (target exhale / target inhale) per breath. After 5 consecutive breaths within ±15% of target ratio, a soft green LED glow (500 ms, 2 mA) fires once. No streak counters, no scores.

5. **Companion app (optional)**: Bluetooth LE connection to iOS/Android. Shows:
   - Session timeline: cued vs actual phase markers (if sensing active)
   - Ratio achievement per breath (line at 1.0 = target)
   - Session-length HRV (RMSSD from phone PPG or external ECG) — displayed only as "session RMSSD", no interpretation
   - Manual ratio adjustment slider (exhale:inhale 1.0–3.0, cycle 8–14 s)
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
| Haptic actuator | LRA (linear resonant actuator), 180 Hz resonant, 10 mm × 3.4 mm (e.g., Nidec NLV02H — verify datasheet for 180 Hz resonance and 10×3.4 mm) | 1 | Driven by DRV2605L haptic driver |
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
- **Population**: Healthy adults 18–45, no respiratory or cardiac conditions, not on beta-blockers.
- **Conditions**: (A) Band only (open-loop, default 4:6 inhale:exhale), (B) Band + chest belt (closed-loop), (C) Sham — band vibrates at fixed 0.25 Hz (4 s cycle) with no phase distinction.
- **Session**: 5 min, seated, evening (19–21 h). RMSSD measured **immediately before and immediately after** each session via phone PPG (validated against ECG at rest [Schafer 2013 — PPG agrees with ECG at rest but overestimates short-term variability and fails during activity/stress]).
- **Primary outcome**: Within-session RMSSD change (post − pre) for A vs C.
- **Secondary**: Ratio achievement (B only), adherence rate (% breaths within ±15%), self-rated calm (0–100 VAS) post-session.
- **Washout**: 48 h between conditions.
- **Analysis**: Linear mixed model, condition as fixed effect, subject as random effect; α = 0.05.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Wrist haptics too weak to discriminate phases | Medium | High | Bench test discrimination threshold (n=10) before pilot; offer chest belt for stronger cue |
| Phone-on-chest IMU unreliable across body types | High | Medium | Validate on 5 diverse volunteers; fall back to open-loop if F1 < 0.85 |
| Users confuse inhale/exhale cues | Low | Medium | Distinct single vs double pulse; app shows legend; first session includes 30 s tutorial |
| PPG RMSSD invalid during/after movement | High | High | Instruct seated stillness; discard sessions with motion artifact (IMU threshold) |
| Schafer 2013: PPG overestimates variability at rest | Medium | Medium | Report RMSSD as "PPG-derived", not ECG-equivalent; no clinical claims |
| Nidec NLV02H specs unverified | Low | Medium | Order samples, measure resonance frequency and dimensions before PCB layout |
| No medical benefit proven | — | — | Wellness positioning only; no diagnosis/treatment claims |

## Open questions

1. **Cue salience**: Is 50 ms / 180 Hz single vs double pulse discriminable at wrist for >90% of users? Test with 10 naive users before pilot.
2. **Chest belt attachment**: Snap-on elastic strap vs adhesive patch — which stays put during 5 min seated breathing?
3. **Phone-on-chest filter**: Adaptive threshold parameters (0.05–0.5 Hz bandpass, peak prominence) need tuning on real data; collect 5 volunteers' data first.
4. **Default ratio generalizability**: 4:6 inhale:exhale (6 breaths/min) is conservative. Should default be personalized by height/sex (taller → slower resonance)?
5. **Long-term adherence**: Does the gentle glow sustain use beyond 2 weeks? Needs 4-week field test.
6. **ADHD subgroup**: Pilot excludes ADHD; separate pilot needed if targeting focus/calm for ADHD (Doppel 2024: n=110, 8 weeks, HR-linked vibration vs fixed-rate comparator; reported focus/anxiety benefits but vibration was cardiac-synchronous, not breathing-cued).

## What makes it new

- **Ratio-first, not rate-first**: Cues exhale:inhale ratio (default 1.5:1 exhale:inhale) at user-chosen total cycle (8–14 s), not a fixed breaths-per-minute. Matches Bae 2021 (ratio matters) and Van Diest 2014 (long exhale raises HF).
- **No auto-tuning from noisy wrist HRV**: Drops the unreliable "personalized resonance" claim [Suminska 2026; Capdevila 2021 shows resonance shifts 67% between sessions].
- **Optional verification, not mandatory**: Chest belt or phone-on-chest adds adherence data; band works open-loop if user prefers simplicity.
- **Progress signal is binary and sparse**: One glow after 5 good breaths — no streaks, scores, or gamification.
- **Wellness positioning with honest citations**: Every claim names the study, n, and limitation.

## Viability

**Who it helps**: Adults seeking a screen-free tool to practice extended-exhale breathing for calm, focus, or sleep onset. Not a medical device; no ADHD, anxiety, or insomnia claims.

**What it takes to build**:
- Firmware: ~8 weeks (Zephyr RTOS, BLE GATT, haptic waveforms, peak detection for phone IMU)
- Hardware: 2 PCB spins (4–6 weeks each), enclosure mold (6 weeks), chest belt prototype (3 weeks)
- App: 6 weeks (React Native, BLE, SQLite, charts)
- Pilot: 8 weeks (recruitment, 3-session crossover, analysis)

**Rough cost (1k units)**:
- BOM: $18–22 (MCU $6, LRA $3, driver $1.5, IMU $1.5, battery $2, PMIC $1, connectors $2, enclosure $3, strap $1, PCB/assembly $2)
- Chest belt (optional): $8–12 (PVDF $3, cable $1, strap $1, gain board $2, connector $1)
- Tooling (mold + test fixtures): $12k–18k amortized
- Firmware/app dev: $60k–90k (contract)
- Pilot: $15k–20k (incentives, PPG validation, stats)

**Easiest first test**: Breadboard nRF52840 + DRV2605L + LRA (any 180 Hz coin motor). Firmware: output single pulse (50 ms) / double pulse (50+80+50 ms) on button press. Recruit 5 colleagues; ask "which was inhale, which exhale?" after 10 random cues. Target: ≥4/5 correct. If failed, iterate waveform (amplitude, frequency, gap) before PCB.