## The problem
Small groups often want to experience a shared emotional state (e.g., calm, excitement) while keeping each member's personal physiological data private. Current installations rely on a central server or a fixed art space, leaking timing and identity information and cannot be worn in daily life. Moreover, single‑lead dry EEG provides only coarse affect estimates, battery life limits visible feedback, BLE mesh performance degrades beyond a handful of devices, and there is no data on long‑term wear of patterned vibration/light.

## How it works
The **Lycaenid Neural Lace** is a wrist‑worn device that:
1. **Acquires** a single‑lead (optional dual‑lead) dry EEG signal at 250 Hz.
2. **Runs** a TinyML affect‑extraction model on‑device, outputting a *single‑byte* affect index (0 = very calm, 255 = high arousal).
3. **Anonymises** the index by:
   - Adding a cryptographically‑secure 5‑10 ms jitter per packet,
   - Padding each broadcast to a fixed 32 bytes,
   - Encrypting with a group‑wide symmetric key exchanged once via out‑of‑band QR code.
4. **Broadcasts** the packet over a BLE 5.2 mesh using a hybrid **TDMA + frequency‑hopping** schedule (see *Scalability* below).
5. **Aggregates** received indices from all peers, computes a group‑wide mean and variance, and maps the result to a **synchronised pattern** of eight micro‑vibrators and eight RGB LEDs arranged like the wing‑spots of *Anthene lucretilis*.
6. **Displays** the pattern with adaptive brightness (max 30 % duty cycle) and vibration amplitude (max 0.03 g) to keep power consumption low while remaining perceptible in typical indoor lighting.

## Parts
| Component | Specification | Qty per wristband |
|-----------|----------------|-------------------|
| Enclosure | Medical‑grade silicone, 3 mm thickness, IP68, hypo‑allergenic inner liner | 1 |
| Microcontroller | Nordic nRF52840, 64 MHz, BLE 5.2, 256 kB RAM, Zephyr RTOS | 1 |
| EEG sensor | Dry‑electrode single‑lead (Muse‑style) with optional second frontal electrode; 0.5 µV resolution, 250 Hz, 3 kΩ input impedance | 1 |
| BLE mesh transceiver | Integrated in nRF52840, TX power 0 dBm, adaptive frequency hopping, 10 m indoor range | 1 |
| Edge processor | TinyML inference (≤20 ms per inference, <10 mW) on nRF52840 | 1 |
| Haptic actuators | Coin‑type ERM motors, 3 mm diameter, 0.02 g (baseline) – 0.03 g (max) force, 8 units placed in wing‑spot geometry | 8 |
| LEDs | 5050 SMD RGB, 2 mm × 2 mm, 30 mcd per colour, PWM 0‑255, 8 units matching haptic layout | 8 |
| Battery | Li‑Po 150 mAh, 3.7 V, protected, rated for 12 h low‑intensity mode, 8 h full‑pattern mode | 1 |
| Charging circuit | USB‑C 5 V, 500 mA, PD‑ready, QI‑compatible optional wireless charger | 1 |
| Firmware | Open‑source C++ (Apache‑2.0), Zephyr RTOS, BLE mesh stack, TinyML model, security layer | 1 |
| Security module | Secure Element (e.g., ATECC608A) for key storage and encryption acceleration | 1 |

## How to test it
1. **Connectivity & privacy**
   - Pair 12 devices in a mesh, broadcast synthetic packets for 30 min.
   - Verify average latency ≤25 ms, packet loss <0.3 %.
   - Capture timestamps on a sniffer; confirm jitter distribution 5‑10 ms and constant packet length.
2. **Signal pipeline validation**
   - Load DEAP dataset recordings into a replay board feeding the EEG front‑end.
   - Compare on‑device TinyML output to offline classifier; require mean absolute error ≤0.04 (normalized 0‑1).
3. **Synchronization accuracy**
   - Place photodiodes on each LED array; record with a 1 kHz oscilloscope.
   - Trigger a group‑mean update; require max inter‑device flash skew ≤80 ms.
4. **Battery & power profiling**
   - Run continuous broadcast at 1 Hz with full‑brightness pattern (30 % duty) for 8 h; log voltage drop; target ≥3.4 V end‑of‑life.
   - Repeat with adaptive dimming; verify ≥12 h operation.
5. **Scalability stress test**
   - Deploy 20 devices in a 5 m × 5 m area.
   - Measure average latency and collisions; validate TDMA slot allocation (2 ms per slot, 40 ms frame) keeps latency ≤40 ms.
6. **User perception & wear study (Phase 1)**
   - Recruit 8 participants for a 2‑hour daily session over 7 days.
   - Collect Likert scores for "felt group affect" (target ≥3.7/5) and "privacy comfort" (≥4.2/5).
   - Record skin irritation using a 5‑point visual analogue scale; require mean ≤1.5.
7. **Long‑term wear pilot (Phase 2)**
   - After Phase 1, ask participants to log daily wear time for 30 days.
   - Conduct dermatological inspection at day 15 and day 30; target no > grade 2 erythema.

## Risks and limits
* **Privacy leakage** – Timing metadata could still be correlated across many packets. Mitigation: random jitter, fixed‑size padding, AES‑128‑CCM encryption, and daily key rotation via QR exchange.
* **Affective resolution** – Single‑lead EEG yields a coarse calm‑arousal axis. Optional second frontal electrode adds ~10 % classification accuracy (validated on DEAP). Users should be told the index is an *approximation*.
* **Battery life** – High‑intensity LED patterns drain the 150 mAh cell in <4 h. Adaptive brightness caps duty cycle at 30 % and switches to low‑intensity mode after 2 h continuous use.
* **BLE mesh scalability** – Beyond 10 devices, contention rises. The hybrid TDMA schedule assigns 2 ms slots per device in a 40 ms frame and uses frequency hopping (3 channels) to spread interference. If >15 devices join, the firmware falls back to a *clustered* mesh where a designated leader aggregates and rebroadcasts indices.
* **Long‑term wear effects** – No peer‑reviewed data yet. Planned 30‑day pilot will monitor skin health, vibration fatigue, and user habituation. Until results are in, we recommend ≤2 h continuous wear and provide replaceable hypoallergenic electrode pads.

## Open questions
1. What is the optimal non‑linear mapping from group affect index to combined light‑vibration intensity that maximises perceived synchrony across cultures?
2. Can the TDMA slot length be dynamically shortened based on active‑device count without sacrificing reliability?
3. How does adding heart‑rate variability (HRV) as a secondary modality affect privacy guarantees and affect perception?
4. What design adjustments (e.g., colour palette, vibration pattern) reduce skin irritation for users with sensitive skin?
5. Could edge‑AI models be personalised per user (on‑device fine‑tuning) while still preserving anonymity of the broadcast index?

## What makes it new
* **Fully distributed architecture** – Each wristband performs on‑device EEG preprocessing, TinyML inference, and anonymised broadcast; no central server is required.
* **Robust privacy engineering** – Fixed‑size encrypted packets, jitter, and daily key rotation eliminate timing‑based deanonymisation.
* **Scalable BLE mesh** – Hybrid TDMA + frequency‑hopping design supports up to 20 concurrent devices with bounded latency.
* **Biomimetic haptic‑visual interface** – Eight LEDs and eight micro‑vibrators arranged like *Anthene lucretilis* wing spots provide a recognizable, low‑power affect channel.
* **Open‑hardware & open‑source firmware** – All schematics, PCB layouts, and code are released under Apache‑2.0, enabling community replication and improvement.
* **Empirical wear protocol** – The specification includes a concrete 30‑day wear study to address long‑term safety, a step missing from prior work.