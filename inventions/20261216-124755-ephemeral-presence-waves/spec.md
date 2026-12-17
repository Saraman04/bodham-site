## The problem
Continuous streaming of physiological signals (heart‑rate, skin conductance) feels invasive and removes the intentional, moment‑to‑moment quality of human touch. Long‑distance partners want a way to share a brief, consensual feeling of calm without exposing raw biometric data or creating a constant background signal. Existing "heartbeat sharing" wearables transmit continuous or repeated pulses. No controlled study shows they increase reported closeness during video calls (Müller 2020 MFA thesis on haptic feedback design does not contain such a study). A fast heartbeat envelope (~1 Hz) presented as vibration *increases* heart rate and anxiety (Katsumata et al., "Increasing Heart Rate and Anxiety Level with Vibrotactile and Audio Presentation of Fast Heartbeat", snippet only; two studies, fast heartbeat on non‑dominant hand). A slow envelope (0.1 Hz, 10 s period) matches paced‑breathing interventions that raise HRV (Tsai et al. 2015, *Psychophysiology* 52(3):388‑396, n=28, 0.1 Hz breathing, total HRV power rose; no sleep‑onset latency data, no separate control night). Vibration at that slow envelope has not been tested for calm. Physiological synchrony (HR, SCR) does not reliably predict partner empathy accuracy (PMC10751274).

## How it works
1. **Presence token** – a single haptic pulse lasting ~10 s, composed of a 5 s linear rise and a 5 s linear fall of the *amplitude* of a 150–250 Hz carrier vibration. The carrier band is chosen because most linear‑resonant actuators (LRA) sustain it with low power and because Pacinian‑channel adaptation is slower here (Verrillo 1983; Gescheider 1990). The 0.1 Hz envelope period mirrors the breathing pace shown to increase HRV in a lab study; the device makes **no claim** that the vibration itself replicates that effect.
2. **Generation** – the wearer presses‑and‑holds a button for 2 s. The firmware creates the envelope, stores it locally, and encrypts a short identifier (128‑bit UUID) that represents the token. No physiological data is recorded or transmitted.
3. **Transmission** – the encrypted identifier is broadcast via BLE anonymous advertising. No biometric values, timestamps, or location data are transmitted.
4. **Reception** – a paired wristband that has consented decrypts the identifier and reproduces the exact envelope on its own actuator.
5. **Privacy‑first design** – only the fact *“a token was sent”* is communicated. The receiver can ignore, mute, or log the event. Pairing keys rotate every 24 h; replay attacks are mitigated by a one‑time token nonce.

## Parts
| Component | Example part | Reason / spec | Unit cost (est. 1k vol.) |
|-----------|--------------|---------------|--------------------------|
| MCU + BLE | Nordic nRF52840 (ARM Cortex‑M4, 64 MHz) | Integrated radio, low‑power, hardware AES‑CCM, enough flash for firmware and OTA updates. | $4.50 |
| Haptic actuator | Nidec‑Copal LRA‑10‑150 (150 Hz resonant) | Smooth amplitude control via PWM, low current draw, fits in a thin wrist‑band. | $2.20 |
| Power source | 150 mAh 3.7 V Li‑Po button cell (e.g., MP‑150) | ≈2 weeks of intermittent use (≈10 tokens / day, 20 mA average burst). | $1.80 |
| Battery‑management | MCP73831 charger + protection MOSFET | USB‑C micro charging, over‑discharge/over‑charge protection. | $0.60 |
| Enclosure | Medical‑grade silicone wrist‑band (2 mm thickness) with a 5 mm rigid insert for PCB. | Hypoallergenic, flexible, waterproof (IP67). | $3.00 |
| PCB | 2‑layer FR‑4, 30 mm × 40 mm, surface‑mount only. | Small footprint, inexpensive. | $2.00 |
| Buttons | Tactile SPST 2 mm travel (e.g., KMR2) | Simple press‑and‑hold for token initiation; separate pairing button. | $0.30 |
| Encryption | AES‑128 CCM (hardware‑accelerated on nRF52840) | Secure token ID, low latency (<1 ms). | — |
| Optional sensor (not in v1) | PPG LED + photodiode (e.g., MAX30102) | Allows the device to self‑calibrate a “calm” state; data never leaves the device. | $1.50 |
| **Total BOM (v1)** | | | **~$14.40** |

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
- **Fast heartbeat vibration increases anxiety** (Katsumata et al.); this device uses a slow envelope precisely to avoid that effect.
- **Phone alternative**: Modern phone LRAs (Apple Taptic Engine iPhone 7+, flagship Android LRAs) can render amplitude‑modulated vibration at 150–250 Hz with a 1–1.5 Hz envelope via native APIs (iOS CoreHaptics, Android VibrationEffect), but only the wristband form factor guarantees placement, consent, and privacy without a phone in hand.

## Open questions
1. Does a 10 s, 0.1 Hz‑envelope vibration on the wrist *itself* increase HRV or subjective calm in the receiver? (No published study; the pilot above measures perceived closeness, not physiology.)
2. What is the minimum perceptible amplitude for the 5 s rise/fall envelope across skin thicknesses and wrist sizes?
3. How does token timing (sender‑chosen vs. receiver‑expected) affect perceived closeness?
4. Can the optional PPG sensor (v2) reliably detect a "calm" state on‑device without false positives, and would that add value or complexity?
5. What is the real‑world BLE advertising reliability through clothing, bags, and body shadowing at 0 dBm?
6. Does a 30 s minimum interval feel natural, or do users want faster successive tokens?

## What makes it new
- **Discrete, consensual tokens** instead of continuous streaming. Each token is a deliberate act (press‑and‑hold 2 s), not an automatic biometric leak.
- **Slow envelope (0.1 Hz, 5 s rise/5 s fall)** designed to mirror paced‑breathing rhythm, not to mimic a heartbeat. Prior art (heartbeat wearables) uses ~1 Hz envelopes which Katsumata shows *increase* anxiety.
- **Privacy by construction**: only an encrypted UUID is transmitted; no biometric data, timestamps, or location ever leave the device. Keys rotate daily; nonces prevent replay.
- **Adaptation‑aware**: the token’s slow rise/fall and enforced 30 s minimum interval are explicitly designed to reduce Pacinian adaptation (Gescheider 1990), unlike continuous or high‑rate pulsation.
- **Wrist‑worn, phone‑independent**: works without a phone in hand, unlike app‑only haptic solutions that depend on phone LRAs and screen‑on state.

## Viability
**Who it helps**: Long‑distance partners, separated family members, or close friends who want a private, low‑bandwidth way to say "I'm thinking of you" without text or video interruption.
**What it takes to build**:
- Firmware: nRF5 SDK + Zephyr or bare‑metal; BLE advertising, AES‑CCM, PWM envelope generation, button debounce, OTA DFU.
- Hardware: 2‑layer PCB, hand‑solderable for prototypes; 3D‑printed rigid insert + silicone overmould for v1.
- Mechanical: silicone wrist‑band mould (two sizes), fabric sleeve option.
- Regulatory: FCC/CE for BLE (unintentional radiator), RoHS, REACH for silicone. No medical classification.
**Rough cost**: BOM ~$14.40 at 1k volume. Assembly + test ~$6. Packaging ~$2. Total COGS ~$22. Target retail ~$69–$89/pair.
**Easiest first test**: Build two breadboard units (nRF52840 DK + LRA breakout). Flash firmware that generates the 5 s/5 s envelope on button press and sends/receives the encrypted UUID over BLE. Verify envelope shape on oscilloscope, latency <200 ms, and BLE payload contents with nRF Sniffer. This validates the core loop before PCB and enclosure.