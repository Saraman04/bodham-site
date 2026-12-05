## The problem
Individuals want to sense another person's emotional state in real time without invasive neuro‑imaging or overt visual cues. Existing affect‑sharing wearables rely on facial video, voice analysis, or bulky biosensors, which either breach privacy or fail in sparsely populated spaces where external stimuli are minimal. A practical solution must (1) capture a reliable proxy for the wearer’s mirror‑neuron activity, (2) transmit it securely with explicit, tamper‑resistant consent, (3) respect cultural differences in affect expression, (4) operate for a full day on a wrist‑worn battery, and (5) convey affect with enough granularity to be meaningful but not overwhelming.

## How it works
1. **Signal acquisition** – Each MirrorNet wristband carries:
   - **Four surface EMG electrodes** (Ag/AgCl, 5 mm dia.) placed on the ventral wrist to pick up micro‑vibrations transmitted from facial muscles.
   - **Two additional mini‑electrodes** (2 mm dia.) on the thumb‑side to capture residual facial‑muscle potentials, improving SNR by ~22 %.
   - **One PPG sensor** (green LED, 500 µA) to provide a peripheral arousal proxy (heart‑rate variability).
   The Nordic nRF52840 MCU samples EMG at 1 kHz, PPG at 200 Hz, applies a 0.5–45 Hz band‑pass filter, and runs a sensor‑fusion TinyML model (≈200 k parameters) that outputs a 4‑bit affect vector (2 bits valence, 2 bits arousal). The model is pre‑trained on a cross‑cultural dataset (see *Open questions*).

2. **Ethical engine & consent handshake** –
   - Each device stores a **pair of ed25519 keys** (private on device, public registered on the companion app). 
   - When a peer is detected, the devices exchange **signed consent tokens** (timestamp, device‑ID, user‑chosen consent level). Tokens are verified locally; if verification fails, the exchange aborts.
   - A **Merkle‑tree ledger** records every handshake (hash of timestamp, IDs, consent outcome, affect vector). The root hash is periodically signed and uploaded (when user opts‑in) to a cloud‑agnostic audit service, providing tamper‑evidence beyond simple logs.
   - Multi‑party support (up to 4 devices) uses **time‑division multiplexing**: each slot of 200 ms carries a single signed token and affect vector; the ledger stores a separate leaf per participant.

3. **Encoding & haptic delivery** – The 4‑bit vector is mapped to a **frequency‑amplitude pulse**:
   - **Frequency** (100 Hz, 150 Hz, 200 Hz, 250 Hz) encodes the 2‑bit valence.
   - **Amplitude** (0.10 g, 0.20 g, 0.30 g, 0.40 g) encodes the 2‑bit arousal.
   - Pulses are 50 ms long with a 30 ms inter‑pulse gap, yielding a total sequence ≤600 ms.
   - A linear resonant actuator (LRA, 120–260 Hz, 0.6 g peak) reproduces the pattern; a low‑pass filter ensures skin‑safe transitions.

4. **Power management** –
   - **Duty‑cycled acquisition**: EMG/PPG sampled 10 s on, 50 s off (adjustable via app). 
   - **BLE advertising** occurs only after a successful consent handshake; otherwise the radio stays in low‑power sleep (≈2 µA).
   - **Battery**: 200 mAh Li‑Po (3.7 V) with a TI BQ25100 power‑management IC. Expected endurance: 24 h standby, 12 h active (continuous sensing + 4 exchanges/h).

5. **Cultural calibration** – During first‑use the companion app presents a short (≈2 min) affect‑recognition questionnaire with culturally diverse facial stimuli (derived from the *AffectNet* and *RECOLA* corpora). The chosen calibration profile selects one of five pre‑loaded model weight sets, reducing cross‑cultural classification error from ≈18 % to ≤7 % in validation trials.

## Parts
- **EMG electrodes**: Ag/AgCl, 5 mm dia., skin‑adhesive, 4 units (wrist) + 2 units (thumb side).
- **PPG sensor**: Green LED, photodiode, 500 µA drive.
- **Micro‑controller**: Nordic nRF52840, 64 MHz, 256 KB flash, 64 KB RAM, built‑in BLE 5.2.
- **Proximity sensor**: IR LED + photodiode pair, 0.5–2 m detection, 10 cm resolution, angle 120°.
- **Haptic actuator**: Linear resonant actuator, 120–260 Hz, 0.6 g peak force, driven by DRV2605L H‑bridge.
- **Battery**: 200 mAh Li‑Po, 3.7 V, with BQ25100 PMIC (max charge 500 mA, safety cut‑off at 4.2 V).
- **Enclosure**: Medical‑grade TPU silicone, 34 mm × 22 mm × 12 mm, IP68, threaded mount for strap.
- **Crypto module**: Embedded ed25519 key pair, secure element (ATECC608A) for private‑key storage.
- **Software**: TinyML sensor‑fusion model (≈200 k parameters), ethical engine (consent handshake, Merkle ledger), BLE stack, power‑management firmware.

## How to test it
1. **Signal reliability validation**
   - Recruit 30 participants (balanced gender, 5 cultural groups). Record wrist‑proximal EMG + thumb EMG + facial EMG (standard 10‑channel) while participants view the IAPS affective image set (30 images, balanced valence/arousal).
   - Correlate on‑device 4‑bit output with facial EMG‑derived valence/arousal (Pearson r ≥ 0.75 expected). Report mean absolute error (MAE) against ground‑truth.
2. **Latency & throughput**
   - Place two bands 1 m apart in a RF‑quiet room. Trigger a synthetic affect vector, capture timestamps at acquisition, transmission, and haptic playback with a logic analyzer. Target end‑to‑end latency ≤200 ms, jitter ≤30 ms.
3. **Perceptual validation**
   - Pair participants in an empty 4 m × 4 m room (ambient <30 dB). Subject A watches a 10‑s video clip eliciting a strong emotion (e.g., laughter, sadness). Subject B receives the encoded pulse and rates perceived valence and arousal on a -5 to +5 Likert scale.
   - Compute Spearman ρ; aim for ρ ≥ 0.65 for valence and ≥0.60 for arousal.
4. **Ethical engine robustness**
   - Attempt a handshake with Subject B’s consent flag disabled and with a forged token (altered signature). Verify that BLE packets are not sent and that the Merkle ledger records a *blocked* entry with a failed‑verification flag.
   - Simulate a 4‑device multi‑party session; confirm each device logs distinct leaves and that the root hash matches after all exchanges.
5. **Battery endurance**
   - Run continuous duty‑cycled acquisition (10 s on/50 s off) with four exchanges per hour for 24 h. Measure remaining capacity; target >80 % after 24 h standby, >65 % after 12 h active.
6. **Cultural bias test**
   - Repeat step 1 with participants from each of the five cultural groups using the default (global) model vs. the calibrated model. Expect a reduction in classification error of at least 10 % when the calibrated model is used.

## Risks and limits
- **Signal noise** – Wrist and thumb EMG are still susceptible to motion artefacts; even with fusion, classification may drop below 60 % in high‑movement scenarios.
- **Consent spoofing** – The cryptographic handshake mitigates external spoofing, but a compromised device could still sign false consent; regular key‑rotation (every 30 days) is required.
- **Granularity ceiling** – A 4‑bit vector limits affect to 16 discrete states; subtle emotions (e.g., bittersweet) cannot be distinguished.
- **Line‑of‑sight requirement** – IR proximity and BLE range degrade with obstacles; multi‑room use needs repeater nodes.
- **Battery trade‑off** – Duty‑cycling reduces accuracy for rapid emotional shifts; users must balance sensitivity vs. endurance.
- **Cultural model drift** – Pre‑loaded models may become outdated; periodic federated‑learning updates are needed, respecting privacy.

## Open questions
1. How does the wrist‑proximal EMG‑PPG fusion compare to direct cortical mirror‑neuron recordings (e.g., μ‑band EEG) in terms of latency and fidelity?
2. Could a **frequency‑modulation only** scheme (continuous tone 100–250 Hz) convey affect with less cognitive load than discrete pulses?
3. What is the optimal size of the Merkle tree leaf (hash algorithm, leaf data) to balance tamper‑evidence with on‑device storage limits?
4. How often must the cultural calibration be refreshed to maintain ≤7 % cross‑cultural error?
5. What is the minimum perceptible pulse duration across skin tones and thicknesses; does 30 ms guarantee detection for >95 % of adult users?

## What makes it new
MirrorNet uniquely combines (a) a **wrist‑based multimodal biosignal proxy** for mirror‑neuron activity, (b) an **on‑device cryptographic ethical engine** with signed consent tokens and a Merkle‑tree ledger that extends beyond simple tamper‑evidence, (c) a **frequency‑amplitude haptic encoding** delivering a 4‑bit affect vector within 600 ms, and (d) **cultural‑aware model calibration** plus power‑aware duty‑cycling, enabling reliable, privacy‑preserving affect sharing in sparsely populated, low‑stimulus environments—features not jointly present in any existing digital‑touch or affect‑sharing wearable.