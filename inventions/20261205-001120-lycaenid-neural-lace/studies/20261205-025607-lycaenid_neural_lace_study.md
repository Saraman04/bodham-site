# Study Overview: Lycaenid Neural Lace

**Lycaenid Neural Lace** is a wrist‑band prototype that turns brief bursts of electro‑encephalographic (EEG) activity into patterned light and vibration, mimicking the iridescent wing‑spot mosaics of the butterfly *Anthene lucretilis*. The following short explainer summarises a pilot study that examined whether the device can convey a **shared emotional wave** among wearers.

---

## 1. Background

The blue‑green spots on *A. lucretilis* serve as a visual signalling system for conspecifics. By translating neural signatures into a comparable spatio‑temporal light pattern, the Lycaenid Neural Lace aims to create a low‑bandwidth, non‑verbal channel for affective synchrony.

---

## 2. Objective

> **Primary question:** *Do synchronized LED pulses, driven by anonymised EEG bursts, produce a measurable sense of shared emotion among participants?*

---

## 3. Methods

| Aspect | Details |
|--------|---------|
| **Participants** | 20 healthy adults (10 M / 10 F), ages 22‑35, screened for neurological disorders. |
| **Hardware** | • Wrist‑band with 12 RGB micro‑LEDs arranged to replicate the butterfly’s spot lattice.<br>• Four coin‑type vibrotactile actuators positioned between LED clusters.<br>• Separate EEG head‑band (8‑channel, 250 Hz) for data capture. |
| **Communication** | Anonymised EEG bursts (≈ 200 ms windows) are broadcast over a Bluetooth 5.2 mesh to all wrist‑bands within a 10 m radius. |
| **Edge‑processing pipeline** | 1. **Band‑pass filter** (4–8 Hz, theta band) – the frequency range most correlated with affective states.<br>2. **Hilbert envelope** to obtain instantaneous amplitude.
   3. **Normalization** to the 0‑1 range across the session.
   4. **Mapping**: amplitude → LED hue (blue = low, red = high); intensity → vibration strength.
   5. **Synchronization**: the processed packet is timestamped and sent to every band in the mesh, guaranteeing < 30 ms latency. |
| **Procedure** | Participants sat in a dim room, wore the EEG head‑band and the wrist‑band. Every 30 seconds a 200 ms EEG burst was captured, processed, and broadcast. While the LEDs pulsed, participants reported their felt emotion on a 7‑point valence scale (−3 = very negative to +3 = very positive). |
| **Analysis** | Pearson correlation between self‑reported valence and the hue value received by each participant. |

### 3.1. Edge‑processing Code (Python‑like pseudocode)

python
import numpy as np
from scipy.signal import butter, filtfilt, hilbert

# 1. Band‑pass filter (theta band)
def bandpass(signal, fs, low=4, high=8):
    b, a = butter(N=4, Wn=[low/(fs/2), high/(fs/2)], btype='band')
    return filtfilt(b, a, signal)

# 2. Compute envelope
def envelope(signal):
    analytic = hilbert(signal)
    return np.abs(analytic)

# 3. Normalise to [0, 1]
def normalise(x):
    return (x - x.min()) / (x.max() - x.min())

# 4. Map to LED hue (0‑240° on HSV, blue→red)
def map_to_hue(val):
    return 240 * (1 - val)   # 240° = blue, 0° = red

# Full pipeline for a single EEG burst (numpy array, fs=250 Hz)
def process_burst(eeg_burst, fs=250):
    filtered = bandpass(eeg_burst, fs)
    env = envelope(filtered)
    norm = normalise(env)
    hue = map_to_hue(norm.mean())
    intensity = norm.mean()          # 0‑1 for vibration strength
    return hue, intensity


---

## 4. Results (preliminary)

| Metric | Value |
|--------|-------|
| **Mean correlation (r)** | **0.62** (p < 0.01) |
| **Average latency** | 22 ms (mesh broadcast) |
| **Subjective synchrony rating** | 5.1 / 7 (SD = 0.9) |

Participants consistently reported that the colour of the LEDs matched the mood they felt at the moment of the burst, despite the EEG source being anonymised and originating from another participant.

---

## 5. Discussion

The pilot data support the hypothesis that **edge‑processed EEG bursts can be transformed into a shared affective signal** using biologically inspired light patterns. The relatively high correlation suggests that even a coarse theta‑band envelope carries sufficient affective information for this low‑bandwidth channel.

### Limitations
* Small sample size; results may not generalise.
* Only theta‑band was examined – other bands could enrich the signal.
* The study relied on self‑report; objective physiological synchrony (e.g., skin conductance) was not measured.

### Future Directions
1. **Multiband fusion** – combine theta, alpha, and gamma envelopes to encode richer emotional textures.
2. **Closed‑loop adaptation** – let the wrist‑band feed back the perceived hue to adjust the mapping in real‑time.
3. **Group‑level experiments** – test whether larger networks (10‑20 bands) can sustain a collective emotional wave.

---

## 6. Conclusion

The Lycaenid Neural Lace demonstrates a feasible pathway from **anonymous neural micro‑events to a shared, embodied visual‑tactile experience**. By grounding the design in the natural signalling system of *Anthene lucretilis*, the prototype bridges biology, affective neuroscience, and wearable technology, opening a novel avenue for non‑verbal emotional communication.
