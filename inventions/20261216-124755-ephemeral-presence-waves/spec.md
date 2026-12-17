## The problem
Continuous streaming of physiological signals (heart‑rate, skin conductance, etc.) can feel invasive and removes the intentional, moment‑to‑moment quality of a human touch. Partners who are apart want a way to share a brief, consensual feeling of calm without exposing raw biometric data or creating a constant background signal. Existing "heartbeat sharing" wearables transmit continuous or repeated pulses; no controlled study shows they increase reported closeness during video calls (Müller 2020 MFA thesis, no such study found). Vibrotactile presentation of a *fast* heartbeat (≈1 Hz envelope) *increases* heart rate and anxiety (Katsumata et al., "Increasing Heart Rate and Anxiety Level with Vibrotactile and Audio Presentation of Fast Heartbeat"). A slow envelope (0.1 Hz, 10 s period) matches paced‑breathing interventions that raise HRV (Tsai et al. 2015, *Psychophysiology* 52(3):388‑396, n=28, 0.1 Hz breathing), but vibration at that envelope has not been tested for calm.

## How it works
1. **Presence token** – a single haptic pulse lasting ~10 s, composed of a 5 s linear rise and a 5 s linear fall of the *amplitude* of a 150–250 Hz carrier vibration. The carrier band is chosen because most linear‑resonant actuators (LRA) sustain it with low power and because Pacinian‑channel adaptation is slower here (Verrillo 1983; Gescheider 1990). The 0.1 Hz envelope period mirrors the breathing pace shown to increase HRV; the device makes no claim that the vibration itself replicates that effect.
2. **Generation** – the wearer presses‑and‑holds a button for 2 s. The firmware creates the envelope, stores it locally, and encrypts a short identifier (128‑bit UUID) that represents the token. No physiological data is recorded or transmitted.
3. **Transmission** – the encrypted identifier is broadcast via BLE anonymous advertising. No biometric values, timestamps, or location data are transmitted.
4. **Reception** – a paired wristband that has consented decrypts the identifier and reproduces the exact envelope on its own actuator.
5. **Privacy‑first design** – only the fact *“a token was sent”* is communicated. The receiver can ignore, mute, or log the event. Pairing keys rotate every 24 h; replay attacks are mitigated by a one‑time token nonce.

## Parts
| Component | Example part | Reason / spec |
|-----------|--------------|---------------|
| MCU + BLE | Nordic nRF52840 (ARM Cortex‑M4, 64 MHz) | Integrated radio, low‑power, hardware AES‑CCM, enough flash for firmware and OTA updates. |
| Haptic actuator | Nidec‑Copal LRA‑10‑150 (150 Hz resonant) | Smooth amplitude control via PWM, low current draw, fits in a thin wrist‑band. |
| Power source | 150 mAh 3.7 V Li‑Po button cell (e.g., MP‑150) | ≈2 weeks of intermittent use (≈10 tokens / day, 20 mA average burst). |
| Battery‑management | MCP73831 charger + protection MOSFET | USB‑C micro charging, over‑discharge/over‑charge protection. |
| Enclosure | Medical‑grade silicone wrist‑band (2 mm thickness) with a 5 mm rigid insert for PCB. | Hypoallergenic, flexible, waterproof (IP67). |
| PCB | 2‑layer FR‑4, 30 mm × 40 mm, surface‑mount only. | Small footprint, inexpensive (~$2 in volume). |
| Buttons | Tactile SPST 2 mm travel (e.g., KMR2) | Simple press‑and‑hold for token initiation; separate pairing button. |
| Encryption | AES‑128 CCM (hardware‑accelerated on nRF52840) | Secure token ID, low latency (<1 ms). |
| Optional sensor (not in v1) | PPG LED + photodiode (e.g., MAX30102) | Allows the device to self‑calibrate a “calm” state; data never leaves the device. |

## How to test it
1. **Hardware validation**
   - Attach an ADXL345 (±2 g range) to the actuator housing. Record vibration for 15 s. Verify carrier frequency 150–250 Hz (±5 %).
   - Fit the recorded amplitude envelope to a linear model; require R² > 0.98 for both rise and fall phases.
2. **Adaptation test** (based on Gescheider 1990, Verrillo 1983)
   - Continuous 200 Hz vibration at 70 % amplitude for 5 min. Use a two‑alternative forced‑choice (2AFC) detection task before and after to measure threshold shift (expect 10–25 dB increase).
   - Repeat with the 5 s rise/5 s fall token every 30 s for 10 min. Threshold shift should be ≤5 dB, confirming reduced adaptation.
3. **Envelope latency test**
   - Trigger a token on Device A, capture the MCU timestamp (±1 ms). Record the moment Device B starts vibrating with a contact microphone and a high‑sample‑rate recorder. End‑to‑end latency must be <200 ms.
4. **Privacy test**
   - Scan BLE advertisements with an Ubertooth or similar sniffer. Confirm payload contains only an encrypted UUID (16 bytes) and no readable biometric fields.
5. **User perception pilot** (wellness, not medical)
   - Recruit 6 couples (12 participants). During a 10‑minute video call each partner sends 3 tokens at random intervals. After each token, participants rate perceived closeness on a 7‑point Likert scale. Report mean and standard deviation; no claim of efficacy is made.

## Risks and limits
- **Sensory adaptation**: Repeated tokens can raise Pacinian detection thresholds. Enforce a minimum 30 s inter‑token interval in firmware.
- **Battery drain**: Each 10 s high‑amplitude burst consumes ~15 mA. Limit to ≤10 tokens per hour to stay within the 2‑week target.
- **Skin irritation**: Silicone may irritate very sensitive skin; provide an optional breathable fabric sleeve.
- **Privacy breach**: Compromised pairing keys could allow replay attacks. Mitigation: rotating session keys (daily) and one‑time nonces per token.
- **No therapeutic claim**: The device only conveys a brief haptic sensation; it is **not** a medical device and does not treat anxiety, sleep disorders, or cardiovascular conditions. The 0.1 Hz envelope matches a breathing pace that raised HRV in a lab study (Tsai 2015, n=28); vibration at that envelope has not been tested for similar effects.
- **Fast heartbeat vibration increases anxiety** (Katsumata et al.); this device uses a slow envelope precisely to avoid that pattern.

## Open questions
1. **Envelope shape** – linear vs. exponential rise/fall; which feels more natural? (No published comparison found.)
2. **Cross‑modal reinforcement** – does a brief visual cue (e.g., a soft LED flash) improve detection without increasing adaptation?
3. **Cultural perception** – are slow haptic pulses interpreted similarly across different cultures?
4. **Effect on relationship closeness** – larger, pre‑registered studies are needed to assess any impact on reported intimacy; existing heartbeat‑sharing studies show no consistent link to empathy accuracy (PMC10751274).
5. **Group broadcasting** – can a token be sent to multiple consenting receivers without causing overload or privacy leakage?

## What makes it new
- Introduces a **discrete** haptic token with a 5 s rise / 5 s fall envelope on a mid‑frequency carrier, distinct from continuous vibration or simple heartbeat‑sharing wearables.
- **Privacy‑first communication**: only an encrypted UUID is transmitted; no raw physiological data leaves the device.
- Merges vibrotactile adaptation research with a philosophical intent – a momentary, intentional “touch” that can be shared across distance.
- Envelope period (0.1 Hz) matches a paced‑breathing frequency shown to increase HRV (Tsai 2015), but the device makes no claim that vibration replicates that effect.

## Viability
**Who it helps**: Long‑distance partners, close friends, or family members who want a low‑effort, consensual way to share a moment of calm without continuous biometric streaming.

**What it takes to build** (v1, two units):
- 2× nRF52840 DK ($49 each) or custom PCB ($2 + $15 assembly in low volume)
- 2× LRA‑10‑150 ($3 each)
- 2× 150 mAh Li‑Po ($4 each)
- 2× MCP73831 charger boards ($1 each)
- Silicone wrist‑band blanks ($5 each)
- 3D‑printed rigid inserts ($2 each)
- Firmware: ~2 weeks for one engineer (BLE advertising, AES‑CCM, envelope generation, 30 s lockout)
- Total parts per unit: ~$25–$35 at 10‑unit scale; ~$15 at 1,000‑unit scale.

**Rough cost**: $50–$70 per pair for a hand‑built prototype batch; $30–$40 per pair at small‑batch manufacturing.

**Easiest first test**: Build one transmitter + one receiver on nRF52840 DKs. Flash firmware that sends a fixed 10 s linear envelope on button press. Verify envelope shape with ADXL345 and end‑to‑end latency <200 ms. This validates the core radio‑to‑haptic path before custom PCB.