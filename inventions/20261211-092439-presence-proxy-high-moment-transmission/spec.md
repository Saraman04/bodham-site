## The problem

Remote presence streams (video calls, live audio) are data-dense but low in integrated information. They fill bandwidth with redundancy—static backgrounds, filler speech, repetitive motion—while the moments that actually convey *presence* (a held breath, a micro-gesture, a sudden stillness) are buried. Performers like Aju Makita demonstrate that presence lives in *ma* (negative space): sparse, high-impact moments separated by emptiness. Current haptic wearables either stream continuous low-bandwidth vibration (Apple Watch taps) or deliver scripted notifications. None select and transmit only the sender's most information-dense physiological moments.

## How it works

**Sender side (phone + PPG + IMU)**
1. Continuous capture: PPG at 64 Hz (green LED, wrist), 3-axis accelerometer + gyro at 100 Hz (phone or wristband).
2. Sliding window: 10 s windows, 50% overlap.
3. Complexity score per window: Lempel-Ziv complexity (LZ78, binary alphabet after median threshold) computed on concatenated PPG + motion magnitude vector. This is a *complexity proxy*, not integrated information (φ).
4. Artifact rejection: Windows with motion magnitude > 0.5 g RMS or PPG signal quality index (SQI) < 0.7 are discarded before ranking.
5. Top-5% selection: From artifact-free windows in the last 60 s, pick the top 5% by complexity score. At typical 6 windows/min, this yields ~1–2 moments/min.
6. Payload per selected moment:
   - 1-frame visual "still": highest-complexity video frame in the window, compressed to 320×240 JPEG (~8 KB).
   - Haptic pattern: 160 Hz sinusoidal burst, 300 ms duration, amplitude scaled to complexity percentile (50–100% of max actuator voltage), delivered to receiver wristband.
   - Metadata: timestamp, complexity score, sender respiratory phase estimate (from PPG respiratory sinus arrhythmia).

**Receiver side (wristband + AR glasses)**
- Wristband: LR actuator (e.g., LRA, 160 Hz resonance), BLE 5.0, 200 mAh battery.
- Glasses: monochrome micro-OLED (640×400), BLE receive, display still for 3 s then fade.
- Default state: nothing. No background vibration, no video feed. Minutes of silence punctuated by a 300 ms pulse + a still image.

**Respiratory alignment (speculative, optional module)**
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

**Lab study (n=20 pairs, within-subjects)**
1. Conditions: (A) Presence Proxy ON, (B) Presence Proxy OFF (continuous 1 fps video + 1 Hz haptic heartbeat), (C) Video call only (Zoom, 720p).
2. Task: 10-min unstructured conversation + 5-min silent co-presence (reading side by side).
3. Measures:
   - Primary: Social Presence Scale (Short Form, 6 items, 7-point Likert) post-condition.
   - Secondary: IOS Scale (Inclusion of Other in Self), NASA-TLX, heart rate variability (RMSSD) synchrony (cross-correlation lag 0).
   - Exploratory: Receiver respiratory phase alignment (circular mean difference).
4. Counterbalance order, 48-h washout.
5. Power: n=20 pairs detects d=0.65 at α=0.05, 1-β=0.8.

**Technical validation**
- Artifact rejection: Induce motion artifacts (walking, typing), verify SQI < 0.7 windows discarded >90%.
- Top-5% yield: Confirm 1–2 moments/min in seated conversation.
- Latency: End-to-end < 500 ms (sender capture → receiver pulse).
- Battery: Wristband > 8 h active (1 moment/min), glasses > 4 h.

## Risks and limits

1. **Complexity ≠ meaning**: LZ complexity peaks on arrhythmia, motion artifact, sensor noise. Artifact rejection (SQI, motion threshold) mitigates but cannot guarantee selected moments are *meaningful*.
2. **No φ measure**: "Integrated information" is not computed. The name "High-φ Moment" is a metaphor; the spec uses "complexity score" throughout.
3. **Cross-brain coupling unmeasured**: No published metric for "cross-brain φ coupling." Respiratory alignment may increase physiological synchrony (HRV coherence), but presence link is hypothetical.
4. **Sparse stream may feel broken**: Receivers may interpret silence as failure. Onboarding must set expectation: "Minutes of nothing is the design."
5. **Privacy**: Sender PPG + motion + video frames transmitted. All processing on-device; only selected moments leave phone. Still requires consent.
6. **Actuator limits**: 160 Hz LRA needs 300 ms to reach steady state; 300 ms burst is at edge. Test with 400 ms if perception weak.
7. **Glasses form factor**: Micro-OLED + ESP32-S3 + battery in glasses frame is tight; may need separate compute puck.

## Open questions

1. Does top-5% complexity *after artifact rejection* correlate with human-annotated "meaningful moments"? (Need pilot annotation study.)
2. What complexity percentile threshold optimizes presence/annoyance ratio? (Test 1%, 5%, 10%.)
3. Does respiratory pre-pacing + re-check improve HRV synchrony vs. no pacing? (Add control condition.)
4. Can receiver-side complexity scoring (on received pulses) close the loop for adaptive thresholding?
5. Long-term: Does sparse stream sustain intimacy over weeks, or does novelty decay?

## What makes it new

| Existing work | This spec |
|---------------|-----------|
| Salvato et al. 2021: sparse *actuated* social touch (designed patterns) | Sender *physiological complexity* selects moments; no designed patterns |
| CHI 2017 Sparse Haptic Proxy: passive props, no computation | Real-time complexity scoring on multimodal biosignals |
| Haptic comms survey 2024: continuous or notification streams | *Default-empty* stream; only top-5% complexity moments transmitted |
| Respiratory pacing apps: solo practice | Dyadic pre-session alignment + phase-aware delivery (exploratory) |

Novelty: **Complexity-gated sparse transmission** + **default-empty receiver experience** + **physiological moment selection** (not designed patterns).

## Viability

**Who it helps**
- Long-distance couples/close friends seeking lower-bandwidth, higher-salience presence.
- Remote teams wanting "ambient awareness" without video fatigue.
- Performers/artists exploring *ma* in digital media.

**What it takes to build**
- Firmware: nRF52840 (wristband), ESP32-S3 (glasses) — 2 engineers, 8 weeks.
- Mobile app: iOS/Android, PPG + IMU streaming, LZ78 on 10 s windows — 1 engineer, 6 weeks.
- Relay server: WebRTC data channel, minimal signaling — 1 engineer, 2 weeks.
- Enclosures: 3D printed, iterated — 1 designer, 4 weeks.
- Total: ~20 engineering-weeks to MVP.

**Rough cost**
- BOM: $90–$500/pair (see Parts).
- Cloud: $5/mo per 10 pairs.
- At 1,000 pairs: ~$100k BOM + $600/yr cloud.

**Easiest first test**
1. Build sender app only (phone + Apple Watch PPG + IMU).
2. Compute complexity score + artifact rejection in real time.
3. Log top-5% windows with timestamps.
4. Recruit 5 pairs, run 10-min conversations, annotate "meaningful moments" post-hoc from video.
5. Correlate complexity-selected moments vs. human annotations (precision/recall).
6. Cost: $0 hardware (user phones/watches), 2 weeks dev, 1 week study.

This validates the core hypothesis—*complexity selects meaning*—before building receiver hardware.