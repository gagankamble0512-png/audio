#!/usr/bin/env python3
"""
Compose an energetic, warm, cinematic travel-documentary instrumental soundtrack
(102.0s, 120 BPM, D Major, stereo 48kHz) tailored to the 2026 South India MapAnim video.
Zero narration — uplifting modern travel pulse with sidechained pads, kalimba/marimba
plucks, driving groove, soaring climax lead, subtle zoom whooshes, and gentle chimes.
"""
import math
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
DURATION = 102.0
BPM = 120.0
BEAT = 60.0 / BPM      # 0.50 s
BAR = BEAT * 4.0       # 2.00 s
N_SAMPLES = int(SR * DURATION)

OUT_WAV = Path("/home/antigravity/south_india_travel/assets/soundtrack.wav")

rng = np.random.default_rng(2026)

def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))

def lowpass(sig, cutoff, order=2):
    cutoff = max(30.0, min(cutoff, SR * 0.45))
    sos = butter(order, cutoff, btype="low", fs=SR, output="sos")
    return sosfilt(sos, sig, axis=0)

def highpass(sig, cutoff, order=2):
    cutoff = max(20.0, min(cutoff, SR * 0.45))
    sos = butter(order, cutoff, btype="high", fs=SR, output="sos")
    return sosfilt(sos, sig, axis=0)

def bandpass(sig, lo, hi, order=2):
    lo = max(30.0, min(lo, SR * 0.42))
    hi = max(lo + 50.0, min(hi, SR * 0.46))
    sos = butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return sosfilt(sos, sig, axis=0)

def add_stereo(buf, start_s, sig_l, sig_r=None):
    if sig_r is None:
        sig_r = sig_l
    i0 = int(round(start_s * SR))
    if i0 >= buf.shape[0] or i0 + len(sig_l) <= 0:
        return
    src_start = max(0, -i0)
    dst_start = max(0, i0)
    n = min(len(sig_l) - src_start, buf.shape[0] - dst_start)
    if n > 0:
        buf[dst_start:dst_start + n, 0] += sig_l[src_start:src_start + n]
        buf[dst_start:dst_start + n, 1] += sig_r[src_start:src_start + n]

def stereo_delay(sig, delay_s=0.375, feedback=0.42, mix=0.32):
    """Dotted-eighth ping-pong delay for sparkling travel plucks."""
    d = int(delay_s * SR)
    out = np.zeros_like(sig)
    cur_l = sig[:, 0].copy()
    cur_r = sig[:, 1].copy()
    gain = 1.0
    for tap in range(1, 5):
        gain *= feedback
        shift = d * tap
        if shift >= len(sig):
            break
        if tap % 2 == 1:
            out[shift:, 0] += cur_r[:-shift] * gain
            out[shift:, 1] += cur_l[:-shift] * gain
        else:
            out[shift:, 0] += cur_l[:-shift] * gain
            out[shift:, 1] += cur_r[:-shift] * gain
    return sig + out * mix

def simple_reverb(sig, wet=0.28):
    """Lush, airy stereo multi-tap reverb (clean, fast, zero ringing)."""
    delays_l = [0.0297, 0.0371, 0.0533, 0.0719, 0.113, 0.167, 0.241]
    delays_r = [0.0313, 0.0419, 0.0593, 0.0797, 0.127, 0.181, 0.263]
    gains =    [0.42,   0.35,   0.29,   0.24,   0.19,  0.14,  0.09]
    rev = np.zeros_like(sig)
    for dl, dr, g in zip(delays_l, delays_r, gains):
        sl, sr = int(dl * SR), int(dr * SR)
        if sl < len(sig):
            rev[sl:, 0] += sig[:-sl, 0] * g + sig[:-sl, 1] * g * 0.25
        if sr < len(sig):
            rev[sr:, 1] += sig[:-sr, 1] * g + sig[:-sr, 0] * g * 0.25
    # Add second diffuse wash pass
    d2 = int(0.089 * SR)
    rev2 = rev.copy()
    rev2[d2:, 0] += rev[:-d2, 1] * 0.35
    rev2[d2:, 1] += rev[:-d2, 0] * 0.35
    rev2 = lowpass(highpass(rev2, 180.0), 6800.0)
    return sig * (1.0 - wet * 0.35) + rev2 * wet

def synth_kick(dur=0.28, punch=1.0):
    t = np.arange(int(SR * dur)) / SR
    f = 46.0 + 118.0 * np.exp(-t * 36.0)
    phase = 2.0 * math.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t * 11.5)
    click = np.sin(2.0 * math.pi * 1650.0 * t) * np.exp(-t * 180.0) * 0.18
    sig = np.tanh((body + click) * 1.45) * 0.85 * punch
    return sig

def synth_clap(dur=0.20):
    t = np.arange(int(SR * dur)) / SR
    n = rng.standard_normal(len(t))
    # Multi-burst handclap + snare snap
    env = (
        np.exp(-((t - 0.000) ** 2) / 0.00004) * 0.65
        + np.exp(-((t - 0.009) ** 2) / 0.00005) * 0.70
        + np.exp(-((t - 0.019) ** 2) / 0.00008) * 0.85
        + np.exp(-t * 21.0) * 0.65
    )
    sig = bandpass(n * env, 900.0, 5200.0) * 0.55
    # subtle warm mid body
    body = np.sin(2.0 * math.pi * 195.0 * t) * np.exp(-t * 38.0) * 0.22
    return (sig + body) * 0.7

def synth_hat(dur=0.06, bright=1.0, open_hat=False):
    if open_hat:
        dur = 0.22
    t = np.arange(int(SR * dur)) / SR
    n = rng.standard_normal(len(t))
    decay = 15.0 if open_hat else 68.0
    env = np.exp(-t * decay)
    sig = highpass(n * env, 6500.0) * 0.24 * bright
    return sig

def synth_shaker(dur=0.075, accent=1.0):
    t = np.arange(int(SR * dur)) / SR
    n = rng.standard_normal(len(t))
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.8
    return bandpass(n * env, 4800.0, 11500.0) * 0.14 * accent

def synth_pluck(midi_note, dur=0.55, brightness=1.0):
    """Warm kalimba/acoustic-marimba hybrid pluck."""
    t = np.arange(int(SR * dur)) / SR
    f = midi_to_hz(midi_note)
    # Slight harmonic shimmer
    sig = (
        np.sin(2.0 * math.pi * f * t) * 0.62
        + np.sin(2.0 * math.pi * f * 2.0 * t) * 0.28 * np.exp(-t * 9.0) * brightness
        + np.sin(2.0 * math.pi * f * 3.0 * t) * 0.12 * np.exp(-t * 16.0) * brightness
        + np.sin(2.0 * math.pi * f * 4.0 * t) * 0.05 * np.exp(-t * 25.0) * brightness
    )
    attack = 1.0 - np.exp(-t * 420.0)
    env = attack * np.exp(-t * 6.2)
    return sig * env * 0.42

def synth_bass_note(midi_note, dur=0.26, cutoff=480.0):
    t = np.arange(int(SR * dur)) / SR
    f = midi_to_hz(midi_note)
    # Warm sub + slightly detuned saw
    sub = np.sin(2.0 * math.pi * f * t) * 0.72
    saw = 2.0 * ((f * t) % 1.0) - 1.0
    saw = lowpass(saw, cutoff)
    attack = 1.0 - np.exp(-t * 260.0)
    env = attack * np.exp(-t * 7.2) * (1.0 - np.exp(-(dur - t) * 90.0))
    return (sub + saw * 0.42) * env * 0.50

def synth_pad_chord(notes, dur, cutoff=1350.0, vol=0.16):
    n = int(SR * dur)
    t = np.arange(n) / SR
    left = np.zeros(n)
    right = np.zeros(n)
    for idx, m in enumerate(notes):
        f = midi_to_hz(m)
        det = 0.0028 * (idx + 1)
        ph_l = 2.0 * math.pi * f * (1.0 - det) * t + (idx * 0.7)
        ph_r = 2.0 * math.pi * f * (1.0 + det) * t + (idx * 1.1)
        # Soft supersaw-ish blend using harmonics (clean, alias-free!)
        vl = (np.sin(ph_l) * 0.55 + np.sin(2 * ph_l) * 0.25 + np.sin(3 * ph_l) * 0.12 + np.sin(0.5 * ph_l) * 0.18)
        vr = (np.sin(ph_r) * 0.55 + np.sin(2 * ph_r) * 0.25 + np.sin(3 * ph_r) * 0.12 + np.sin(0.5 * ph_r) * 0.18)
        pan = (idx / max(1, len(notes) - 1)) * 0.5 + 0.25
        left += vl * (1.0 - pan * 0.55)
        right += vr * (0.45 + pan * 0.55)
    norm = max(1, len(notes))
    env = np.minimum(t / 0.28, 1.0) * np.minimum((dur - t) / 0.45, 1.0)
    # Slow warm breathing LFO
    lfo = 0.88 + 0.12 * np.sin(2.0 * math.pi * 0.35 * t)
    stereo = np.stack([left / norm, right / norm], axis=-1) * env[:, None] * lfo[:, None] * vol
    return lowpass(stereo, cutoff)

def synth_lead_note(midi_note, dur=0.75, vol=0.20):
    t = np.arange(int(SR * dur)) / SR
    f = midi_to_hz(midi_note)
    vib = 1.0 + 0.0045 * np.sin(2.0 * math.pi * 5.2 * t) * np.minimum(t / 0.18, 1.0)
    phase = 2.0 * math.pi * np.cumsum(f * vib) / SR
    sig = (
        np.sin(phase) * 0.52
        + np.sin(2.0 * phase) * 0.28
        + np.sin(3.0 * phase) * 0.14
        + np.sin(4.0 * phase) * 0.06
    )
    attack = 1.0 - np.exp(-t * 32.0)
    release = np.minimum((dur - t) / 0.18, 1.0)
    env = attack * np.exp(-t * 1.45) * release
    return sig * env * vol

def synth_whoosh(dur=1.4, peak=0.14, up=True):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2.2
    # Sweep filter in overlapping bands for silky wind whoosh
    lo_b = bandpass(x, 180.0, 620.0)
    mid_b = bandpass(x, 550.0, 1850.0)
    hi_b = bandpass(x, 1500.0, 4800.0)
    p = t / dur if up else 1.0 - (t / dur)
    w_lo = np.clip(1.0 - p * 1.8, 0, 1)
    w_mid = np.sin(np.pi * p)
    w_hi = np.clip((p - 0.35) * 1.6, 0, 1)
    mono = (lo_b * w_lo + mid_b * w_mid + hi_b * w_hi) * env * peak
    pan = np.linspace(0.25, 0.75, n) if up else np.linspace(0.75, 0.25, n)
    return mono * (1.0 - pan * 0.4), mono * (0.6 + pan * 0.4)

def synth_chime(midi_note=86, dur=1.2, vol=0.09):
    t = np.arange(int(SR * dur)) / SR
    f = midi_to_hz(midi_note)
    sig = (
        np.sin(2.0 * math.pi * f * t) * 0.65
        + np.sin(2.0 * math.pi * f * 2.0 * t) * 0.22 * np.exp(-t * 5.0)
        + np.sin(2.0 * math.pi * f * 3.01 * t) * 0.12 * np.exp(-t * 8.0)
    )
    env = (1.0 - np.exp(-t * 180.0)) * np.exp(-t * 3.4)
    return sig * env * vol

def synth_riser(dur=2.4, vol=0.14):
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    p = t / dur
    lo = bandpass(noise, 300.0, 1400.0)
    hi = bandpass(noise, 1800.0, 7500.0)
    sweep = (lo * (1.0 - p) + hi * p) * (p ** 2.2) * vol
    # Add harmonic tone swell
    f = 293.66 * (1.0 + p * 0.5)
    ph = 2.0 * math.pi * np.cumsum(f) / SR
    tone = np.sin(ph) * (p ** 2.4) * vol * 0.45
    return sweep + tone

# Harmonic progressions (MIDI notes)
PROG_MAIN = [
    {"bass": 38, "pad": [50, 57, 62, 66, 69], "arp": [62, 66, 69, 73, 74, 76, 74, 69]},  # Dmaj9
    {"bass": 35, "pad": [47, 54, 59, 62, 66], "arp": [59, 62, 66, 69, 71, 74, 71, 66]},  # Bm7
    {"bass": 43, "pad": [55, 59, 62, 66, 69], "arp": [62, 66, 69, 71, 74, 78, 74, 69]},  # Gmaj9
    {"bass": 45, "pad": [57, 61, 64, 66, 69], "arp": [61, 64, 69, 73, 76, 73, 69, 64]},  # A6
]

PROG_EPIC = [
    {"bass": 40, "pad": [52, 55, 59, 62, 66], "arp": [64, 67, 71, 74, 76, 79, 74, 71]},  # Em9
    {"bass": 43, "pad": [55, 59, 62, 66, 69], "arp": [62, 67, 71, 74, 78, 74, 71, 67]},  # Gmaj9
    {"bass": 38, "pad": [50, 57, 62, 66, 69], "arp": [62, 66, 69, 74, 76, 81, 76, 74]},  # Dmaj9
    {"bass": 45, "pad": [57, 61, 64, 69, 71], "arp": [64, 69, 73, 76, 78, 76, 73, 69]},  # Aadd9
]

def main():
    print("Synthesizing energetic 2026 travel-documentary soundtrack...")
    drums = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    bass = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    pads = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    plucks = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    lead = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    sfx = np.zeros((N_SAMPLES, 2), dtype=np.float64)

    kick_env_curve = np.ones(N_SAMPLES, dtype=np.float64)

    n_bars = int(math.ceil(DURATION / BAR))
    kick_snd = synth_kick()
    clap_snd = synth_clap()
    hat_c = synth_hat(open_hat=False)
    hat_o = synth_hat(open_hat=True)

    for b in range(n_bars):
        t0 = b * BAR
        if t0 >= DURATION:
            break

        # Section energy map synced to the 102s video structure!
        # Opening: 0–6s (bars 0–2) -> atmospheric warm swell building into beat drop at bar 3 (6.0s)!
        # Route 1–2: 6–18s (bars 3–8) -> energetic groove enters
        # Route 3–4: 18–34.4s (bars 9–16) -> full warm pulse + sparkling plucks
        # Route 5–6: 34.4–49s (bars 17–24) -> epic cross-peninsula lift + soaring lead!
        # Route 7–9: 49–73.2s (bars 25–36) -> bouncy driving travel groove
        # Route 10: 73.2–87.8s (bars 37–43) -> energetic high-momentum sprint!
        # Final illumination: 87.8–98.4s (bars 44–48) -> grand cinematic climax swell
        # Outro zoom-out: 98.4–102s (bars 49–50) -> warm resolving Dmaj9 fade
        if b < 3:
            sec = "intro"
            prog = PROG_MAIN
        elif b < 17:
            sec = "groove"
            prog = PROG_MAIN
        elif b < 25:
            sec = "epic"
            prog = PROG_EPIC
        elif b < 37:
            sec = "groove2"
            prog = PROG_MAIN
        elif b < 44:
            sec = "drive"
            prog = PROG_EPIC
        elif b < 49:
            sec = "finale"
            prog = PROG_MAIN
        else:
            sec = "outro"
            prog = PROG_MAIN

        ch = prog[b % 4]
        pad_dur = min(BAR + 0.35, DURATION - t0)

        if sec == "intro":
            cutoff = 650.0 + b * 280.0
            p = synth_pad_chord(ch["pad"], pad_dur, cutoff=cutoff, vol=0.14 + b * 0.02)
            add_stereo(pads, t0, p[:, 0], p[:, 1])
            # Gentle sparkling arp teases
            for k in range(8):
                tk = t0 + k * (BEAT / 2.0)
                if tk >= DURATION:
                    break
                if b >= 1 or k % 2 == 0:
                    note = ch["arp"][k % len(ch["arp"])]
                    pl = synth_pluck(note, dur=0.55, brightness=0.8) * (0.35 + b * 0.14)
                    pan = 0.3 + 0.4 * ((k % 2) == 0)
                    add_stereo(plucks, tk, pl * (1.0 - pan * 0.5), pl * (0.5 + pan * 0.5))
            if b == 2:
                # Subtle kick teaser into the drop at 6.0s!
                add_stereo(drums, t0 + 1.0, kick_snd * 0.45)
                add_stereo(drums, t0 + 1.5, kick_snd * 0.65)
            continue

        if sec == "outro":
            # Warm resolving Dmaj9 hold
            if b == 49:
                p = synth_pad_chord([50, 57, 62, 66, 69, 73], DURATION - t0, cutoff=1150.0, vol=0.22)
                add_stereo(pads, t0, p[:, 0], p[:, 1])
                add_stereo(bass, t0, synth_bass_note(38, dur=min(2.8, DURATION - t0), cutoff=320.0) * 0.72)
                add_stereo(sfx, t0, synth_chime(86, dur=2.6, vol=0.10))
                add_stereo(sfx, t0 + 0.15, synth_chime(90, dur=2.4, vol=0.07))
            continue

        # Pad layer
        pad_vol = {"groove": 0.16, "epic": 0.21, "groove2": 0.17, "drive": 0.21, "finale": 0.25}[sec]
        pad_cut = {"groove": 1350, "epic": 1850, "groove2": 1450, "drive": 1950, "finale": 2300}[sec]
        p = synth_pad_chord(ch["pad"], pad_dur, cutoff=pad_cut, vol=pad_vol)
        add_stereo(pads, t0, p[:, 0], p[:, 1])

        # Drums (4-on-the-floor warm travel pulse!)
        k_vol = {"groove": 0.85, "epic": 0.96, "groove2": 0.88, "drive": 1.0, "finale": 0.92}[sec]
        if sec == "finale" and b == 44:
            # One airy cinematic impact beat before groove blossoms
            add_stereo(drums, t0, kick_snd * 1.15)
        for beat_idx in range(4):
            tb = t0 + beat_idx * BEAT
            if tb >= DURATION:
                break
            add_stereo(drums, tb, kick_snd * k_vol)
            # Sidechain duck curve (dips to 0.42 on beat, recovers smoothly over ~0.35s)
            i0 = int(tb * SR)
            sc_len = min(int(0.38 * SR), N_SAMPLES - i0)
            if sc_len > 0:
                tt = np.arange(sc_len) / SR
                duck = 1.0 - 0.52 * np.exp(-tt * 9.5)
                kick_env_curve[i0:i0 + sc_len] = np.minimum(kick_env_curve[i0:i0 + sc_len], duck)
            # Clap on 2 and 4
            if beat_idx in (1, 3):
                c_vol = 0.65 if sec != "finale" else 0.78
                add_stereo(drums, tb, clap_snd * c_vol)
            # Offbeat open hat in higher-energy sections
            th_off = tb + BEAT * 0.5
            if th_off < DURATION and sec in ("epic", "drive", "finale", "groove2"):
                add_stereo(drums, th_off, hat_o * 0.34)
            # Crisp 16th-note shaker groove for travel energy
            for s16 in range(4):
                ts = tb + s16 * (BEAT / 4.0)
                if ts >= DURATION:
                    break
                acc = 1.0 if s16 == 2 else (0.55 if s16 == 0 else 0.72)
                sh = synth_shaker(accent=acc * (0.95 if sec in ("epic", "drive", "finale") else 0.72))
                pan = 0.35 if (s16 % 2 == 0) else 0.65
                add_stereo(drums, ts, sh * (1.0 - pan * 0.35), sh * (0.65 + pan * 0.35))
                if s16 % 2 == 1:
                    add_stereo(drums, ts, hat_c * 0.45)

        # Driving rhythmic bassline (bouncy 8ths)
        b_vol = {"groove": 0.78, "epic": 0.90, "groove2": 0.80, "drive": 0.94, "finale": 0.88}[sec]
        pattern = [1, 0, 1, 1, 0, 1, 1, 0] if sec in ("epic", "drive", "finale") else [1, 0, 0, 1, 1, 0, 1, 0]
        for k in range(8):
            if pattern[k]:
                tk = t0 + k * (BEAT / 2.0)
                note = ch["bass"] if k != 6 else ch["bass"] + (12 if b % 2 == 1 else 0)
                bn = synth_bass_note(note, dur=0.27, cutoff=560.0 if sec in ("epic", "drive", "finale") else 460.0) * b_vol
                add_stereo(bass, tk, bn)

        # Sparkling marimba/kalimba travel arpeggio plucks
        pl_vol = {"groove": 0.62, "epic": 0.72, "groove2": 0.66, "drive": 0.78, "finale": 0.75}[sec]
        for k in range(8):
            tk = t0 + k * (BEAT / 2.0)
            if tk >= DURATION:
                break
            note = ch["arp"][k % len(ch["arp"])]
            # Subtle octave lift on epic/drive/finale
            if sec in ("epic", "finale") and k in (4, 5):
                note += 12
            pl = synth_pluck(note, dur=0.48, brightness=1.05 if sec in ("epic", "drive", "finale") else 0.9) * pl_vol
            pan = 0.28 if k % 2 == 0 else 0.72
            add_stereo(plucks, tk, pl * (1.0 - pan * 0.45), pl * (0.55 + pan * 0.45))

        # Soaring uplifting lead melody in epic, drive & finale sections
        if sec in ("epic", "drive", "finale"):
            mel_sets = {
                0: [(0.0, 74, 0.9), (1.0, 76, 0.5), (1.5, 78, 0.5)],
                1: [(0.0, 78, 0.7), (0.75, 76, 0.5), (1.25, 74, 0.75)],
                2: [(0.0, 74, 0.7), (0.75, 76, 0.5), (1.25, 81, 0.85)],
                3: [(0.0, 78, 0.75), (0.75, 76, 0.6), (1.35, 73, 0.65)],
            }
            if sec == "finale":
                mel_sets = {
                    0: [(0.0, 81, 1.0), (1.0, 78, 0.5), (1.5, 81, 0.5)],
                    1: [(0.0, 83, 0.9), (1.0, 81, 0.5), (1.5, 78, 0.5)],
                    2: [(0.0, 86, 1.1), (1.1, 83, 0.5), (1.55, 81, 0.5)],
                    3: [(0.0, 78, 0.9), (1.0, 76, 0.5), (1.5, 74, 0.6)],
                }
            l_vol = 0.16 if sec == "finale" else 0.125
            for off, note, d_n in mel_sets[b % 4]:
                ln = synth_lead_note(note, dur=d_n, vol=l_vol)
                add_stereo(lead, t0 + off, ln * 0.95, ln * 1.05)

    # Apply smooth sidechain ducking to pads & bass
    pads *= kick_env_curve[:, None]
    bass *= (0.45 + 0.55 * kick_env_curve)[:, None]

    # Spatial FX
    plucks = stereo_delay(plucks, delay_s=0.375, feedback=0.40, mix=0.34)
    lead = stereo_delay(lead, delay_s=0.375, feedback=0.44, mix=0.38)
    pads = simple_reverb(pads, wet=0.30)
    lead = simple_reverb(lead, wet=0.36)
    plucks = simple_reverb(plucks, wet=0.18)

    # Cinematic zoom whooshes & tasteful chimes aligned to video transitions
    whooshes = [
        (3.8, 1.8, 0.13, True),    # Opening zoom India -> South India
        (17.6, 1.3, 0.10, True),   # Route 3 zoom into Western Ghats
        (34.0, 1.4, 0.12, False),  # Route 5 zoom out Hubballi -> Chennai
        (38.9, 1.1, 0.09, False),  # Route 6 sweep down to Rameswaram
        (56.6, 1.1, 0.09, True),   # Route 8 zoom into Sakleshpur
        (65.8, 1.0, 0.08, True),   # Route 9 zoom into Mysuru
        (87.6, 1.8, 0.14, False),  # Final zoom out across South India
        (98.2, 2.2, 0.11, False),  # Majestic final pull-out to all of India
    ]
    for ts, dur, peak, up in whooshes:
        wl, wr = synth_whoosh(dur=dur, peak=peak, up=up)
        add_stereo(sfx, ts, wl, wr)

    # Subtle rising swell leading into the grand finale illumination (90.2s)
    r_sig = synth_riser(dur=2.4, vol=0.13)
    add_stereo(sfx, 87.8, r_sig * 0.9, r_sig * 1.1)

    # Soft musical chimes at route chapter markers
    chapter_times = [6.0, 10.6, 18.0, 25.0, 34.4, 39.2, 49.0, 54.8, 64.0, 73.2, 90.2]
    chime_notes = [74, 78, 81, 74, 83, 86, 78, 81, 74, 83, 86]
    for ct, cn in zip(chapter_times, chime_notes):
        ch_s = synth_chime(cn, dur=1.2, vol=0.065)
        add_stereo(sfx, ct, ch_s * 0.9, ch_s * 1.1)

    sfx = simple_reverb(sfx, wet=0.25)

    # Sum master bus
    mix = drums * 0.62 + bass * 0.56 + pads * 0.68 + plucks * 0.64 + lead * 0.62 + sfx * 0.85

    # Clean gentle fade-in (0.4s) & fade-out (2.0s)
    fi = int(0.45 * SR)
    fo = int(2.0 * SR)
    mix[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    mix[-fo:] *= (np.linspace(1.0, 0.0, fo) ** 1.4)[:, None]

    # DC block + soft mastering saturation + normalize to -1.0 dBTP peak
    mix -= np.mean(mix, axis=0, keepdims=True)
    mix = np.tanh(mix * 1.22) * 0.90
    peak = np.max(np.abs(mix))
    if peak > 0:
        mix = mix / peak * 0.891  # -1.0 dBTP

    rms = float(np.sqrt(np.mean(mix ** 2)))
    print(f"Master stats: duration={len(mix)/SR:.2f}s, peak={20*math.log10(peak):.2f} dB, rms={20*math.log10(rms+1e-9):.2f} dB (post-norm -1.0 dBTP)")

    pcm = np.clip(mix * 32767.0, -32768, 32767).astype(np.int16)
    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT_WAV), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Saved {OUT_WAV} ({OUT_WAV.stat().st_size / (1024*1024):.2f} MB)")

if __name__ == "__main__":
    main()
