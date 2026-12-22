# The Town‑Shake Oracle (Oráculo de la Plaza)

## The problem
Small villages often need to allocate duties, schedule festivals, or resolve disputes by chance. When the outcome is produced by an abstract digital lottery ("the computer chose"), villagers feel the process is detached from their lived environment, which can lower perceived fairness and compliance. The technical randomness is unchanged, but the *psychological* source matters: people trust a result more when the source feels *theirs*.

## How it works
1. **Capture ambient vibration** – A high‑sensitivity geophone (SM‑24, 10‑240 Hz) is bolted under a central plaza stone. At a pre‑announced moment (dusk), it records a *single* 5‑second raw waveform (e.g., 48 kHz, 16‑bit PCM). The start time is randomly offset within a 30‑second window announced seconds before capture to thwart coordinated stamping.
2. **Commit** – Immediately after recording, the ESP32 computes the **full SHA‑256 hash** of the raw sample. The 64‑character hexadecimal hash is printed on a public display and stored locally with a UTC timestamp. This is the *commit* stage; no part of the raw data is revealed yet.
3. **Public display** – The first 32 bits of the hash are shown on a brass‑faced 10‑digit odometer (decimal) and the full hash is posted on a community board and, optionally, uploaded to a public immutable ledger (e.g., IPFS) with a QR code for verification.
4. **Derive the lot** – The full hash seeds a deterministic PRNG (ChaCha20). The PRNG output is mapped to the required decision space (e.g., a permutation of duty slots). Six oil‑lamp modules (binary on/off) flash the binary representation of the chosen index for ritual visibility.
5. **Reveal** – After the decision is announced, the raw 5‑second waveform file (compressed losslessly, e.g., FLAC) is published to the same public ledger. Anyone can recompute the hash to verify that the commitment matches the revealed sample.
6. **Provenance experiment** – Two parallel draws are performed on the same night:
   * **Local draw** – described as "drawn from our own shaking" using the plaza sensor.
   * **Remote draw** – described as "drawn from a distant server" using a publicly‑available randomness beacon (e.g., Cloudflare’s League of Entropy) that provides a round‑by‑round hash. The remote draw uses the *exact same* PRNG and mapping logic, but the hash source is the beacon round that occurred at the same timestamp.
   Participants rate each draw on fairness, willingness to comply, and sense of community.

### Minimal commit‑and‑reveal script (≈20 lines, Python‑like pseudocode)
python
import hashlib, time, json, sys
from machine import ADC, Pin   # ESP32 API stub

def record_sample(duration=5, rate=48000):
    # placeholder: return bytes of raw PCM
    return b"rawdata" * (duration*rate)

def commit(sample):
    h = hashlib.sha256(sample).hexdigest()
    ts = int(time.time())
    print(f"HASH {h} TS {ts}")
    # store locally for later reveal
    open('/flash/commit.json','w').write(json.dumps({'hash':h,'ts':ts}))
    return h

def reveal(sample_path):
    sample = open(sample_path,'rb').read()
    h = hashlib.sha256(sample).hexdigest()
    meta = json.load(open('/flash/commit.json'))
    assert h == meta['hash'], "commit mismatch"
    # upload sample to IPFS or HTTP endpoint (omitted)
    print(f"REVEAL {h} OK")

if __name__=='__main__':
    if sys.argv[1]=='commit':
        s = record_sample()
        commit(s)
    elif sys.argv[1]=='reveal':
        reveal(sys.argv[2])

The script prints the full hash and timestamp at commit time, then later checks that a provided sample reproduces the same hash before publishing.

## Parts
| Component | Example part | Qty | Specs | Approx. cost (USD) |
|-----------|--------------|-----|-------|-------------------|
| Geophone | SM‑24 | 1 | Sensitivity ≈ 28.8 V/m·s, 10‑240 Hz | 120 |
| Microcontroller | ESP32‑DevKitC | 1 | 240 MHz, built‑in SHA‑256, Wi‑Fi | 10 |
| Odometer | 10‑digit brass‑faced LED/LCD | 1 | 0‑9,999,999,999 display, weather‑proof housing | 80 |
| Power | 12 V solar panel + LiFePO₄ battery | 1 set | 10 W panel, 12 Ah battery, charge controller | 80 |
| Oil‑lamp modules | LED‑wick hybrid (binary on/off) | 6 | Amber hue, 3 V DC, MOSFET control | 60 |
| Enclosure | Powder‑coated steel box (IP66) | 1 | Dimensions 30 × 20 × 15 cm | 40 |
| Wiring & mounting hardware | – | – | UV‑stable cable, stainless bolts | 40 |
| **Total (prototype)** | – | – | – | **≈ $430** |

## How to test it
1. **Participant recruitment** – Two villages (or two comparable groups within one village). Aim for ≥ 20 participants per arm.
2. **Pre‑registration** – Publicly list the duties or decisions to be allocated (e.g., cleaning schedule) on a community notice board **before** any draw.
3. **Local draw** –
   - Announce the 30‑second random start window.
   - Record, commit, display hash/odometer, derive lot, flash lamps.
   - After announcement, publish the raw sample file to the public ledger and record the QR code.
4. **Remote draw** –
   - At the same timestamp, request the current round hash from the chosen beacon (e.g., `https://cloudflare.com/entropy`).
   - Use that hash as the seed, derive the lot, display it on a standard screen.
5. **Survey** – Immediately after each draw, participants complete a short questionnaire (7‑point Likert) on:
   - Perceived fairness
   - Willingness to perform the assigned duty
   - Sense of communal connection
6. **Data analysis** – Compute mean scores per arm, run independent‑samples t‑tests (α = 0.05). Report effect size (Cohen's d).
7. **Verification audit** – Independent observers recompute the hashes from the published raw files to confirm integrity.

## Risks and limits
* **Signal attenuation** – Dense paving can damp vibrations. Mitigation: mount the geophone in a shallow trench with a ~200 g steel coupling mass directly on stone.
* **Active tampering** – Coordinated stamping. Mitigation: random start offset within 30 s, and publish the exact start timestamp in the commitment.
* **Low entropy** – 5 s of ambient vibration may have low variance. Mitigation: compute RMS amplitude; require a minimum of 0.02 g RMS before accepting the sample. If below, repeat capture.
* **Hash‑only commitment** – Without later sample reveal, the commitment is meaningless. The protocol mandates publishing the raw sample immediately after the decision.
* **Remote draw linkage** – Use the same UTC timestamp as the local draw to ensure both draws belong to the same beacon round; record the beacon round identifier in the protocol log.
* **Power failure** – Battery sized for ≥ 48 h autonomy; solar panel recharges during daylight.

## Open questions
1. **Ritual vs. source** – Does the visual lamp ritual add acceptance beyond the narrative of "our own shaking"?
2. **Entropy threshold** – What RMS vibration level guarantees statistical uniformity of the SHA‑256 output? Empirical calibration on a vibration table is needed.
3. **Scalability** – Would placing the sensor under a more active landmark (e.g., a bell tower) increase perceived legitimacy or entropy?
4. **Community verification** – How to make the post‑reveal verification process user‑friendly for non‑technical villagers?

## What makes it new
Standard randomness beacons provide entropy but no social context. The Town‑Shake Oracle couples **provable, commit‑then‑reveal randomness** with a **local, tangible ritual** and explicitly tests the *provenance effect*: whether narrating the origin of chance as “our own shaking” increases perceived fairness and compliance.

## Viability
* **Who it helps** – Small municipalities, community cooperatives, cooperatives, and any group that needs high‑trust, low‑conflict decision‑making.
* **What it takes to build** – One geophone, an ESP32 with Wi‑Fi, a brass‑faced odometer, six binary lamp modules, a solar‑battery power system, weather‑proof enclosure, and basic wiring.
* **Rough cost** – Approximately **$430** for a functional prototype (see Parts table).
* **Easiest first test** – Laboratory setup using a vibration table to generate controlled ambient noise, a mock‑plaza surface, and two participant groups (local vs. remote framing). Run the full commit‑and‑reveal script, collect survey data, and analyze the framing effect before field deployment.
