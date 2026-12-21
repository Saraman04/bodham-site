# The Town-Shake Oracle (Oráculo de la Plaza)

## The problem
In small, tight-knit communities, decisions made through abstract or digital randomness (e.g., "the computer chose") often feel disconnected from the community's lived reality. When the result is unfavorable—such as an unpopular festival duty or a difficult plot assignment—the perceived lack of "local" agency can lead to disputes, resentment, and a sense of illegitimacy. There is a psychological gap between mathematical randomness and communal acceptance.

## How it works
The Oracle uses ambient seismic noise from the town plaza to generate a random seed. To ensure fairness and prevent tampering (such as intentional rhythmic stamping to bias the seed), the system employs a **Commit-then-Reveal** protocol:

1.  **Collection:** A high-sensitivity geophone, bolted beneath the plaza stones, captures micro-vibrations (ambient footsteps, bell tolls, distant traffic). While subtle vibrations like fermentation may be dampened by paving, the device relies on the continuous, unpredictable acoustic-seismic noise of the town.
2.  **Commitment:** At a fixed time (e.g., dusk), the system captures a noise sample and immediately generates a SHA-256 hash of that sample. This hash is displayed on a brass odometer or a public board. This "commits" the randomness without revealing it.
3.  **Reveal:** The system then reveals the original seed and the resulting lot (e.g., the winner of a draw). Because the hash was already public, the villagers can verify that the seed was not altered after the noise was recorded.
4.  **The Experiment:** The Oracle tests the "Provenance Effect." One group of decisions is presented as "Drawn from our own shaking" (Local), while the control group is presented as "Drawn from a distant server" (using a verifiable, public randomness beacon like Cloudflare’s League of Entropy). The goal is to measure if the narrated origin of chance increases the acceptance of unfavorable outcomes.

## Parts
*   **Sensor:** Piezoelectric geophone (high-sensitivity) and a MEMS accelerometer.
*   **Processing Unit:** ESP32 microcontroller (low-power, capable of SHA-256 hashing).
*   **Display (The Ritual):** 
    *   Six oil lamps (or LED-emulating oil lamps) used to display the binary result of the draw.
    *   A brass odometer (mechanical or digital-to-mechanical) to display the cumulative count of lots and the current commitment hash.
*   **Housing:** Weatherproof, reinforced steel casing bolted to the sub-base beneath the plaza stones.

## How to test it
**Field Experiment (Psychology/Sociology):**
1.  **Subjects:** Two comparable village councils or community groups (N=2).
2.  **Method:** A randomized controlled trial. Group A (Test) uses the Town-Shake Oracle for a mundane, unpopular task (e.g., selecting a street-cleaning schedule). Group B (Control) uses a standard web-based random number generator, narrated as being "from a distant server."
3.  **Metric:** Post-decision survey using a Likert scale to measure: 
    *   Perceived fairness of the result.
    *   Willingness to comply with the assigned task.
    *   Sense of community connection to the decision.

## Risks and limits
*   **Signal Attenuation:** Thick paving stones may filter out high-frequency vibrations, potentially reducing the entropy pool. The system must ensure it captures sufficient ambient noise (bells, footsteps) to maintain unpredictability.
*   **Tampering:** While the Commit-then-Reveal protocol prevents post-hoc manipulation, a coordinated group could attempt to influence the seed by rhythmic stamping *during* the collection window. 
*   **Technical Maintenance:** Oil lamps require physical upkeep; mechanical odometers require lubrication.

## Open questions
*   Does the *physicality* of the ritual (the flickering lamps) drive acceptance more than the *source* of the randomness?
*   Is there a specific "noise threshold" required to make a community feel the randomness is "theirs"?
*   Can the system be used to detect unusual seismic activity as a secondary function?

## What makes it new
Unlike standard randomness beacons (which provide entropy but no social context), the Oracle is a **provenance experiment**. It treats randomness not just as a mathematical requirement, but as a psychological tool. It turns a technical necessity (entropy) into a communal ritual (divination) to study how the perceived origin of chance affects social cohesion.