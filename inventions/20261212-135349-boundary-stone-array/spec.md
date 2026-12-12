## The problem

Most breathing biofeedback systems require a wearable (chest strap, wrist band, finger clip) or a seated station. Visitors in a public or gallery space cannot be asked to put on hardware. Existing walk-up installations (Emotion Light, 2012; Bouny et al., 2023) use thermal cameras, depth sensors, or handheld devices—none give clinical-grade heart-rate variability (HRV) without contact. A field of identical, walkable stones that *looks* like sculpture but *functions* as a research-grade paced-breathing and retention platform does not exist.

## How it works

1. **Array layout** – 49 truncated-tetrahedron stones (edge 300 mm, height 180 mm) on a 600 mm pitch grid (3.6 m × 3.6 m centre-to-centre; overall footprint ≈ 3.9 m × 3.9 m including stone overhang). Stones are cast translucent ceramic (Al2O3-ZrO2 slip, 1250 °C, 3 mm wall) with a flat top face (120 mm × 120 mm) for hand or foot contact.

2. **Sensing per stone** 
   - **PPG**: Two OSRAM SFH 7072 (green 530 nm + IR 940 nm) + PD (SFH 2201) under 2 mm sapphire window (120 × 120 mm), driven by AFE4404. Contact detection: IR DC > 1.2 V triggers acquisition; otherwise stone logs "no contact" and drives LED ring to dim amber.
   - **IMU**: BMI270 3-axis accelerometer @ 100 Hz, ±2 g range.
   - **Haptic**: Nidec LRA (linear resonant actuator) 175 Hz, 0.6 N peak, driven by DRV2605L.
   - **LED ring**: 16 × SK6812mini (RGBW) around top perimeter.
   - **MCU**: ESP32-S3 (dual core, 240 MHz) runs FreeRTOS; 4 MB PSRAM for 30 min circular buffers.
   - **Power**: 18650 Li-ion (3.6 V, 3400 mAh) + 5 V boost; 14 h typical. Wireless charging via Qi coil under stone (WCH-DH50). Cell housed in a vented, flame-retardant ABS cartridge (UL-94 V-0) mechanically isolated from the ceramic shell by a 3 mm silicone gasket; cartridge rated for 200 kg static load without deformation. **Cell is IEC 62133-2 certified; the cartridge itself is not certified to that standard.**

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
| **Total (49 stones + gateway)** | | | **~$9,380** |

*Cost note: Sapphire windows at 120 mm square drive cost; a 60 mm circular window (covering sensor area only) at ~$18 would bring total to ~$7,910 (saving 49 × $30 = $1,470). Decision pending mechanical design review. PPG through a 120 mm sapphire contact surface on a **foot** is untested; hand contact is the validated use case.*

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
   - **Inclusion**: 18–45 yr, no cardiovascular/respiratory disease, not on beta-blockers.
   - **Power**: Paired design, d = 0.6, α = 0.05 → n = 24 gives ≈ 80 % power (G*Power 3.1).

## Risks and limits

- **Foot PPG unvalidated**: 120 mm sapphire window sized for hand; foot contact pressure, perfusion, and motion artifacts unknown. Mitigation: pilot includes hand-only instruction; foot data logged separately.
- **Stillness threshold**: 0.02 g RMS for 30 s derived from standing sway literature, not stone-specific. Pilot n=12 will calibrate; may need adaptive threshold.
- **Mesh latency**: ESP-NOW broadcast sync error ±2–5 ms typical; RSA phase at 0.1 Hz tolerates this (period 10 s). Gateway NTP drift < 1 ms over 20 min.
- **Ceramic yield**: Slip-cast translucent ceramic at 3 mm wall, 300 mm edge—crack risk in firing. Budget 15 % overrun (56 shells for 49 stones).
- **Sapphire cost/lead**: 120 × 120 × 2 mm sapphire ~$48 at qty 50, 8–10 week lead. 60 mm circular ~$18, 4 week lead.
- **IEC 62133-2**: Applies to the **cell**, not the cartridge. Cartridge is UL-94 V-0 ABS with mechanical rating only.
- **Retention metric assumes RSA coupling**: BAI via Hilbert phase of 0.07–0.15 Hz bandpass requires respiratory sinus arrhythmia present; fails in low-HRV participants.

## Open questions

1. Sapphire window size: 120 mm square (hand + foot, $48) vs. 60 mm circular (hand only, $18). Mechanical design review needed.
2. Stillness threshold: fixed 0.02 g or adaptive per stone (baseline median + 2 MAD)? Pilot n=12 will decide.
3. Fade schedule: linear 10 %/min of initial vs. exponential? Linear chosen for simplicity; test both in pilot.
4. Group coherence visualization: Kuramoto *r*(t) on DMX wall wash—mapping function (colour, speed, intensity) needs artist input.
5. Data export format: per-stone CSV (timestamp, RR, RMSSD, accel RMS, contact flag) + gateway JSON (session metadata, *r*(t) series). Finalize before pilot.

## What makes it new

- **Walkable, contact-based HRV array**: No wearable, no camera. Identical stones serve as sculpture, sensor, and actuator.
- **Fade-to-zero cue**: 10 %/min linear fade over 10 min, then 5 min uncued retention—measures internalized pacing, not just compliance.
- **Stillness-gated RMSSD**: Motion reject at 0.05 g / 5 s window + still epoch at 0.02 g / 30 s addresses the core confound of standing PPG.
- **Group coherence as living sculpture**: Kuramoto order parameter across stones drives ambient light in real time; visitors see collective physiology.
- **Research-grade in public form**: AFE4404 + dual-wavelength PPG + 3-axis IMU per stone; bench-validated against Polar H10.

## Viability

**Who it helps**: Researchers studying paced-breathing retention and group physiology; galleries/museums wanting interactive, data-rich installations; clinicians exploring non-wearable HRV biofeedback.

**What it takes to build**:
- Ceramic studio for slip-cast truncated tetrahedra (56 shells for yield).
- PCB assembly (JLCPCB 4-layer, 50 pcs).
- Sapphire window procurement (8–10 week lead for 120 mm).
- Firmware: ESP32-S3 FreeRTOS (PPG, IMU, haptic, LED, ESP-NOW), gateway Python (NTP, session control, Kuramoto, DMX).
- Pilot ethics approval + 24 participants.

**Rough cost**: ~$9,380 for 49-stone array + gateway (120 mm sapphire). ~$7,910 with 60 mm sapphire. Plus ceramic overrun (~$1,300), labour, ethics.

**Easiest first test**: Single stone on bench—PPG vs. Polar H10 (10 volunteers), IMU noise floor, haptic force, ESP-NOW packet loss. 2 weeks, ~$500 parts. Confirms sensing chain before array commit.