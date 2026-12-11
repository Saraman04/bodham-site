## The problem

Remote presence streams (video calls, live audio) are data-dense but low in integrated information. They fill bandwidth with redundancy—static backgrounds, filler speech, repetitive motion—while the moments that actually convey *presence* (a held breath, a micro-gesture, a sudden stillness) are buried. Performers like Aju Makita demonstrate that presence lives in *ma* (negative space): sparse, high-impact moments separated by emptiness. Current haptic wearables either stream continuous low-bandwidth vibration (Apple Watch taps) or deliver scripted notifications. None select and transmit only the sender's most information-dense physiological moments.

## How it works

**Sender side (phone + PPG + IMU)**
1. Continuous capture: PPG at 64 Hz (green LED, wrist), 3-axis accelerometer + gyro at 100 Hz (phone or wristband).
2. Sliding window: 10 s windows, 50% overlap → 12 windows/minute.
3. Complexity score per window: Lempel-Ziv complexity (LZ78, binary alphabet after median threshold) computed on concatenated PPG + motion magnitude vector. This is a *complexity proxy*, not integrated information (φ).
4. Artifact rejection: Windows with motion magnitude > 0.5 g RMS or PPG signal quality index (SQI) < 0.7 are discarded before ranking.
5. Top-10% selection: From artifact-free windows in the last 60 s, pick the top 10% by complexity score. At 12 windows/min, this yields ~1.2 moments/min (tunable: 5% = 0.6/min, 15% = 1.8/min).
6. Payload per selected moment:
   - 1-frame visual "still": highest-complexity video frame in the window, compressed to 320×240 JPEG (~8 KB).
   - Haptic pattern: 160 Hz sinusoidal burst, 300 ms default duration (extend to 400 ms if actuator rise time > 200 ms), amplitude scaled to complexity percentile (50–100% of max actuator voltage), delivered to receiver wristband.
   - Metadata: timestamp, complexity score, sender respiratory phase estimate (from PPG respiratory sinus arrhythmia).

**Receiver side (wristband + AR glasses)**
- Wristband: LRA (160 Hz resonance), BLE 5.0, 200 mAh battery.
- Glasses: monochrome micro-OLED (640×400), BLE receive, display still for 3 s then fade.
- Default state: nothing. No background vibration, no video feed. Minutes of silence punctuated by a 300–400 ms pulse + a still image.

**Respiratory alignment (exploratory, optional module)**
1. Both sender and receiver run a 2-minute paced breathing guide at 0.1 Hz (6 breaths/min) before session start.
2. Receiver wristband measures respiratory phase via PPG-derived RSA; sender phase sent in metadata.
3. If phase difference > π/2 rad, receiver gets a 2-breath re-pacing cue (vibration at target inhale/exhale).
4. This *may* align respiratory phase; no published evidence shows this boosts "cross-brain φ coupling" (no such measure exists). Treat as exploratory.

## Parts

| Component | Spec | Qty | Unit cost (USD) |
|-----------|------|-----|-----------------|
| Sender phone | iOS/Android, BLE 5.0, camera, PPG (watch) or fingertip sensor | 1 | User-owned |
| PPG sensor (sender) | Maxim MAX30102 or Apple Watch Series 6+ | 1 | $15–$400 |
| IMU (sender) | Phone built-in or BMI270 on wristband | 1 | $0–$5 |
| Receiver wristband | nRF52840 MCU, LRA (160 Hz, 1.5 Vpp), MAX30102, 200 mAh LiPo, 3D printed case | 1 | $35 |
| Receiver glasses | ESP32-S3, monochrome micro-OLED 0.49" (640×400), BLE, 3D printed frame | 1 | $55 |
| Server (relay) | WebRTC data channel, 10 concurrent users, $5/mo VPS | 1 | $5/mo |

Total BOM per pair: ~$90–$500 depending on sender PPG source.

## How to test it

**Zero-hardware first test (simulation)**
- Replay recorded PPG + IMU + video from 10 conversations (public datasets: WESAD, UBFC-Phys, or self-collected).
- Run selection pipeline offline; verify top-10% yield ≈ 1/min, artifact rejection > 90% on induced motion.
- Human annotators label "meaningful moments" in video; compute correlation (Spearman ρ) between complexity rank and annotation rank.

**Lab study (n=20 pairs, within-subjects)**
1. Conditions: (A) Presence Proxy ON, (B) Presence Proxy OFF (continuous 1 fps video + 1 Hz haptic heartbeat), (C) Video call only (Zoom, 720p).
2. Task: 10-min unstructured conversation + 5-min silent co-presence (reading side by side).
3. Measures:
   - Primary: Social Presence Scale (Short Form, 6 items, 7-point Likert) post-condition.
   - Secondary: IOS Scale (Inclusion of Other in Self), NASA-TLX, heart rate variability (RMSSD) synchrony (cross-correlation lag 0).
   - Exploratory: Receiver respiratory phase alignment (circular mean difference).
4. Counterbalance order, 48-h washout.
5. Power: n=20 pairs detects d=0.65 at α=0.05, 1-β=0.8 *for the primary measure only*; secondary/exploratory measures are underpowered.

**Technical validation**
- Artifact rejection: Induce motion artifacts (walking, typing), verify SQI < 0.7 windows discarded >90%.
- Top-10% yield: Confirm ~1 moment/min in seated conversation.
- Actuator rise time: Measure LRA 0–90% voltage at 160 Hz; if > 200 ms, extend burst to 400 ms.
- Latency: End-to-end < 500 ms (sender capture → receiver pulse).
- Battery: Wristband > 8 h active (1 moment/min), glasses > 4 h.

## Risks and limits

1. **Complexity ≠ meaning**: LZ complexity peaks on arrhythmia, motion artifact, sensor noise. Artifact rejection (SQI, motion threshold) mitigates but cannot guarantee selected moments are *meaningful*.
2. **No φ measure**: "Integrated information" is not computed. The name "High-φ Moment" is a metaphor; the spec uses "complexity score" throughout.
3. **Cross-brain coupling unmeasured**: No published metric for "cross-brain φ coupling." Respiratory alignment may increase physiological synchrony (HRV coherence), but presence link is hypothetical.
4. **Sparse stream may feel broken**: Receivers may interpret silence as failure. Onboarding must set expectation: "Minutes of nothing is the design."
5. **Privacy & consent**: Sender PPG + motion + video frames transmitted. All processing on-device; only selected moments leave phone. **Explicit consent required**: sender must approve each session; receiver sees "Incoming moment from [name]" before still displays. No recording without dual consent.
6. **Actuator limits**: 160 Hz LRA rise time untested; 300 ms burst may be at edge. Test rise time; extend to 400 ms if needed.
7. **Glasses form factor**: Micro-OLED + ESP32-S3 + battery in glasses frame is tight; may need separate compute puck.
8. **No link to Dimmer**: Relationship to Dimmer project (if any) not established; clarify or remove reference.

## Open questions

1. Does top-10% complexity *after artifact rejection* correlate with human-annotated "meaningful moments"? (Need pilot annotation study.)
2. What complexity percentile threshold optimizes presence/annoyance ratio? (Test 5%, 10%, 15% in simulation then lab.)
3. Does respiratory pre-pacing + re-check improve HRV synchrony vs. no pacing? (Add control condition in lab study.)
4. Can receiver-side complexity scoring (on received moments) predict sender's state better than chance?
5. How does performance degrade with BLE packet loss > 10%?

## What makes it new

| Feature | Prior work | Presence Proxy |
|---------|------------|----------------|
| Selection signal | None (continuous) or scripted | Real-time LZ complexity of PPG + motion |
| Artifact rejection | Rare | SQI < 0.7 + motion > 0.5 g RMS |
| Transmission rate | Continuous or fixed interval | Top 10% of windows → ~1/min |
| Payload | Vibration only or full video | 1-frame still + 300 ms haptic burst |
| Respiratory alignment | Not in haptic comms | Exploratory pre-pacing + re-check |
| Default state | Background stream | Silence / nothing |

Key difference from Salvato et al. 2021 (sparse social touch): their patterns are *designed* touches; ours are *selected* from sender physiology. Difference from CHI 2017 Sparse Haptic Proxy: that used passive props; this is live physiological selection.

## Viability

**Who it helps**: Long-distance couples, remote families, distributed teams wanting "co-presence" without surveillance. Not for task collaboration.

**What it takes to build**:
- Sender app: iOS/Android, ~4 weeks (CoreBluetooth, CoreImage, LZ78 implementation).
- Wristband firmware: Zephyr/Arduino on nRF52840, ~3 weeks (LRA drive, PPG, BLE).
- Glasses firmware: ESP-IDF on ESP32-S3, ~3 weeks (OLED, BLE receive).
- Relay server: Node.js + WebRTC data channels, ~1 week.
- Enclosures: 3D printable STL files.

**Rough cost**: $90–$500/pair (sender PPG dominates). At scale (1k units): ~$60/pair.

**Easiest first test**: Zero-hardware simulation on 10 recorded conversations (WESAD + UBFC-Phys + self-collected 2h). Steps:
1. Extract PPG (64 Hz), IMU (100 Hz), video (1 fps) segments.
2. Run sliding window + LZ78 + artifact rejection + top-10% selection.
3. Verify yield ≈ 1/min, artifact rejection > 90%.
4. Have 3 annotators mark "meaningful moments" in video; compute Spearman ρ vs. complexity rank.
5. If ρ > 0.4, proceed to hardware prototype.

Time: 2 weeks. Cost: $0 (public data + existing laptops).