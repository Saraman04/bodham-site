# The Town‑Shake Oracle (Oráculo de la Plaza)

## The problem
Small villages often need to allocate duties, schedule festivals, or resolve disputes by chance. When the outcome is produced by an abstract digital lottery ("the computer chose"), villagers feel the process is detached from their lived environment, which can lower perceived fairness and compliance. The gap is not technical—randomness is still random—but psychological: people trust a result more when the source feels *theirs*.

## How it works
1. **Capture ambient vibration** – A high-sensitivity geophone (SM-24 type, frequency response 10 Hz to 240 Hz) is bolted under the plaza stones. It records a 5-second window of raw seismic data at dusk.
2. **Commitment** – The ESP32 computes a **SHA-256 hash** of the raw sample. To prevent "sample hunting" (where an operator tries different 5-second windows to find a favorable result), the **full 64-character hex hash** is immediately printed or displayed on a public screen. This serves as the immutable cryptographic commitment.
3. **Ritual Display** – A 10-digit brass-faced digital odometer displays the first 32 bits of that hash as a decimal integer. This provides a tangible, human-readable "seed number" for the town to associate with the event.
4. **Derive the lot** – The full hash is fed to a deterministic PRNG (e.g., ChaCha20) to produce the result. The final choice is signaled by **six warm oil lamps** (or LED emulations) that flicker and settle into a binary pattern representing the winning lot.
5. **Provenance experiment** – Two identical draws are performed in parallel to test the "provenance effect":
   - **Local draw** – described as "drawn from our own shaking" (using the plaza sensor).
   - **Remote draw** – described as "drawn from a distant server" (e.g., Cloudflare’s League of Entropy).
   Participants rate each draw on fairness and willingness to comply.

## Parts
| Component | Example part | Qty | Specs | Rough cost (USD) |
|-----------|--------------|-----|-------|-------------------|
| Geophone | SM-24 | 1 | Sensitivity $\approx$ 28.8 V/m/s, 10-240 Hz | 120 |
| Microcontroller | ESP32-DevKitC | 1 | 240 MHz, built-in SHA-256 | 10 |
| Digital Odometer | 10-digit LED/LCD | 1 | Custom brass-faced enclosure, 10 digits | 80 |
| Power | 12V Solar + Battery | 1 set | Continuous night operation | 80 |
| Oil-lamp units | LED/Wick hybrid | 6 | Amber hue, binary state output | 60 |
| Enclosure | Weather-proof steel | 1 | IP66 rating | 40 |
| Wiring & Mounting | – | – | – | 40 |
| **Total (prototype)** | – | – | – | **\approx $430** |

## How to test it
1. **Recruit participants** – Select two village councils (Council A and Council B), with approximately 15 members each.
2. **Pre-register** – Publish the list of duties (e.g., "cleaning the fountain") before any draws occur.
3. **Execute Local Arm** – Use the plaza sensor to assign duties for Council A. Show the full hash, the odometer, and the lamp ritual.
4. **Execute Remote Arm** – Use a remote beacon to assign duties for Council B. Show the result on a standard screen.
5. **Survey** – Immediately after the assignment, ask participants to rate on a 7-point Likert scale:
   - Perceived fairness of the result
   - Willingness to perform the assigned duty
   - Sense of community connection
6. **Analyze** – Compare the means between the Local and Remote arms using a t-test to see if the "provenance" of the randomness increased acceptance.

## Risks and limits
* **Signal attenuation** – Dense paving can damp vibrations. Mitigation: Place the geophone in a shallow trench with a $\approx 200$g coupling mass.
* **Active tampering** – Coordinated rhythmic stamping. Countermeasure: Randomize the capture start time within a 30-second window announced seconds before capture.
* **Hash brute-forcing** – If only a short prefix is shown, an operator could manipulate the sample. Mitigation: The full SHA-256 hash must be published first.
* **Power outage** – Mitigation: Battery capacity sized for $\ge$ 48h autonomy.

## Open questions
1. **Ritual vs. Source** – Does the binary lamp flicker contribute more to acceptance than the story of the geophone?
2. **Entropy threshold** – What minimum RMS vibration level is required to ensure the seed is statistically uniform?
3. **Scalability** – Would the effect increase if the geophone were placed under a specific landmark (e.g., the town bell)?

## What makes it new
Standard randomness beacons provide entropy but no social context. The Town-Shake Oracle couples **provable randomness** (commit-then-reveal) with a **local, tangible ritual** and explicitly tests the *provenance effect*: whether narrating the origin of chance as “our own shaking” increases perceived fairness and compliance.

## Viability
* **Who it helps** – Small municipalities, community cooperatives, and social organizations requiring high-trust, low-conflict decision-making.
* **What it takes to build** – A single sensor installation, an ESP32, and a visual display unit.
* **Rough cost** – \$430 for a functional prototype.
* **Easiest first test** – A laboratory setup using a vibration table and two groups of participants to test the framing effect (Local vs. Remote) in a controlled environment.