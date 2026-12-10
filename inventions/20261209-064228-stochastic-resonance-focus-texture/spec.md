## The problem
- Many people experience attentional variability (e.g., students, professionals, individuals with ADHD) and seek a subtle, non‑distracting way to improve sustained focus.
- Existing haptic interventions either use overt cues (rhythmic vibration) or rely on sub‑threshold noise for somatosensory enhancement, but no study has linked wrist‑worn sub‑threshold noise to sustained attention.

## How it works
- A wristband houses a linear resonant actuator (LRA) that emits **continuous pink‑noise vibrotactile texture** limited to 50–300 Hz.
- The amplitude is **auto‑tuned** to sit just below the wearer’s detection threshold using the **stochastic‑resonance principle**: optimal noise improves the signal‑to‑noise ratio of weak internal somatosensory and proprioceptive signals, which may sharpen sensory gating and reduce mind‑wandering.
- Calibration is performed daily with a **10‑second three‑down‑one‑up staircase** repeated three times; the median of the three thresholds sets the operating amplitude (≈90 % of detection threshold).

## Parts
| Component | Example part | Key specs |
|-----------|--------------|-----------|
| Microcontroller | Nordic nRF52840 (or similar) | BLE, 64 MHz, low‑power
| Actuator | Linear resonant actuator (e.g., Precision Microdrives 310‑120) | 50–300 Hz, ≤ 50 mA
| Battery | Li‑Po 50 mAh, 3.7 V | > 24 h operation at 5 mA avg
| Sensor (optional) | 3‑axis accelerometer (e.g., LIS3DH) | Detect motion for adaptive gain
| Enclosure | Silicone wrist‑band (medical‑grade) | Skin‑friendly, waterproof
| PCB / connectors | Custom 2‑layer PCB, micro‑USB charging | ‑ |

## How to test it
1. **Participants**: 30 adults (18‑35 y) with self‑reported attentional variability; exclude neurological disorders.
2. **Design**: Within‑subject, double‑blind, crossover (device‑off = sham, device‑on = sub‑threshold noise). Sessions separated by ≥ 48 h.
3. **Task**: 30‑minute Continuous Performance Test (CPT) measuring hit rate, false alarms, and reaction‑time variability.
4. **Procedure**:
   - Fit wristband, run the 10‑s staircase three times, set amplitude.
   - Verify that the wearer cannot consciously feel the vibration (subjective rating ≤ 1 on 0‑10 scale).
   - Run CPT under the two conditions (order counter‑balanced).
5. **Outcome measures**:
   - Primary: CPT d′ (sensitivity) and reaction‑time SD.
   - Secondary: NASA‑TLX mind‑wandering subscale, self‑reported focus (0‑100 VAS).
6. **Analysis**: Paired t‑tests; report Cohen’s d. Power analysis (α = 0.05, 80 % power) suggests n ≈ 30 to detect d = 0.5.

## Risks and limits
- **Skin irritation** if the band is worn > 12 h continuously; use hypo‑allergenic silicone.
- **Battery overheating** is unlikely at ≤ 5 mA average draw, but include thermal cut‑off.
- **Threshold drift**: daily calibration mitigates but long‑term adaptation is unknown.
- **Placebo effect**: without a true physiological mechanism, any benefit may be expectancy‑driven.
- **Regulatory**: marketed strictly as a *wellness* device; no claims to diagnose or treat ADHD or other conditions.

## Open questions
1. Does sub‑threshold wrist noise propagate to central attentional networks, or is the effect mediated by peripheral gating only?
2. What is the optimal frequency band within 50–300 Hz for maximizing stochastic resonance in attention‑related pathways?
3. How stable is the detection threshold over weeks of regular use?
4. Can the system adapt in real‑time (e.g., using accelerometer data) to maintain sub‑threshold status during activity spikes?

## What makes it new
- **Automated daily calibration** keeps the noise amplitude just below perception, addressing the noisy threshold problem identified in prior work.
- **Focus‑oriented target**: unlike prior wrist devices that aim at anxiety reduction or HRV, this design explicitly tests sustained attention as the primary outcome.
- **Pure stochastic‑resonance texture** (continuous pink noise) rather than discrete pulses, a combination not previously evaluated for attention.

## Viability
- **Who it helps**: adults with mild attentional variability (students, remote workers, meditators). Not intended as a medical treatment for ADHD.
- **Build requirements**: off‑the‑shelf microcontroller, LRA, small Li‑Po cell, silicone band, basic PCB assembly. Prototype can be assembled in a university maker‑space.
- **Rough cost**: ≈ $25 – $35 per unit (MCU $10, LRA $5, battery $5, band $5‑$10, PCB & assembly $5).
- **Easiest first test**: bench‑side psychophysical verification of sub‑threshold detection (repeat the 10‑s staircase on 10 volunteers, confirm < 5 % detection rate). Follow with the within‑subject CPT experiment described above.
