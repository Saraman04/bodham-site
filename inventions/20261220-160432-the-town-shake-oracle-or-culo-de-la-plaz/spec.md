# The Town‑Shake Oracle (Oráculo de la Plaza)

## The problem
Small villages often need to allocate duties, schedule festivals, or resolve disputes by chance. When the outcome is produced by an abstract digital lottery ("the computer chose"), villagers feel the process is detached from their lived environment, which can lower perceived fairness and compliance. The gap is not technical—randomness is still random—but psychological: people trust a result more when the source feels *theirs*.

## How it works
1. **Capture ambient vibration** – A high-sensitivity geophone (e.g., SM-24 type, sensitivity 28.8 V/m/s) is bolted under the plaza stones. It records a 5-second window of raw seismic data at dusk.
2. **Hash & Commit** – Immediately after the window closes, the ESP32 computes a **SHA-256 hash** of the raw sample. To provide a visible commitment, the first 32 bits of the hash are converted to a decimal integer and displayed on a **10-digit brass-faced digital odometer**. Because this number is shown *before* the full data is revealed, it serves as a cryptographic commitment: the value cannot be changed once it is visible to the public.
3. **Reveal** – The raw vibration sample and the full 64-character hex hash are then streamed to a public screen or printed. Villagers can verify that the 10-digit number on the odometer matches the prefix of the full hash, proving the seed was not altered.
4. **Derive the lot** – The full hash is fed to a deterministic PRNG (e.g., ChaCha20) to produce a list of numbers that map to pre-registered duties. The mapping is announced only *after* the reveal.
5. **Provenance experiment** – Two identical draws are performed in parallel:
   - **Local draw** – described as "drawn from our own shaking" and shown via the odometer.
   - **Remote draw** – described as "drawn from a distant server" (e.g., Cloudflare’s League of Entropy) and shown on a separate board.
   Villagers rate each draw on fairness, willingness to comply, and sense of community.

## Parts
| Component | Example part | Qty | Specs | Rough cost (USD) |
|-----------|--------------|-----|-------|-------------------|
| Geophone | SM-24 (or similar) | 1 | Sensitivity $\approx$ 28.8 V/m/s, 0-50 Hz | 120 |
| Microcontroller | ESP32-DevKitC | 1 | 240 MHz, built-in SHA-256 | 10 |
| Digital Odometer | 10-digit LED/LCD | 1 | Custom brass-faced enclosure, 10 digits (up to 4,294,967,295) | 80 |
| Power | 12V Solar + Battery | 1 set | Continuous night operation | 80 |
| Oil-lamp emulation | 6 LED lamps | 6 | 40W equivalent, amber hue | 60 |
| Enclosure | Weather-proof steel | 1 | IP66 rating | 40 |
| Wiring & Mounting | – | – | – | 40 |
| **Total (prototype)** | – | – | – | **\approx $430** |

## How to test it
1. **Select two groups** – e.g., two village councils (Council A and Council B) with similar size (\approx 15 members each).
2. **Pre-register the task list** – Publish the list of duties *before* the first draw.
3. **Run the protocol** – At dusk, perform the Local draw (plaza sensor) and the Remote draw (public beacon). Record the odometer reading, full hash, and assignment.
4. **Survey** – Immediately after each draw, ask participants to rate on a 7-point Likert scale:
   - Perceived fairness
   - Willingness to perform the assigned duty
   - Feeling of community involvement
5. **Analyze** – Use paired t-tests or Wilcoxon signed-rank tests to compare the two conditions within the same participants.

## Risks and limits
* **Signal attenuation** – Dense paving can damp vibrations. Mitigation: Place the geophone in a shallow trench with a small mass (\approx 200g) for better coupling.
* **Active tampering** – Coordinated rhythmic stamping during the window. Countermeasure: Randomize the capture start time within a 30-second window announced only seconds before capture.
* **Power outage** – Mitigation: Battery capacity sized for $\ge$ 48h autonomy.
* **Mechanical/Digital wear** – Periodic cleaning of the enclosure and checking of sensor connections.

## Open questions
1. **Ritual vs. Source** – Does the visual ritual of oil-lamp flicker contribute more to acceptance than the provenance story?
2. **Entropy threshold** – What minimum RMS vibration level is needed for a statistically uniform seed?
3. **Dual-council mode** – If two councils share one plaza, should each have its own odometer?

## What makes it new
Standard randomness beacons provide entropy but no social context. The Town-Shake Oracle couples **provable randomness** (commit-then-reveal) with a **local, tangible ritual** and explicitly tests the *provenance effect*: whether narrating the origin of chance as “our own shaking” increases perceived fairness and compliance.

## Viability
* **Who helps** – Small municipalities, community cooperatives, and religious or social organizations requiring high-trust decision-making.
* **What it takes** – A single sensor installation, a microcontroller, and a visual display unit.
* **Rough cost** – \$430 for a functional prototype.
* **Easiest first test** – A laboratory setup using a vibration table and two groups of participants to test the framing effect (Local vs. Remote) in a controlled environment.