## The problem
Individuals often want to sense another person's emotional state in real time without invasive neuro‑imaging. Existing solutions rely on visual cues, speech analysis, or bulky biosensors, which are either privacy‑invasive or ineffective in sparsely populated spaces where external stimuli are minimal.

## How it works
1. **Signal acquisition** – Two lightweight wristbands each contain a set of four surface EMG electrodes (Ag/AgCl, 5 mm diameter) positioned to capture subtle facial‑muscle activity from the wearer’s wrist‑proximal skin (via transmitted micro‑vibrations). The micro‑controller (Nordic nRF52840, 64 MHz) runs a low‑latency filter (0.5–45 Hz) and extracts the activity pattern that correlates with mirror‑neuron activation, based on a pretrained lightweight model (≈150 k parameters).
2. **Encoding** – The processed pattern is mapped to a 12‑step haptic pulse sequence. Each step encodes a 2‑bit value using pulse duration (30 ms for 00, 50 ms for 01, 70 ms for 10, 90 ms for 11) and intensity (0.15 g for low, 0.30 g for high). The full sequence lasts ≤800 ms.
3. **Exchange** – When two devices detect each other within 2 m via an IR proximity sensor (range 0.5–2 m, 10 cm accuracy), they open a BLE 5.2 channel (advertising interval 20 ms) and exchange the encoded pulse sequence.
4. **Reception** – The receiving band’s linear resonant actuator (LRA, 120–200 Hz, 0.5 g force) reproduces the pulse pattern on the wearer’s skin, allowing somatic perception of the partner’s affective state.
5. **Ethical engine** – Before any exchange, the firmware checks a consent flag stored on the device (user‑set on a companion app). If consent is missing, the exchange is aborted and a log entry is written to a local, tamper‑evident ledger (SHA‑256 hash of timestamp, device IDs, consent status). No raw EMG data leaves the device; only the 12‑step code is transmitted.

## Parts
- **EMG electrodes**: Ag/AgCl, 5 mm dia., skin‑adhesive, 4 units per band.
- **Micro‑controller**: Nordic nRF52840, 64 MHz, 256 KB flash, 64 KB RAM.
- **BLE module**: Integrated in nRF52840, BLE 5.2, max TX power 0 dBm (≈2 m range).
- **Proximity sensor**: IR LED + photodiode pair, 0.5–2 m detection, 10 cm resolution.
- **Haptic actuator**: Linear resonant actuator, 120–200 Hz, 0.5 g peak force, driven by an H‑bridge driver.
- **Battery**: Li‑Po 150 mAh, 3.7 V, provides ~12 h continuous operation.
- **Enclosure**: TPU silicone, 30 mm × 20 mm × 10 mm, IP68 water‑resistant.
- **Software**: TinyML model for mirror‑neuron proxy (≈150 k parameters), ethical engine (consent check, ledger), BLE communication stack.

## How to test it
1. **Calibration** – Have a single participant view a validated affective image set (IAPS, 30 images, balanced positive/negative). Record EMG data, label each segment with the known valence, and fine‑tune the on‑device model (offline, then flash).
2. **Latency test** – Place two bands 1 m apart, trigger a synthetic pulse code, and measure round‑trip time with an oscilloscope. Target ≤200 ms total latency.
3. **Perceptual validation** – Pair two participants in an empty room (≈4 m × 4 m, ambient noise <30 dB). One wears the band while watching a short video eliciting a clear emotion (e.g., laughter clip). The other receives the haptic sequence and rates perceived valence on a -5 to +5 scale. Compute correlation (goal r ≥ 0.6).
4. **Ethical compliance test** – Attempt an exchange with the consent flag disabled. Verify that no BLE packets are sent and that the ledger entry records the blocked attempt.
5. **Battery endurance** – Run continuous EMG acquisition and periodic exchanges for 10 h; log remaining capacity (target >80 % after 10 h).

## Risks and limits
- **Signal noise** – Wrist‑proximal EMG is weaker than facial EMG; motion artifacts can reduce accuracy to <50 % without proper filtering.
- **Privacy breach** – If the consent flag is spoofed, unauthorized data could be transmitted; the ledger mitigates but does not eliminate insider threats.
- **Resolution** – The 12‑step code conveys only coarse affect (valence/arousal quadrants); nuanced emotions are lost.
- **Environmental constraints** – BLE range and IR proximity require line‑of‑sight; crowded spaces will cause interference.
- **Battery** – 150 mAh limits continuous use to ~12 h; longer sessions need external charging.
- **Interpretation bias** – Users may misread haptic patterns, leading to false assumptions about another’s state.

## Open questions
1. How reliable is mirror‑neuron activity inference from peripheral EMG compared to direct cortical recordings?
2. What alternative encoding schemes (e.g., vibrotactile frequency modulation) improve affective granularity without increasing cognitive load?
3. Can the ethical engine be extended to multi‑party scenarios while preserving reciprocity and anonymity?
4. How does cultural variation in facial expression affect the EMG‑based model’s universality?
5. What is the minimum viable pulse duration that remains perceptible across diverse skin types?

## What makes it new
MirrorNet combines (a) a non‑invasive, wrist‑based EMG proxy for mirror‑neuron activity, (b) an on‑device ethical engine that enforces explicit consent and logs every exchange, and (c) a reciprocal haptic encoding that works specifically in low‑stimulus, sparsely populated environments—an integration not present in current digital‑touch or affect‑sharing wearables.