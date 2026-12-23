# The Town‑Shake Oracle (Oráculo de la Plaza)

## The problem
Small villages often need to allocate duties, schedule festivals, or resolve disputes by chance. When the outcome is produced by an abstract digital lottery ("the computer chose"), villagers feel the process is detached from their lived environment, which can lower perceived fairness and compliance. While technical randomness is easy to achieve, the *psychological* acceptance of the result depends on the perceived connection between the source of chance and the community itself.

## How it works
To ensure transparency and test the impact of provenance, the system uses a two-stage commitment involving a public seed and local environmental noise.

1.  **Pre-commitment** – At a pre-announced time, the ESP32 fetches a random seed from a public beacon (e.g., Cloudflare’s League of Entropy). The system immediately publishes the **SHA-256 hash of this seed** to a public community board. This locks the seed before any local data is captured.
2.  **Capture** – A high-sensitivity geophone (SM-24) bolted under a central plaza stone captures 5 seconds of ambient vibration (e.g., footsteps, bells). The signal is passed through an instrumentation amplifier and a 16-bit ADC to produce a 48 kHz PCM waveform.
3.  **Combination** – The ESP32 computes the final lot by hashing the combination of the pre-committed seed and the raw waveform: `Final_Hash = SHA-256(Seed + Raw_Waveform)`.
4.  **Public display** – The first 32 bits of the `Final_Hash` are displayed on a brass-faced 10-digit odometer. Six oil-lamp modules flash the binary representation of the chosen index for ritual visibility.
5.  **Reveal** – After the decision, the raw 5-second waveform (FLAC) and the original seed are published. Anyone can verify that `SHA-256(Seed + Revealed_Waveform)` matches the `Final_Hash` displayed on the odometer.
6.  **Provenance experiment** – To test if the narrated origin of chance affects acceptance, two groups are used:
    *   **Local Group** – Receives a lot described as "drawn from our own shaking."
    *   **Remote Group** – Receives a lot from the same logic but described as "drawn from a distant server."

### Minimal commit-and-reveal logic (Python pseudocode)
python
import hashlib

def get_pre_commitment():
    # 1. Fetch seed from public source
    seed = b"beacon_seed_example_12345"
    # 2. Publish Hash(seed) to lock the seed
    commitment = hashlib.sha256(seed).hexdigest()
    print(f"PRE-COMMITMENT HASH: {commitment}")
    return seed

def record_geophone(duration=5, rate=48000):
    # Simulating 16-bit (2-byte) PCM capture
    # 5s * 48000 samples/s * 2 bytes = 480,000 bytes
    return b"\x00\x01" * (duration * rate)

def generate_lot(seed, raw_data):
    # Combine locked seed with local entropy
    return hashlib.sha256(seed + raw_data).hexdigest()

# Execution Flow
seed = get_pre_commitment()
raw_data = record_geophone()
result = generate_lot(seed, raw_data)
print(f"FINAL LOT HASH: {result}")
# Verification: hashlib.sha256(seed + raw_data).hexdigest() == result


## Parts
| Component | Example part | Qty | Specs | Approx. cost (USD) |
|-----------|--------------|-----|-------|-------------------|
| Geophone | SM‑24 | 1 | Sensitivity ≈ 28.8 V/m·s, 10‑240 Hz | 100 |
| Analog Front-End | INA128 + ADC | 1 | Instrumentation amp + 16-bit ADC | 60 |
| Microcontroller | ESP32‑DevKitC | 1 | 240 MHz, built‑in SHA‑256, Wi‑Fi | 10 |
| Odometer | 10‑digit brass-faced | 1 | 0‑9,999,999,999 display | 70 |
| Power | Solar + LiFePO₄ | 1 set | 10 W panel, 12 Ah battery | 70 |
| Oil‑lamp modules | LED‑wick hybrid | 6 | Amber hue, 3 V DC, MOSFET control | 50 |
| Enclosure | Powder‑coated steel | 1 | IP66 rated, 30x20x15 cm | 40 |
| Hardware | Wiring & bolts | - | UV-stable, stainless steel | 30 |
| **Total** | | | | **≈ $430** |

## How to test it
1.  **Participant Recruitment** – Recruit two separate groups of 20 people (Group A and Group B).
2.  **Pre-registration** – List the decision (e.g., festival dates) on a community board before the draw.
3.  **The Draws**
    *   **Local (Group A)**: Perform the full geophone process; frame as "our shaking."
    *   **Remote (Group B)**: Use the same PRNG and mapping, but use a Cloudflare beacon hash as the seed; frame as "a distant server."
4.  **Survey** – Participants rate (on 7-point Likert scales): (1) Perceived fairness, (2) Willingness to comply, (3) Sense of community connection.
5.  **Data analysis** – Run an **independent-samples t-test** (α = 0.05) for each of the three metrics to compare Group A vs. Group B.
6.  **Verification** – A third party re-runs the script with the published seed and waveform to confirm the hash.

## Risks and limits
* **Signal Attenuation** – Paving can damp vibration. *Mitigation:* Mount geophone in a shallow trench with a 200g steel coupling mass.
* **Operator Grinding** – Since the waveform is recorded after the seed is committed, an operator could record several 5-second clips to find a result that favors them. *Mitigation:* The recording must be performed in a public setting or the audio file must be immediately uploaded to a public repository with a verifiable timestamp.
* **Weather** – Moisture in the electronics. *Mitigation:* IP66 rated enclosure.

## Open questions
* Does providing *auditory* feedback (playing the 5s recording back to the crowd) significantly increase the "provenance effect" compared to just describing it?
* Does the perceived legitimacy scale with the complexity of the technical explanation provided to the villagers?

## What makes it new
It is not a new entropy source, but a **provenance experiment**. It treats the *narrative origin* of randomness as a variable in social compliance, turning a technical tool into a psychological lever for communal fairness.

## Viability
* **Who it helps**: Small municipalities, religious organizations, and community cooperatives.
* **What it takes to build**: Basic ESP32 programming, analog signal conditioning (op-amps/ADCs), and mechanical mounting.
* **Rough cost**: ~$430.
* **The easiest first test**: A psychological pilot using a smartphone microphone and a web-based randomizer to compare acceptance of "local sound" versus "cloud randomness" before building any custom hardware.