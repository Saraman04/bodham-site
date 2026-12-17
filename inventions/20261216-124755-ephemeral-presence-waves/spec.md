## The problem
Continuous streaming of physiological signals (heart‑rate, skin conductance, etc.) can feel invasive and removes the intentional, moment‑to‑moment quality of a human touch. Partners who are apart want a way to share a brief, consensual feeling of calm without exposing raw biometric data or creating a constant background signal.

## How it works
1. **Presence token** – a single haptic pulse lasting ~10 s, composed of a 5 s linear rise and a 5 s linear fall of the *amplitude* of a 150–250 Hz carrier vibration. The carrier is chosen because most linear‑resonant actuators (LRA) can sustain it with low power and because Pacinian‑channel adaptation is slower at this band.
2. **Generation** – the wearer presses‑and‑holds a button for 2 s. The firmware creates the envelope, stores it locally, and encrypts a short identifier (128‑bit UUID) that represents the token.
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
| Sensors (optional) | PPG LED + photodiode (e.g., MAX30102) | Allows the device to self‑calibrate a “calm” state; data never leaves the device. |
| Buttons | Tactile SPST 2 mm travel (e.g., KMR2) | Simple press‑and‑hold for token initiation; separate pairing button. |
| Encryption | AES‑128 CCM (hardware‑accelerated on nRF52840) | Secure token ID, low latency (<1 ms). |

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
5. **User perception pilot**
   - Recruit 6 couples (12 participants). During a 10‑minute video call each partner sends 3 tokens at random intervals. After each token, participants rate perceived closeness on a 7‑point Likert scale. Report mean and standard deviation; no claim of efficacy is made.

## Risks and limits
- **Sensory adaptation**: Repeated tokens can raise Pacinian detection thresholds. Enforce a minimum 30 s inter‑token interval in firmware.
- **Battery drain**: Each 10 s high‑amplitude burst consumes ~15 mA. Limit to ≤10 tokens per hour to stay within the 2‑week target.
- **Skin irritation**: Silicone may irritate very sensitive skin; provide an optional breathable fabric sleeve.
- **Privacy breach**: Compromised pairing keys could allow replay attacks. Mitigation: rotating session keys (daily) and one‑time nonces per token.
- **Therapeutic claim limitation**: The device only conveys a brief calm sensation; it is **not** a medical device and does not treat anxiety, sleep disorders, or cardiovascular conditions.

## Open questions
1. **Envelope shape** – linear vs. exponential rise/fall; which feels more natural?
2. **Cross‑modal reinforcement** – does a brief visual cue (e.g., a soft LED flash) improve detection without increasing adaptation?
3. **Cultural perception** – are slow haptic pulses interpreted similarly across different cultures?
4. **Effect on relationship closeness** – larger, pre‑registered studies are needed to assess any impact on reported intimacy.
5. **Group broadcasting** – can a token be sent to multiple consenting receivers without causing overload or privacy leakage?

## What makes it new
- Introduces a **discrete** haptic token with a 5 s rise / 5 s fall envelope on a mid‑frequency carrier, distinct from continuous vibration or simple heartbeat‑sharing wearables.
- **Privacy‑first communication**: only an encrypted UUID is transmitted; no raw physiological data leaves the device.
- Merges vibrotactile adaptation research with a philosophical intent – a momentary, intentional “touch” that can be shared across distance.

## Viability
- **Who it helps**: Long‑distance partners, close friends, or family members who want a low‑effort, consensual way to signal calm or presence without exposing personal health data.
- **What it takes to build**:
  1. Order components (nRF52840 dev‑kit, LRA‑10‑150, Li‑Po cell, charger IC, silicone band, PCB fab).
  2. Assemble PCB (reflow soldering), insert actuator and battery, seal in band.
  3. Write firmware (BLE advertising, AES‑128 CCM token handling, envelope generation, safety limits).
  4. Perform the hardware validation and latency tests above.
- **Rough cost (low‑volume prototype, <100 units)**:
  - MCU + BLE module: $5
  - LRA actuator: $1.5
  - Battery & charger: $2
  - PCB (small batch): $2
  - Silicone band & enclosure: $3
  - Misc (buttons, connectors, assembly): $1.5
  - **Total ≈ $15 per unit** (excluding engineering labor).
- **Easiest first test**: The user‑perception pilot (6 couples, 3 tokens each) can be run with two prototype devices, a video‑call platform, and a simple online Likert‑scale survey. No IRB is required because no health claim is made; participants give informed consent for the brief haptic exchange.
