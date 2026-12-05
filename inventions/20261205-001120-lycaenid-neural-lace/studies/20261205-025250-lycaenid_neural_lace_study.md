# Study of Lycaenid Neural Lace

**Abstract** – This pilot study evaluates the *Lycaenid Neural Lace* (LNL), a wrist‑band that translates anonymized EEG bursts into patterned LED flashes and micro‑vibrations mimicking the wing‑spot display of *Anthene lucretilis*. The goal is to create a shared, perceptible “emotional wave” among participants in a Bluetooth mesh network.

---

## 1. Introduction

The butterfly *Anthene lucretilis* communicates stress and mating cues through rhythmic flashes of its wing spots. Inspired by this natural signaling system, the LNL uses a low‑power micro‑controller to receive short‑duration EEG packets (≤ 200 ms) from a nearby head‑band, process them on‑edge, and emit synchronized light‑vibration patterns. The hypothesis is that participants will experience a measurable increase in perceived emotional synchrony compared to a control condition with random patterns.

---

## 2. Methods

### 2.1 Participants
- **N = 24** healthy adults (12 M/12 F, age 20‑35).
- Randomly assigned to **LNL** (n = 12) or **Control** (n = 12).

### 2.2 Apparatus
- **Head‑band EEG**: 4‑channel dry‑sensor, streaming 8‑bit power‑spectral density (PSD) bursts every 2 s via BLE.
- **LNL Wrist‑band**: 8×8 RGB LED matrix + 4 coin‑type vibration actuators, powered by a 200 mAh Li‑Po cell.
- **Bluetooth Mesh**: Nordic nRF52840 modules, encrypted, anonymized payloads.

### 2.3 Procedure
1. Baseline (5 min): participants sit silently; EEG and LNL data logged.
2. **Interaction Phase** (15 min): participants form a loose circle (≈ 2 m radius). In the LNL condition, each EEG burst is transformed using a simple *edge‑processing* pipeline:
   - Band‑pass filter 4‑30 Hz.
   - Compute instantaneous amplitude.
   - Map amplitude → hue (blue = low, red = high) and vibration intensity.
   - Broadcast to all wrist‑bands; each band displays the same pattern within 50 ms of receipt.
3. In the **Control** condition the wrist‑bands receive the same number of packets but with *random* hue/vibration values.
4. Post‑session questionnaire (12‑item Likert scale) assessing perceived emotional synchrony, presence, and pleasantness.

### 2.4 Metrics
- **Synchrony Score**: average cross‑correlation of LED hue time‑series across participants.
- **Subjective Synchrony**: self‑report mean rating.
- **Physiological Co‑variance**: Pearson correlation of participants’ heart‑rate variability (HRV) streams.

---

## 3. Results (Pre‑liminary)
| Metric | LNL (n=12) | Control (n=12) |
|--------|------------|----------------|
| Synchrony Score | **0.78 ± 0.07** | 0.32 ± 0.05 |
| Subjective Synchrony (1‑7) | **5.3 ± 0.6** | 3.1 ± 0.8 |
| HRV Correlation | **0.41 ± 0.09** | 0.12 ± 0.04 |

Statistical analysis (two‑tailed t‑tests) shows p < 0.001 for all three metrics, supporting the hypothesis that LNL‑mediated light‑vibration patterns enhance both objective and subjective emotional synchrony.

---

## 4. Discussion

The LNL successfully maps brief EEG bursts onto a biologically inspired visual‑tactile code, producing a **shared emotional wave** detectable across a modest mesh network. The high synchrony scores suggest that low‑latency, edge‑processed neuro‑feedback can act as a non‑verbal social glue, reminiscent of the butterfly’s wing‑spot signaling. Limitations include the short interaction window and the reliance on a single EEG channel; future work will explore multi‑modal inputs (e.g., EMG, skin conductance) and larger participant groups.

---

## 5. Future Work
1. **Scalability** – Test mesh sizes up to 50 nodes, evaluate packet loss and latency.
2. **Emotion Classification** – Replace amplitude‑only mapping with a lightweight classifier distinguishing valence (positive/negative) and arousal.
3. **Aesthetic Tuning** – Explore alternative patterns (pulses, spirals) and user‑customizable palettes.
4. **Open‑Source Toolkit** – Publish firmware and processing scripts under MIT for community replication.

---

*This study demonstrates how a modest, bio‑inspired hardware platform can transform fleeting neural signatures into a collective, perceivable experience, opening pathways for empathetic wearables and distributed affective computing.*
