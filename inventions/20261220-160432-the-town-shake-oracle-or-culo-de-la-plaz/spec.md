# The Town‑Shake Oracle (Oráculo de la Plaza)

## The problem
Small villages often need to allocate duties, schedule festivals, or resolve disputes by chance. When the outcome is produced by an abstract digital lottery ("the computer chose"), villagers feel the process is detached from their lived environment, which can lower perceived fairness and compliance. The gap is not technical—randomness is still random—but psychological: people trust a result more when the source feels *theirs*.

## How it works
1. **Capture ambient vibration** – A high‑sensitivity geophone (e.g., *Geophone‑G‑200* with 0.1 µm resolution) is bolted under the plaza stones. It records a 5‑second window of raw seismic data at dusk (the moment when the duty list is *already* published).
2. **Commit** – Immediately after the window closes, the ESP32 computes a **SHA‑256 hash** of the raw sample. Because a full 64‑character hex string cannot be shown on a small mechanical odometer, the hash is **truncated to 8 decimal digits** (the first 32 bits) and displayed on a brass odometer that rotates one step per unit. The truncated value is still cryptographically binding: any change in the seed would change the 32‑bit prefix with probability 1‑2⁻³².
3. **Reveal** – The raw sample is then streamed to a public screen (or printed on paper) together with the full 64‑character hash. Villagers can verify that the truncated display matches the first 8 digits of the full hash, confirming that the seed was not altered after the commitment.
4. **Derive the lot** – The seed is fed to a deterministic PRNG (e.g., ChaCha20) to produce a list of numbers that map to the pre‑registered duties (names, plots, dates). The mapping is announced *after* the reveal, so the outcome cannot be chosen retroactively.
5. **Provenance experiment** – Two identical draws are performed in parallel:
   - **Local draw** – described as "drawn from our own shaking" and displayed with the odometer.
   - **Remote draw** – described as "drawn from a distant server" (e.g., Cloudflare’s League of Entropy) and shown on a separate board.
   Villagers rate each draw on fairness, willingness to comply, and sense of community. The only difference is the narrated origin.

## Parts
| Component | Example part | Qty | Specs | Rough cost (USD) |
|-----------|--------------|-----|-------|-------------------|
| Geophone | Geophone‑G‑200 (piezo) | 1 | Sensitivity ≤0.1 µm, 0‑200 Hz | 120 |
| Accelerometer (optional backup) | MPU‑6050 MEMS | 1 | ±2 g, 0‑1 kHz | 5 |
| Microcontroller | ESP32‑DevKitC | 1 | 240 MHz, built‑in SHA‑256, Wi‑Fi | 10 |
| Power | 12 V 2 A solar panel + lead‑acid battery | 1 set | Continuous night operation | 80 |
| Brass odometer | Mechanical 6‑digit counter (custom‑cast) | 1 | 0‑99 9999 steps, engraved face | 150 |
| Display for full hash | 7‑inch e‑ink screen (optional) | 1 | 800×480, Wi‑Fi | 30 |
| Oil‑lamp emulation | 6 LED‑based "oil" lamps with dimmer | 6 | 40 W equivalent, amber hue | 60 |
| Enclosure | Weather‑proof steel box (120 × 80 × 60 mm) | 1 | IP66 rating | 25 |
| Wiring, connectors, mounting hardware | – | – | – | 20 |
| **Total (prototype)** | – | – | – | **≈ $520** |

## How to test it
1. **Select two comparable groups** – e.g., two village councils (Council A and Council B) with similar size (≈ 15 members each).
2. **Pre‑register the task list** – Publish the list of duties *before* the first draw (e.g., cleaning rota for the next month).
3. **Run the protocol** – At the same dusk, both groups perform the Local draw (using the plaza sensor) and the Remote draw (using the public beacon). Record:
   - truncated odometer reading
   - full hash on paper
   - derived assignment
4. **Survey** – Immediately after each draw, ask each participant to rate on a 7‑point Likert scale:
   - perceived fairness
   - willingness to perform the assigned duty
   - feeling of community involvement
5. **Analyze** – Use paired t‑tests (or non‑parametric Wilcoxon) to compare the two conditions within the same participants.

## Risks and limits
* **Signal attenuation** – Very dense paving can damp low‑frequency noise. Mitigation: place the geophone in a shallow trench beneath the stone layer and add a small mass (≈ 200 g) on top to improve coupling.
* **Active tampering** – A coordinated group could stamp rhythmically during the 5‑second window. Countermeasure: random‑ise the exact start time within a 30‑second window announced only seconds before the capture.
* **Hash truncation** – 32 bits give a 1‑in‑4 billion chance of collision; acceptable for community‑scale use, but keep the full hash publicly archived for audit.
* **Mechanical odometer wear** – Periodic lubrication (e.g., silicone grease) every 6 months.
* **Power outage** – Battery capacity sized for ≥ 48 h autonomy; solar panel recharges during daylight.

## Open questions
1. **Ritual vs source** – Does the visual ritual of oil‑lamp flicker contribute more to acceptance than the provenance story? A third condition (Local draw *without* lamps) could isolate this factor.
2. **Entropy threshold** – What minimum RMS vibration level (e.g., > 0.3 µm) is needed for a statistically uniform seed? Field measurements over a week will establish a baseline.
3. **Dual‑council mode** – If two councils share one plaza, should each have its own odometer arm (two‑digit separate counters) to avoid confusion?
4. **Secondary seismic monitoring** – Could the continuous data stream be repurposed for early‑warning of tremors? Requires longer‑term storage and signal‑processing beyond the scope of the draw.

## What makes it new
Standard randomness beacons provide entropy but no social context. The Town‑Shake Oracle couples **provable randomness** (commit‑then‑reveal) with a **local, tangible ritual** and explicitly tests the *provenance effect*: whether narrating the origin of chance as “our own shaking” increases perceived fairness and compliance, something no existing system measures.

## Viability
* **Who benefits** – Small villages, intentional communities, or cooperatives that need transparent allocation of chores, resources, or festival duties.
* **What it takes to build** – Basic electronics (geophone, ESP32, power), a custom brass odometer (can be 3‑D printed in metal for a low‑cost pilot), and six decorative lamps. Most parts are off‑the‑shelf; the only custom work is the odometer housing and mounting.
* **Rough cost** – ≈ $500 for a functional prototype; a low‑tech version (using a hand‑cranked counter and a simple microphone) could be built for <$150.
* **Easiest first test** – Skip the brass odometer and display the truncated hash on a printed poster. Run a single draw in a village square, record the hash, reveal the seed, and ask participants whether they feel the result is fair. This validates the psychological premise before investing in mechanical hardware.

---
*All components are open‑source where possible; firmware can be uploaded via the ESP32’s OTA feature, and the hash verification script is provided under an MIT license.*