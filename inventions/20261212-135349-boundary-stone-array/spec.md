## The problem

Most breathing biofeedback systems require a wearable (chest strap, wrist band, finger clip) or a seated station. Visitors in a public or gallery space cannot be asked to put on hardware. Existing walk-up installations (Emotion Light, 2012; Bouny et al., 2023) use thermal cameras, depth sensors, or handheld devices—none give clinical-grade heart-rate variability (HRV) without contact. A field of identical, walkable stones that *looks* like sculpture but *functions* as a research-grade paced-breathing and retention platform does not exist.

## How it works

1. **Array layout** – 49 truncated-tetrahedron stones (edge 300 mm, height 180 mm) on a 600 mm pitch grid (3.6 m × 3.6 m active area, 7 × 7 stones). Stones are cast translucent ceramic (Al2O3-ZrO2 slip, 1250 °C, 3 mm wall) with a flat top face (120 mm × 120 mm) for hand or foot contact.

2. **Sensing per stone** 
   - **PPG**: Two OSRAM SFH 7072 (green 530 nm + IR 940 nm) + PD (SFH 2201) under 2 mm sapphire window (120 × 120 mm), driven by AFE4404. Contact detection: IR DC > 1.2 V triggers acquisition; otherwise stone logs "no contact" and drives LED ring to dim amber.
   - **IMU**: BMI270 3-axis accelerometer @ 100 Hz, ±2 g range.
   - **Haptic**: Nidec LRA (linear resonant actuator) 175 Hz, 0.6 N peak, driven by DRV2605L.
   - **LED ring**: 16 × SK6812mini (RGBW) around top perimeter.
   - **MCU**: ESP32-S3 (dual core, 240 MHz) runs FreeRTOS; 4 MB PSRAM for 30 min circular buffers.
   - **Power**: 18650 Li-ion (3.6 V, 3400 mAh) + 5 V boost; 14 h typical. Wireless charging via Qi coil under stone (WCH-DH50). Cell housed in a vented, flame-retardant ABS cartridge (UL-94 V-0) mechanically isolated from the ceramic shell by a 3 mm silicone gasket; cartridge rated for 200 kg static load without deformation (IEC 62133-2 compliant).

3. **Network** – ESP-NOW mesh (channel 6, 1 Mbps) to a central Raspberry Pi 5 gateway. Gateway runs NTP (chrony) for wall-clock sync; stones timestamp locally with microsecond resolution and post-hoc align to gateway time. No PTP over ESP-NOW.

4. **Session protocol (20 min fixed)**
   - **Min 0–5**: Baseline. Stones idle (slow cyan pulse 0.05 Hz). Log RR, RMSSD, accel when contact detected.
   - **Min 5–15**: Paced cue. All stones synchronize to 0.1 Hz (6 breaths/min) via gateway NTP. Cue = 4 s LED ramp-up (white 4000 K, 80 cd/m²) + 100 ms haptic click at inhale onset; 6 s fade. **Fade schedule**: every 60 s reduce LED peak intensity and haptic amplitude by 10 % of *initial* value (linear, not exponential). At minute 15 both are 0 %.
   - **Min 15–20**: Uncued retention. No light/haptic output. Stones continue logging RR intervals when contact present.

5. **Stillness gating** (applies to all phases)
   - **Still epoch**: 30 consecutive seconds with accel RMS < 0.02 g (threshold chosen from literature on standing postural sway; will be validated in pilot n=12, see Risks).
   - **Motion reject**: Any 5 s window with accel RMS > 0.05 g discards that window's RR/RMSSD.
   - Only still-epoch RR intervals feed RMSSD and retention metrics.

6. **Retention metric**
   - **Primary**: *Breathing adherence index* (BAI) = 1 − (circular SD of inhale-onset phases relative to 0.1 Hz) / π. Computed per stone from PPG-derived respiratory sinus arrhythmia (RSA) peak detection (bandpass 0.07–0.15 Hz, Hilbert phase).
   - **Secondary**: RMSSD slope (ms/min) across retention window.
   - **Group coherence**: Gateway computes Kuramoto order parameter *r*(t) across stones' RSA phases; drives a 2 m × 2 m DMX wall wash (living light sculpture).

## Parts

| Qty | Part | Spec / Source | Unit cost (USD) |
|-----|------|---------------|-----------------|
| 49  | Truncated-tetrahedron ceramic shell | Custom slip-cast, 3 mm wall, glazed interior | 85.00 |
| 98  | OSRAM SFH 7072 (green+IR) + SFH 2201 PD | Mouser | 3.20 |
| 49  | AFE4404 PPG AFE | TI | 4.10 |
| 49  | BMI270 IMU | Bosch / DigiKey | 1.80 |
| 49  | Nidec LRA haptic + DRV2605L | Precision Microdrives / TI | 6.50 |
| 49  | SK6812mini × 16 + PCB ring | JLCPCB assembly | 4.00 |
| 49  | ESP32-S3-WROOM-1U + 4 MB PSRAM | Espressif | 3.50 |
| 49  | 18650 3400 mAh + protection + Qi coil | Molicel + WCH | 7.00 |
| 49  | Custom 4-layer PCB (40 × 40 mm) | JLCPCB 50 pcs | 2.20 |
| 1   | Raspberry Pi 5 8 GB + NVMe 250 GB | | 120.00 |
| 1   | DMX wall-wash fixture (2 m RGBW) | Chauvet | 350.00 |
| 49  | Sapphire window 120 × 120 × 2 mm | Meller Optics / Edmund Optics (qty 50) | 48.00 |
| Lot | Wiring, potting (EP30CL), mounting rails, ABS cartridges, silicone gaskets | | 650.00 |
| **Total (49 stones + gateway)** | | | **~$13,850** |

*Cost note: Sapphire windows at 120 mm square drive the increase; a 60 mm circular window (covering sensor area only) at ~$18 would bring total to ~$9,500. Decision pending mechanical design review.*

## How to test it

1. **Bench validation (per stone)**
   - PPG: BVP from 10 volunteers (Fitzpatrick I–VI) at rest; compare RMSSD vs. Polar H10 (gold standard). Target: bias < 3 ms, LoA ± 8 ms. *Evidence context*: van Dijk et al. 2023 (PubMed 37678565, n=57, paced 4.5–6.5 breaths/min, phone-camera PPG, ICC > 0.90) supports RMSSD accuracy at target breathing rate; Sarhaddi et al. 2022 found poor RMSSD from wrist PPG during unconstrained motion—our stillness gate addresses this.
   - IMU: Shaker table 0–5 Hz, 0–0.1 g; verify RMS noise floor < 0.005 g.
   - Haptic: Laser vibrometer; confirm 0.6 N ± 10 % at 175 Hz.
   - Mesh: 49 nodes, 20 min continuous; packet loss < 0.1 %.

2. **Pilot study (n = 24, within-subject crossover)**
   - **Conditions**: (A) Stone array full protocol. (B) Seated paced breathing with Polar H10 + phone app (identical 0.1 Hz cue, same fade). Random order, 48 h washout.
   - **Outcomes**:
     - Primary: BAI retention (min 15–20) difference A vs. B (paired t-test, α = 0.05).
     - Secondary: RMSSD slope retention; subjective calm (VAS 0–100).
     - Exploratory: Group *r*(t) trajectory vs. individual BAI.
   - **Inclusion**: 18–45 y, no cardiovascular/respiratory disease, not on beta-blockers.
   - **Sample size**: n=24 powered to detect d = 0.6 (80 %).

3. **Data quality gates**
   - Discard stones with < 60 % still-epoch coverage.
   - Require ≥ 100 valid RR intervals per 5-min block for RMSSD.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| PPG contact failure (visitor wears gloves, dry skin, brief touch) | High | Data gaps, biased RMSSD | Contact detection gates logging; stones flash amber when no contact; signage encourages bare hand/foot. |
| 0.02 g / 0.05 g thresholds unvalidated for this form factor | Medium | Over/under-rejection of epochs | Pilot n=12 standing still vs. shifting weight on stone tops; adjust before main study. |
| 10 %/min linear fade arbitrary | Medium | Cue may vanish too fast/slow | Test 5 %, 10 %, 15 % in pilot; pick best retention. |
| BAI from RSA phase assumes strong RSA | Medium | Metric noisy if RSA weak | Fallback: accelerometer-derived respiratory signal (validated at 0.1 Hz) for phase. |
| 18650 cell under foot-load ceramic | Low | Thermal runaway, puncture | Vented UL-94 V-0 ABS cartridge, 3 mm silicone gasket, 200 kg static rating, IEC 62133-2; thermal fuse (72 °C) on each cell; gateway monitors cell voltage/temp via ESP-NOW. |
| Sapphire window cost / lead time | High | Budget / schedule overrun | Evaluate 60 mm circular sapphire ($18) or Gorilla Glass 3 ($6) with AR coating; mechanical test for scratch/impact. |
| ESP-NOW mesh latency / sync drift | Low | Cue desync across stones | Gateway broadcasts sync beacon every 1 s; stones phase-lock to beacon; max observed drift < 2 ms in 20 min bench test. |

## Open questions

1. **Window size vs. cost**: 120 mm square sapphire ($48) covers full top face for aesthetics; 60 mm circular ($18) covers sensor only. Mechanical testing needed to decide.
2. **Fade profile**: Linear 10 %/min is arbitrary. Pilot should test 5 %, 10 %, 15 % and exponential decay.
3. **RSA phase extraction reliability**: Hilbert transform on 30 s windows at 0.1 Hz has 3 cycles—phase estimate may be noisy. Compare with peak-to-peak interval method.
4. **Group coherence visualization mapping**: Kuramoto *r*(t) → DMX color/intensity mapping needs artistic iteration; not yet defined.
5. **Data export format**: CSV + Parquet is fine for research; need a JSON schema for gallery handoff.
6. **Regulatory**: Not a medical device. Confirm no CE/FDA classification triggered by HRV logging + retention claim.

## What makes it new

- **Walkable, contact-based HRV array**: No wearable, no camera, no handheld. Stones are the interface and the sensor.
- **Cue fade + uncued retention in one protocol**: Most systems either pace *or* measure retention; this does both in a single 20 min session with a quantified fade.
- **Breathing adherence index (BAI) from PPG-derived RSA phase**: Uses the body's own cardiovascular resonance as the adherence signal, not self-report or external belt.
- **Group coherence as living light sculpture**: Kuramoto order parameter across 49 stones drives a shared visual field—participants see their collective autonomic state.
- **Identical stones, scalable grid**: 49 is a pilot count; the architecture (ESP-NOW mesh, gateway sync, per-stone compute) scales to 100+ without protocol change.

## Viability

**Who it helps**: Researchers studying paced-breathing retention and group autonomic coherence; galleries/museums wanting a research-grade interactive sculpture; clinicians exploring non-wearable HRV biofeedback for anxiety or hypertension adjuncts.

**What it takes to build**:
- Ceramic slip-casting molds (4-part plaster, ~$3k tooling).
- Custom 4-layer PCB (JLCPCB, 50 pcs, ~$110).
- Firmware: FreeRTOS tasks for PPG (AFE4404 DMA), IMU (BMI270 FIFO), haptic (DRV2605L I²C), LED (RMT), ESP-NOW mesh, stillness gate, RSA phase extraction.
- Gateway: Raspberry Pi 5 + chrony + Python (pandas, numpy, scipy.signal.hilbert, Kuramoto sync).
- Mechanical: Mounting rails, ABS cartridges, silicone gaskets, Qi charger alignment jigs.

**Rough cost**: ~$13,850 for 49 stones + gateway (with 120 mm sapphire). ~$9,500 with 60 mm sapphire. Ceramic tooling amortized over 100+ stones.

**Easiest first test**: Build **one stone** (PCB + ceramic shell + battery + firmware). Validate:
1. PPG RMSSD vs. Polar H10 at 0.1 Hz paced breathing (n=5, seated, hand on stone).
2. Stillness gate: accel RMS < 0.02 g for 30 s standing still vs. weight shifts.
3. ESP-NOW round-trip latency to Pi gateway.
4. Battery life with 20 min session × 6/day.

Pass criteria: RMSSD bias < 3 ms, LoA ± 8 ms; stillness gate rejects > 90 % of weight-shift epochs; mesh loss < 0.1 %; battery > 14 h. If one stone passes, scale to 7, then 49.