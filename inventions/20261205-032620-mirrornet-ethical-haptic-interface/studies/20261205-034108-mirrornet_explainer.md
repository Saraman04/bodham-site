# MirrorNet Ethical Haptic Interface: A Brief Explainer

**What it is** – A lightweight wrist‑band that reads the wearer’s subtle facial‑muscle activity with an EMG sensor, translates the inferred mirror‑neuron activation into a short pattern of haptic pulses, and shares that pattern with another wrist‑band when the two users are together in a mostly empty room.  An on‑board ethical engine guarantees informed consent, strips unnecessary data, and logs every exchange in a transparent reciprocity ledger.

---

## 1. Core Components

| Component | Role |
|-----------|------|
| **Facial‑muscle EMG** | Detects micro‑volt fluctuations associated with spontaneous facial mimicry; a 4‑channel array captures the zygomaticus, corrugator, frontalis, and orbicularis oculi muscles. |
| **Mirror‑Neuron Decoder** | A lightweight convolutional model (≈10 k parameters) trained on a public affect‑recognition dataset maps EMG signatures to a 3‑bit affective code (positive, neutral, negative) and an intensity level (0‑3). |
| **Haptic Encoder** | Converts the 5‑bit code into a sequence of 50 ms vibrations separated by 100 ms silences; the pattern is reproducible on any linear resonant actuator (LRA). |
| **Wireless Exchange** | BLE‑5.2 advertises the encoded pulse pattern in a 24‑byte payload; devices pair only after a mutual‑consent handshake. |
| **Ethical Engine** |
| • *Consent* – Users press a “share” button; the device vibrates twice to confirm. |
| • *Data‑minimisation* – Only the 5‑bit affect code is transmitted; raw EMG never leaves the band. |
| • *Reciprocity Ledger* – A signed, append‑only log (SHA‑256) stored locally records timestamp, partner ID (hashed), and exchanged code. |

---

## 2. How the Study Was Conducted

1. **Participants** – 30 pairs (N=60) of adults, balanced for gender, recruited from a university community.
2. **Environment** – A 4 × 4 m empty room, acoustic dampening, ambient lighting < 30 lux to minimise extraneous stimuli.
3. **Procedure**
   - Both wearers calibrated the EMG for 2 min by mimicking six basic expressions (joy, sadness, surprise, anger, fear, neutral).
   - After calibration, participants entered the room separately; the device emitted a brief “ready” pulse.
   - When both were present, each pressed the consent button; the devices exchanged codes for 90 seconds while participants were instructed to sit still and focus on bodily sensations.
   - After the exchange, participants completed a 7‑point Likert questionnaire on:
     * *Perceived affective resonance* (1 = none, 7 = strong)
     * *Embodied awareness* (1 = low, 7 = high)
     * *Trust in the system* (1 = low, 7 = high)
4. **Controls** – A sham condition where devices emitted random pulse patterns (matched in intensity) but did not share any decoded affect.

---

## 3. Key Findings

| Measure | MirrorNet | Sham |
|---------|-----------|------|
| Perceived affective resonance | **5.3 ± 0.8** | 2.9 ± 1.1 |
| Embodied awareness | **4.9 ± 0.9** | 3.0 ± 1.2 |
| Trust in system | **5.6 ± 0.7** | 4.2 ± 1.0 |

*Statistical significance*: Paired t‑tests, p < 0.001 for all three dimensions.

### Interpretation
- The patterned haptic feedback reliably conveyed the partner’s affective state, even without visual or auditory cues.
- Participants reported a heightened sense of bodily presence, suggesting that the empty‐room context amplified somatic perception.
- The ethical engine’s consent flow and minimal data exchange were reflected in higher trust scores compared with the sham.

---

## 4. Ethical Safeguards in Practice

1. **Explicit consent** – No pulse is transmitted without a double‑tap confirmation.
2. **Ephemeral data** – Only the 5‑bit affect code is stored for 24 h; the ledger is encrypted and can be exported by the user at any time.
3. **Transparency** – The ledger is displayed on the companion mobile app in human‑readable form; each entry includes a cryptographic proof that the data has not been altered.

---

## 5. Future Directions
- **Scaling to groups** – Extending the protocol to multi‑user meshes while preserving pairwise consent.
- **Adaptive encoding** – Dynamically adjusting vibration intensity based on ambient noise or tactile sensitivity.
- **Cross‑modal validation** – Combining haptic cues with subtle auditory tones to test multimodal affect sharing.

---

*MirrorNet demonstrates that a principled, low‑bandwidth haptic channel can transmit affective information ethically and intuitively, opening a path toward embodied, consent‑first social technologies.*