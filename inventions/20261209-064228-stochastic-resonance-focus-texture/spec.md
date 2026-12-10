## The problem
- Many people experience attentional variability (students, professionals, meditators, individuals with ADHD traits) and want a subtle, non‑distracting way to improve sustained focus, calm, meditation depth, sleep onset, and emotional regulation.
- Existing haptic interventions use overt rhythmic cues (heartbeat‑like vibration at ~1 Hz) or sub‑threshold noise for peripheral somatosensory enhancement, but **no controlled study links wrist‑worn sub‑threshold noise to sustained attention** (none found).
- Heartbeat‑like vibration (~1 Hz, double pulse) shows modest anxiety reduction (Azevedo 2017: n=52, 25 vib/27 control, g=0.77 STAI; skin conductance g=0.54) and an 8‑week RCT in ADHD (Bartlett 2024, n=110 randomized, 49 at baseline, 32 at 8 weeks, HR‑linked vs fixed rate) but requires conscious perception and does not target stochastic‑resonance mechanisms.
- Sub‑threshold vibrotactile noise wristbands (e.g., TheraBracelet concept; registry number not checked) are used for hand sensation via stochastic resonance, not for attention or calm.

## How it works
- A wristband houses a **wideband voice‑coil tactor** (not an LRA) that emits **continuous pink‑noise vibrotactile texture** band‑limited to 50–300 Hz with ±3 dB flatness.
- Amplitude is **auto‑tuned daily** to sit just below the wearer’s detection threshold using the **stochastic‑resonance principle**: optimal sub‑threshold noise raises the signal‑to‑noise ratio of weak internal somatosensory/proprioceptive streams, which may sharpen sensory gating, reduce mind‑wandering, and support calm focus—while remaining imperceptible during normal activity.
- Calibration: **10‑second three‑down‑one‑up staircase** repeated three times; median threshold × 0.9 sets operating amplitude. Catch trials (10% silent) verify sub‑threshold status (target ≤5% detection).
- Optional real‑time gain adjustment via 3‑axis accelerometer to maintain sub‑threshold level during movement spikes.

## Parts
| Component | Example part | Key specs |
|-----------|--------------|-----------|
| Microcontroller | Nordic nRF52840 (or similar) | BLE, 64 MHz, low‑power, DSP for pink‑noise generation |
| Actuator | **Wideband voice‑coil tactor** (e.g., Tectonic TEAX35C10‑4, 8 Ω, 10 mm × 3.5 mm) | **50–300 Hz ±3 dB**, ≤ 80 mA peak, 1.5 g mass |
| Battery | Li‑Po **120 mAh, 3.7 V** (e.g., 402030 pouch) | **> 24 h at 5 mA avg** (120 mAh / 5 mA = 24 h); charge via micro‑USB/USB‑C |
| Sensor (optional) | 3‑axis accelerometer (LIS3DH) | ±2 g/±4 g, 100 Hz ODR, < 2 µA |
| Enclosure | Medical‑grade silicone wrist‑band (shore 30 A) | Skin‑friendly, IP68, quick‑release clasp |
| PCB / connectors | Custom 2‑layer flex‑rigid PCB, USB‑C charging, SWD header | ‑ |

## How to test it
1. **Participants**: **34 adults** (18‑35 y) with self‑reported attentional variability; exclude neurological disorders, pacemakers, skin conditions at wrist.
2. **Design**: Within‑subject, double‑blind, crossover (device‑off = sham, device‑on = sub‑threshold pink noise). Sessions separated by ≥ 48 h; order counter‑balanced.
3. **Task**: 30‑minute Continuous Performance Test (CPT) measuring hit rate, false alarms, reaction‑time SD (RTSD).
4. **Procedure per session**:
   - Fit wristband, run 10‑s three‑down‑one‑up staircase ×3, set amplitude = 0.9 × median threshold.
   - Verify sub‑threshold: 20 catch trials (10% silent) embedded; require ≤1 false detection.
   - Run CPT under assigned condition.
   - Post‑session: NASA‑TLX mind‑wandering subscale, focus VAS (0‑100), calm VAS (0‑100), sleepiness KSS.
5. **Outcome measures**:
   - Primary: CPT d′ (sensitivity) and RTSD.
   - Secondary: NASA‑TLX mind‑wandering, focus VAS, calm VAS.
   - Exploratory: pre/post HRV (RMSSD) via PPG if available.
6. **Analysis**: Paired t‑tests (or Wilcoxon); report Cohen's d with 95% CI. **Power analysis (α=0.05, 80% power, paired, d=0.5) → n=34**.

## Risks and limits
- **Skin irritation** if worn > 12 h continuously; use hypo‑allergenic silicone, advise 1‑h breaks.
- **Battery overheating** unlikely at ≤ 5 mA avg; include firmware thermal cut‑off at 45 °C.
- **Threshold drift**: daily calibration mitigates; long‑term adaptation unknown.
- **Placebo/expectancy**: device‑off sham controls for this; mechanism not yet proven in humans.
- **Regulatory**: marketed strictly as a **wellness device**; no claims to diagnose, treat, or cure ADHD, anxiety, insomnia, or any medical condition.
- **Actuator bandwidth**: voice‑coil provides flat 50–300 Hz; if cost forces ERM/LRA, specify achievable band (e.g., 150–250 Hz) and re‑evaluate stochastic‑resonance efficacy.

## Open questions
1. Does sub‑threshold wrist noise propagate to central attentional networks (e.g., frontoparietal, default‑mode) or act via peripheral gating only?
2. What is the optimal frequency band within 50–300 Hz for maximizing stochastic resonance in attention‑ and calm‑related pathways?
3. How stable is the detection threshold over weeks of regular use?
4. Can real‑time accelerometer adaptation maintain sub‑threshold status during activity spikes without audible artifacts?
5. Does the same sub‑threshold texture improve sleep onset latency or meditation depth (separate protocols)?

## What makes it new
- **Automated daily calibration** keeps noise amplitude just below perception, solving the noisy‑threshold problem in prior sub‑threshold wrist devices.
- **Focus + calm dual target**: explicitly tests sustained attention (CPT d′, RTSD) **and** self‑rated calm/focus as co‑primary outcomes, unlike anxiety‑only or HRV‑only predecessors.
- **Pure stochastic‑resonance texture** (continuous flat pink noise, 50–300 Hz) via wideband voice‑coil, not discrete pulses or narrowband resonance.
- **Within‑subject sham‑controlled design** with catch‑trial verification of sub‑threshold status.

## Viability
- **Who it helps**: adults with mild attentional variability (students, remote workers, meditators) seeking a non‑pharmacological wellness tool for focus, calm, meditation support, and sleep onset. **Not a medical treatment for ADHD, anxiety, or insomnia.**
- **Build requirements**: off‑the‑shelf MCU, wideband voice‑coil tactor, 120 mAh Li‑Po, silicone band, 2‑layer flex‑rigid PCB. Prototype assemblable in a university maker‑space (reflow + hand‑solder).
- **Rough BOM cost (prototype, 1 unit)**: MCU $8, voice‑coil tactor $12, battery $3, accelerometer $2, PCB $10, silicone band $5, misc $5 → **~$45**.
- **Easiest first test**: bench validation — drive tactor with pink noise (50–300 Hz, ±3 dB) from MCU, measure output with laser vibrometer or accelerometer on silicone pad; confirm flatness and sub‑threshold amplitude range (0.1–10 µm displacement). Then run a 5‑person pilot calibration (staircase ×3, catch trials) to verify ≤5% false detection at 0.9× threshold.