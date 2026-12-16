# Ephemeral Presence Waves – Specification

## The problem
Continuous physiological monitoring (e.g., heart‑rate or skin‑conductance streaming) can feel invasive and removes the intentional, moment‑to‑moment quality of human touch.  Users want a way to share a *brief, consensual* feeling of calm across distance without exposing raw biometric data or creating a constant background signal.

## How it works
1. **Presence token** – a single haptic pulse lasting ~10 seconds, consisting of a 5 s linear rise and a 5 s linear fall of the *amplitude* of a 150‑250 Hz carrier vibration.  The carrier frequency is chosen because most linear‑resonant actuators (LRA) can sustain it with low power and because Pacinian‑channel adaptation is slower at this band.
2. **Generation** – when the wearer initiates a token (press‑and‑hold button for 2 s), the firmware creates the envelope, stores it locally, and encrypts a short identifier (e.g., 128‑bit UUID) that represents the token.
3. **Transmission** – the encrypted identifier is broadcast over BLE (Bluetooth Low Energy) using *anonymous advertising* that does not contain any biometric values.  The receiving wristband, if paired and consented, decrypts the identifier and reproduces the same envelope on its actuator.
4. **Privacy‑first design** – no raw heart‑rate, skin‑conductance, or location data leave the device.  Only the fact *"a token was sent at time T"* is communicated, and the receiver can choose to ignore it.

## Parts
| Component | Example part | Reason / spec |
|-----------|--------------|----------------|
| MCU + BLE | Nordic **nRF52840** (ARM Cortex‑M4, 64 MHz) | Integrated radio, low‑power, enough flash for encryption library. |
| Haptic actuator | **Linear Resonant Actuator** (e.g., Nidec‑Copal **LRA‑10‑150**) | Operates reliably at 150‑250 Hz, provides smooth amplitude control via PWM. |
| Power source | Li‑Po 150 mAh (3.7 V) button cell | ~2 weeks of intermittent use (≈10 tokens/day). |
| Battery‑management | MCP73831 charger + protection circuit | Safe charging via USB‑C micro. |
| Enclosure | Silicone wrist‑band (medical‑grade, hypoallergenic) with a small rigid insert for PCB. |
| PCB | 2‑layer FR‑4, 30 mm × 40 mm, components surface‑mounted. |
| Sensors (optional) | PPG LED + photodiode (for optional self‑calibration of calm state) | Not required for token generation; data never leaves device. |
| Buttons | Tactile SPST (2 mm travel) for token initiation and pairing mode. |
| Encryption | AES‑128 CCM (provided by nRF SDK) for token ID. |

## How to test it
1. **Hardware validation**
   - Use an accelerometer (e.g., ADXL345) to record the vibration waveform on the wristband. Verify carrier frequency is within 150‑250 Hz (±5 %).
   - Measure the amplitude envelope: rise from 0 % to 100 % in 5 s, then fall back to 0 % in 5 s. Confirm linearity (R² > 0.98).
2. **Adaptation test** (based on Gescheider 1990, Verrillo 1983)
   - Apply continuous 200 Hz vibration at 70 % amplitude for 5 min. Record detection threshold before and after using a forced‑choice psychophysics task. Expect a threshold shift of 10‑25 dB, confirming the need for a *slow* envelope rather than a constant tone.
3. **Transmission latency**
   - Trigger a token on Device A, capture the timestamp, and record when Device B reproduces the envelope (audio‑recorded via a contact microphone). Latency should be <200 ms.
4. **Privacy test**
   - Sniff BLE advertisements with a generic scanner (e.g., Ubertooth). Verify that only an encrypted UUID is visible and no biometric data is present.
5. **User perception**
   - Recruit 12 participants (6 couples). Each partner sends a token while engaged in a video call. After each token, participants rate perceived closeness on a 7‑point Likert scale. This exploratory test does *not* claim efficacy; it simply records the distribution of responses.

## Risks and limits
- **Sensory adaptation**: After several minutes of repeated tokens, the Pacinian channel may raise the detection threshold (10‑25 dB). Mitigation: enforce a minimum inter‑token interval of 30 s.
- **Battery drain**: Frequent high‑amplitude bursts reduce battery life; limit to ≤10 tokens per hour.
- **Skin irritation**: Prolonged contact with silicone may cause irritation for sensitive users; offer a breathable cover.
- **Privacy breach**: If pairing keys are compromised, an attacker could replay tokens. Use rotating session keys (re‑key every 24 h).
- **Limited therapeutic claim**: The device only conveys a *calm* sensation; it is **not** a medical device and makes no claim to treat anxiety, sleep disorders, or cardiovascular conditions.

## Open questions
1. **Optimal envelope shape** – linear vs. exponential rise/fall; does one feel more “natural”?
2. **Cross‑modal reinforcement** – does pairing the token with a brief visual cue improve detection without increasing adaptation?
3. **Cultural perception** – are slow haptic pulses interpreted similarly across cultures?
4. **Effect on relationship closeness** – larger, well‑controlled studies are needed to assess whether tokens increase reported intimacy.
5. **Scalability to group settings** – can a token be broadcast to multiple consenting receivers without overload?

## What makes it new
- Introduces a *discrete* haptic token with a **5 s rise / 5 s fall envelope** on a **mid‑frequency carrier**, distinct from continuous vibration or simple heartbeat‑sharing wearables.
- **Privacy‑first communication**: only an encrypted identifier is transmitted; no raw physiological data leaves the device.
- Combines **vibrotactile adaptation knowledge** (ensuring perceptibility) with a **philosophical intent** – a momentary, intentional touch rather than constant monitoring.

## Viability
- **Who it helps**: Long‑distance partners, remote caregivers, and friends who want a low‑burden way to share a moment of calm.
- **What it takes to build**: Off‑the‑shelf components listed above, a PCB fab run of ~20 pcs, and basic firmware (≈200 lines of C).  Assembly can be done with a reflow oven or hand‑soldering for prototypes.
- **Rough cost** (per unit, low‑volume prototype):
  - MCU + BLE: $5.00
  - LRA actuator: $3.00
  - Battery & charger: $2.00
  - PCB (fabrication + assembly): $4.00
  - Silicone band: $2.00
  - Miscellaneous (buttons, connectors, enclosure): $2.00
  - **Total ≈ $18‑$20**
- **Easiest first test**: Build a single wristband that generates the token on button press and logs the envelope waveform to a PC via serial. Verify the 5 s linear rise/fall and carrier frequency; no second device is needed for the initial hardware validation.

---
*All cited physiological effects (e.g., HR reduction from ASMR, vibrotactile adaptation thresholds) are reported with their evidence grade: ASMR studies – **moderate** (n = 30‑40, controlled, peer‑reviewed); vibrotactile adaptation – **strong** (multiple laboratory experiments, n > 10, repeatable). No medical efficacy claims are made.*