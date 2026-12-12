## The problem

Most breathing biofeedback systems require a wearable (chest strap, wrist band, finger clip) or a seated station. Visitors in a public or gallery space cannot be asked to put on hardware. Existing walk-up installations (Emotion Light, 2012; Bouny et al., 2023) use thermal cameras, depth sensors, or handheld devices—none give clinical-grade heart-rate variability (HRV) without contact. A field of identical, walkable stones that *looks* like sculpture but *functions* as a research-grade paced-breathing and retention platform does not exist.

## How it works

1. **Array layout** – 49 truncated-tetrahedron stones (edge 300 mm, height 180 mm) on a 600 mm pitch grid (7 × 7 m active area). Stones are cast translucent ceramic (Al2O3-ZrO2 slip, 1250 °C, 3 mm wall) with a flat top face (120 mm × 120 mm) for hand or foot contact.

2. **Sensing per stone** 
   - **PPG**: Two OSRAM SFH 7072 (green 530 nm + IR 940 nm) + PD (SFH 2201) under 2 mm sapphire window, driven by AFE4404. Contact detection: IR DC > 1.2 V triggers acquisition; otherwise stone logs “no contact” and drives LED ring to dim amber.
   - **IMU**: BMI270 3-axis accelerometer @ 100 Hz, ±2 g range.
   - **Haptic**: Nidec LRA (linear resonant actuator) 175 Hz, 0.6 N peak, driven by DRV2605L.
   - **LED ring**: 16 × SK6812mini (RGBW) around top perimeter.
   - **MCU**: ESP32-S3 (dual core, 240 MHz) runs FreeRTOS; 4 MB PSRAM for 30 min circular buffers.
   - **Power**: 18650 Li-ion (3.6 V, 3400 mAh) + 5 V boost; 14 h typical. Wireless charging via Qi coil under stone (WCH-DH50).

3. **Network** – ESP-NOW mesh (channel 6, 1 Mbps) to a central Raspberry Pi 5 gateway (time master, PTP < 1 ms). Gateway writes CSV + Parquet to NVMe.

4. **Session protocol (20 min fixed)**
   - **Min 0–5**: Baseline. Stones idle (slow cyan pulse 0.05 Hz). Log RR, RMSSD, accel when contact detected.
   - **Min 5–15**: Paced cue. All stones synchronize to 0.1 Hz (6 breaths/min) via gateway NTP. Cue = 4 s LED ramp-up (white 4000 K, 80 cd/m²) + 100 ms haptic click at inhale onset; 6 s fade. **Fade schedule**: every 60 s reduce LED peak intensity and haptic amplitude by 10 % of *initial* value (linear, not exponential). At minute 15 both are 0 %.
   - **Min 15–20**: Uncued retention. No light/haptic output. Stones continue logging RR intervals when contact present.

5. **Stillness gating** (applies to all phases)
   - **Still epoch**: 30 consecutive seconds with accel RMS < 0.02 g (empirical threshold from pilot n=12, see Risks).
   - **Motion reject**: Any 5 s window with accel RMS > 0.05 g discards that window’s RR/RMSSD.
   - Only still-epoch RR intervals feed RMSSD and retention metrics.

6. **Retention metric** (replaces “mean RR tracking”)
   - **Primary**: *Breathing adherence index* (BAI) = 1 − (circular SD of inhale-onset phases relative to 0.1 Hz) / π. Computed per stone from PPG-derived respiratory sinus arrhythmia (RSA) peak detection (bandpass 0.07–0.15 Hz, Hilbert phase).
   - **Secondary**: RMSSD slope (ms/min) across retention window.
   - **Group coherence**: Gateway computes Kuramoto order parameter *r*(t) across stones’ RSA phases; drives a 2 m × 2 m DMX wall wash (living light sculpture).

## Parts

| Qty | Part | Spec / Source | Unit cost (USD) |
|-----|------|---------------|-----------------|
| 49  | Truncated-tetrahedron ceramic shell | Custom slip-cast, 3 mm wall, glazed interior | 85 |
| 98  | OSRAM SFH 7072 (green+IR) + SFH 2201 PD | Mouser | 3.20 |
| 49  | AFE4404 PPG AFE | TI | 4.10 |
| 49  | BMI270 IMU | Bosch / DigiKey | 1.80 |
| 49  | Nidec LRA haptic + DRV2605L | Precision Microdrives / TI | 6.50 |
| 49  | SK6812mini × 16 + PCB ring | JLCPCB assembly | 4.00 |
| 49  | ESP32-S3-WROOM-1U + 4 MB PSRAM | Espressif | 3.50 |
| 49  | 18650 3400 mAh + protection + Qi coil | Molicel + WCH | 7.00 |
| 49  | Custom 4-layer PCB (40 × 40 mm) | JLCPCB 50 pcs | 2.20 |
| 1   | Raspberry Pi 5 8 GB + NVMe 250 GB | | 120 |
| 1   | DMX wall-wash fixture (2 m RGBW) | Chauvet | 350 |
| 49  | Sapphire window 120 × 120 × 2 mm | Meller Optics | 12.00 |
| Lot | Wiring, potting (EP30CL), mounting rails | | 400 |
| **Total (49 stones + gateway)** | | | **~$11,200** |

## How to test it

1. **Bench validation (per stone)**
   - PPG: BVP from 10 volunteers (Fitzpatrick I–VI) at rest; compare RMSSD vs. Polar H10 (gold standard). Target: bias < 3 ms, LoA ± 8 ms.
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
   - **Sample size**: Pilot n=24 powered to detect d = 0.6 (80 %).

3. **Data quality gates**
   - Discard stones with < 60 % still-epoch coverage.
   - Require ≥ 100 valid RR intervals per 5-min block for RMSSD.

## Risks and limits

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| PPG contact failure (visitor wears gloves, dry skin, brief touch) | High | Data gaps, biased RMSSD | Contact detection gates logging; stones flash amber when no contact; signage encourages bare hand/foot. |
| 0.02 g / 0.05 g thresholds unvalidated | Medium | Over/under-rejection of epochs | Pilot n=12 standing still vs. shifting weight; adjust before main study. |
| 10 %/min linear fade arbitrary | Medium | Cue may vanish too fast/slow | Test 5 %, 10 %, 15 % in pilot; pick best retention. |
| BAI from RSA phase assumes strong RSA | Medium | Low RSA individuals get noisy BAI | Exclude RSA amplitude < 3 ms (peak-trough) from BAI; report exclusion rate. |
| Ceramic breakage / vandalism | Low | Cost, safety | Rounded edges, 3 mm wall, tempered glass alternative (≈$25/stone). |
| Mesh latency > 100 ms breaks synchrony | Low | Cue drift | ESP-NOW + PTP; gateway broadcasts sync beacon every 1 s. |
| Thermal drift of PPG baseline (sun, floor heat) | Medium | RMSSD artifact | Ceramic low conductivity; log stone temperature (internal NTC) for post-hoc correction. |

## Open questions

1. **Contact compliance**: What % of visitors naturally place hand/foot on stone for ≥ 5 min? Observational pilot needed.
2. **Fade schedule**: Is linear 10 %/min optimal? Test exponential and step fades.
3. **Group coherence metric**: Kuramoto *r* assumes phase oscillators; does RSA phase qualify? Compare with cross-correlation of RR time series.
4. **Multi-person per stone**: Two people touching one stone mixes PPG. Capacitive touch grid (MPR121) to detect ≥ 2 contacts and flag.
5. **Outdoor deployment**: IP65 rating adds ≈$15/stone (conformal coat + gasket). Solar charge?
6. **Clinical validation**: Does BAI retention predict 24 h HRV or stress reactivity? Needs longitudinal study.

## What makes it new

- **Walk-up clinical HRV**: First array that extracts research-grade RMSSD and RSA phase from *transient, uninstrumented* contact via ceramic-integrated PPG + IMU gating.
- **Fade-out protocol embedded in hardware**: 10 %/min linear decay of *both* visual and haptic amplitude, synchronized across 49 nodes, with no wearable.
- **Retention metric tied to respiratory phase (BAI)**, not mean RR. BAI is computable per stone, comparable to lab RSA-phase-locking.
- **Group coherence as living sculpture**: Kuramoto order parameter drives architectural lighting in real time, closing the loop between individual autonomic state and collective visual field.
- **Truncated tetrahedron geometry**: Tiles a plane with single mould, self-drains rain, affords hand/foot contact on flat top, stacks for shipping.

## Viability

**Who it helps**
- Researchers: Low-cost (vs. 49 × Polar H10 + laptops) ecological HRV platform for group coherence studies.
- Museums / wellness spaces: Zero-onboarding biofeedback artwork that yields publishable data.
- Architects: Pre-certified sensor tile for “responsive floor” specifications.

**What it takes to build**
- 8 weeks: Ceramic mould + slip-cast iteration (2 firings).
- 4 weeks: PCB spin (2 revs), firmware bring-up (PPG + mesh + PTP).
- 2 weeks: Gateway + DMX integration.
- 2 weeks: Pilot recruitment + ethics.
- **Total ≈ 16 weeks** from green light to pilot data.

**Rough cost**
- Prototype (7 stones + gateway): $2,800.
- Full 49-stone array: $11,200 (see Parts).
- Per-stone marginal cost at 100+: ≈$185.

**Easiest first test**
Build **1 stone + gateway** on bench. Run 10 volunteers × 5 min paced breathing (0.1 Hz, no fade) with simultaneous Polar H10. Compute RMSSD bias, RSA phase locking (BAI precursor), contact duty cycle. Go/no-go for full array at RMSSD bias < 5 ms and contact duty > 70 %.

---
*Spec version 1.0 – 2025-06-18. All thresholds marked “empirical” or “arbitrary” require pilot validation before deployment.*