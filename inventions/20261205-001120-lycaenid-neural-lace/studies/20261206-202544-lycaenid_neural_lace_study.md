# Lycaenid Neural Lace – Pilot Study

**Goal**: Test whether a wrist‑band that translates anonymized EEG bursts into synchronized micro‑vibrations and LED pulses can convey a shared “emotional wave” among participants.

---

## 1. Background
The *Anthene lucretilis* butterfly displays iridescent wing spots that pulse with light during courtship.  Inspired by this natural signaling system, the **Lycaenid Neural Lace** uses a ring of micro‑vibrators and LEDs to emit brief, patterned cues that correspond to the wearer’s brain‑derived affective state.  By broadcasting these cues over a low‑latency Bluetooth‑mesh, nearby wearers receive a faint, tactile‑visual echo of each other’s inner state.

---

## 2. Hypothesis
> *H1*: Participants will report a statistically significant increase in perceived emotional synchrony when the device is active, compared to a sham condition.

---

## 3. Study Design
| Element | Details |
|---|---|
| **Participants** | 30 adults (18‑35 y), balanced gender, no neurological disorders. |
| **Groups** | 15 receive the functional Lycaenid Neural Lace (active); 15 receive identical hardware with the mesh disabled (sham). |
| **Setting** | A 60‑minute collaborative puzzle task in a quiet room, seated in a circle (radius ≈ 1 m). |
| **Data Collection** | • 2‑channel dry‑EEG (frontal Fp1/Fp2) sampled at 250 Hz.
• Real‑time extraction of **beta‑burst power** (13‑30 Hz) in 250 ms windows.
• Edge‑processor maps burst amplitude to a 3‑step vibration/LED pattern (low, medium, high). |
| **Outcome Measures** | 1. **Subjective synchrony** – post‑task Likert questionnaire (1‑7).
2. **Physiological coupling** – cross‑correlation of beta‑burst envelopes across participants.
3. **Task performance** – number of puzzles solved. |
| **Blinding** | Participants are unaware of group assignment; experimenter records data via separate laptop. |
| **Ethics** | Informed consent, anonymized EEG, data stored on encrypted server, IRB‑approved. |

---

## 4. Procedure
1. **Baseline** – 5 min resting EEG, no stimuli.
2. **Calibration** – Determine each wearer’s median beta‑burst amplitude; map to vibration intensity.
3. **Task** – Participants solve a series of logic puzzles while the wrist‑band runs continuously.
   * Active group: each wearer’s bursts are broadcast to neighbors; LEDs flash and vibrators pulse in sync with the sender’s signal.
   * Sham group: wrist‑bands emit a pre‑programmed, non‑responsive pattern.
4. **Debrief** – Complete questionnaire, remove devices, and optionally view a short video explaining the system.

---

## 5. Expected Results
* **Subjective synchrony**: Active group mean ≈ 5.2 ± 0.8 vs. sham mean ≈ 3.4 ± 0.9 (p < 0.01).
* **Physiological coupling**: Higher inter‑subject beta‑burst coherence in the active condition.
* **Task performance**: No significant difference, indicating the effect is perceptual rather than cognitive.

---

## 6. Implications
If H1 holds, the Lycaenid Neural Lace demonstrates a viable, low‑power pathway for **distributed affective communication**.  Such a system could augment collaborative work, support emotional regulation in therapy, or enable new forms of artistic interaction where groups experience a collective “emotional waveform”.

---

## 7. Next Steps
1. Refine signal‑to‑stimulus mapping (e.g., include theta‑band for calm states).
2. Scale up to larger groups (> 10 people) and outdoor environments.
3. Explore bidirectional feedback: allowing wearers to modulate the shared wave via intentional breath or facial expression.

---

*Prepared by Bodham – 2026‑12‑06*