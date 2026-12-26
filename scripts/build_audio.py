import json
import os
import subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
ROOT = "/home/antigravity/gagankamble0512-png/audio"
VOICE_MP3 = os.path.join(ROOT, "video/public/audio/voiceover.mp3")
TIMELINE_JSON = os.path.join(ROOT, "video/src/data/timeline.json")
OUT_SFX_WAV = os.path.join(ROOT, "video/public/audio/sfx_and_music.wav")
OUT_MASTER_M4A = os.path.join(ROOT, "video/public/audio/master_audio.m4a")


def bandpass(sig, low, high, order=3):
    nyq = 0.5 * SR
    lo = max(1e-4, low / nyq)
    hi = min(0.999, high / nyq)
    sos = butter(order, [lo, hi], btype="band", output="sos")
    return sosfilt(sos, sig)


def lowpass(sig, cutoff, order=3):
    sos = butter(order, min(0.999, cutoff / (0.5 * SR)), btype="low", output="sos")
    return sosfilt(sos, sig)


def add_at(buf, sound, start_sec, gain=1.0):
    i0 = int(start_sec * SR)
    if i0 >= len(buf) or i0 + len(sound) <= 0:
        return
    src_start = max(0, -i0)
    dst_start = max(0, i0)
    length = min(len(sound) - src_start, len(buf) - dst_start)
    if length > 0:
        buf[dst_start : dst_start + length] += sound[src_start : src_start + length] * gain


def gen_curtain_swish(dur=1.1, rng=None):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    env = np.sin(np.pi * t / dur) ** 1.6
    s1 = bandpass(noise, 260, 1100, order=3)
    s2 = bandpass(noise, 900, 2600, order=2) * 0.4
    return (s1 + s2) * env * 0.45


def gen_wind(dur=2.4, rng=None):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    w = bandpass(noise, 140, 560, order=3)
    mod = 0.65 + 0.35 * np.sin(2 * np.pi * 0.45 * t + rng.uniform(0, 6))
    fade = np.minimum(1.0, np.minimum(t / 0.35, (dur - t) / 0.35))
    return w * mod * fade * 0.32


def gen_thunder(dur=2.6, rng=None):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    # Sharp lightning crack + deep rolling rumble
    crack_env = np.exp(-t * 18.0)
    crack = bandpass(rng.standard_normal(n), 400, 3800, order=2) * crack_env * 0.85
    rumble_env = (1 - np.exp(-t * 12)) * np.exp(-t * 1.15)
    rumble = lowpass(rng.standard_normal(n), 155, order=4) * rumble_env * 1.6
    sub = np.sin(2 * np.pi * (55 - 18 * np.minimum(t, 1.0)) * t) * np.exp(-t * 2.2) * 0.5
    return (crack + rumble + sub) * 0.72


def gen_waves(dur=2.4, rng=None):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * 0.38 * t + rng.uniform(0, 6))
    low = lowpass(noise, 340, order=3) * swell
    foam = bandpass(noise, 700, 2400, order=2) * (swell ** 2) * 0.25
    fade = np.minimum(1.0, np.minimum(t / 0.3, (dur - t) / 0.3))
    return (low + foam) * fade * 0.35


def gen_whoosh(dur=1.4, rng=None):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n)
    env = np.sin(np.pi * (t / dur)) ** 2.2
    w_lo = bandpass(noise, 180, 650, order=3) * (1 - t / dur * 0.5)
    w_hi = bandpass(noise, 650, 2100, order=2) * np.sin(np.pi * t / dur)
    return (w_lo + w_hi * 0.75) * env * 0.55


def gen_birds(dur=2.4, rng=None):
    n = int(dur * SR)
    buf = np.zeros(n)
    # Gentle soft chirps at airy intervals
    for _ in range(rng.integers(2, 5)):
        start = rng.uniform(0.1, dur - 0.35)
        cdur = rng.uniform(0.08, 0.16)
        m = int(cdur * SR)
        tt = np.linspace(0, cdur, m, endpoint=False)
        f0 = rng.uniform(2200, 3400)
        f1 = f0 * rng.uniform(1.18, 1.48)
        freq = f0 + (f1 - f0) * np.sin(np.pi * tt / cdur)
        phase = 2 * np.pi * np.cumsum(freq) / SR
        chirp = np.sin(phase) * np.sin(np.pi * tt / cdur) ** 1.5 * 0.16
        add_at(buf, chirp, start, 1.0)
    return buf


def gen_deep_thud(dur=1.1, rng=None):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 92 * np.exp(-t * 4.5) + 34
    phase = 2 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * 4.0)
    hit = lowpass(rng.standard_normal(n), 220, order=3) * np.exp(-t * 18.0) * 0.65
    return (body + hit) * 0.78


def gen_temple_bell(dur=4.5):
    n = int(dur * SR)
    t = np.linspace(0, dur, n, endpoint=False)
    # Warm Indian brass ghanta bell partials
    partials = [
        (432.0, 1.0, 0.95),
        (864.0, 0.48, 1.45),
        (1288.0, 0.28, 2.1),
        (1748.0, 0.18, 2.9),
        (2165.0, 0.12, 3.6),
    ]
    sig = np.zeros(n)
    for freq, amp, decay in partials:
        vibr = 1.0 + 0.0018 * np.sin(2 * np.pi * 4.2 * t)
        sig += amp * np.sin(2 * np.pi * freq * vibr * t) * np.exp(-t * decay)
    attack = 1.0 - np.exp(-t * 180.0)
    return sig * attack * 0.48


def gen_heartbeat(dur=4.0):
    n = int(dur * SR)
    buf = np.zeros(n)
    for beat_t in [0.2, 1.2, 2.2, 3.2]:
        for offset, freq0, amp in [(0.0, 62.0, 0.85), (0.24, 52.0, 0.55)]:
            m = int(0.28 * SR)
            tt = np.linspace(0, 0.28, m, endpoint=False)
            freq = freq0 * np.exp(-tt * 7.5) + 28
            ph = 2 * np.pi * np.cumsum(freq) / SR
            thump = np.sin(ph) * np.exp(-tt * 14.0) * amp
            add_at(buf, thump, beat_t + offset, 1.0)
    return buf * 0.72


def gen_soft_flute_and_drum(total_sec, rng):
    """Gentle pentatonic bansuri flute melody + warm soft drone + subtle dholak/tabla pulse."""
    n = int(total_sec * SR)
    music = np.zeros(n)
    t_all = np.linspace(0, total_sec, n, endpoint=False)

    # Warm tanpura-like Sa-Pa drone (very soft, C#3 / G#3)
    sa = 138.59
    pa = sa * 1.5
    drone = (
        0.18 * np.sin(2 * np.pi * sa * t_all)
        + 0.12 * np.sin(2 * np.pi * (sa * 2) * t_all)
        + 0.10 * np.sin(2 * np.pi * pa * t_all)
    )
    drone *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * t_all)
    music += drone * 0.18

    # Pentatonic contemplative Indian scale (Bhupali/Shivaranjani-inspired around C#4)
    scale = [277.18, 311.13, 349.23, 415.30, 466.16, 554.37, 622.25]
    # Simple serene melodic phrases repeating with gentle breathing pauses
    phrases = [
        [(0, 1.4), (1, 1.1), (2, 1.6), (3, 2.2), (2, 1.2), (1, 1.0), (0, 2.4)],
        [(3, 1.5), (4, 1.2), (5, 2.0), (4, 1.3), (3, 1.5), (2, 1.2), (0, 2.8)],
        [(2, 1.3), (3, 1.4), (4, 1.8), (3, 1.2), (2, 1.5), (1, 1.4), (0, 2.6)],
        [(0, 1.2), (2, 1.4), (3, 1.6), (5, 2.1), (4, 1.3), (3, 1.5), (2, 2.2)],
    ]

    cur = 2.0
    p_idx = 0
    while cur < total_sec - 4.0:
        phrase = phrases[p_idx % len(phrases)]
        p_idx += 1
        for note_i, dur in phrase:
            if cur + dur >= total_sec - 2.0:
                break
            freq = scale[note_i]
            m = int(dur * SR)
            tt = np.linspace(0, dur, m, endpoint=False)
            # Soft breathy bansuri timbre (fundamental + gentle 2nd harmonic + filtered breath)
            vibrato = 1.0 + 0.0045 * np.sin(2 * np.pi * 4.6 * tt) * np.minimum(1.0, tt / 0.4)
            ph = 2 * np.pi * np.cumsum(freq * vibrato) / SR
            tone = np.sin(ph) * 0.78 + np.sin(ph * 2) * 0.16 + np.sin(ph * 3) * 0.05
            breath = bandpass(rng.standard_normal(m), freq * 0.85, freq * 2.2, order=2) * 0.05
            env = np.minimum(1.0, tt / 0.22) * np.minimum(1.0, (dur - tt) / 0.35)
            add_at(music, (tone + breath) * env, cur, 0.22)
            cur += dur * 0.96
        # Breathing space between phrases
        cur += rng.uniform(2.2, 4.0)

    # Gentle soft low drum pulse (like distant dholak/mridangam)
    beat_sec = 1.25  # calm devotional tempo
    bt = 3.0
    step = 0
    while bt < total_sec - 3.5:
        accent = 1.0 if step % 4 == 0 else (0.55 if step % 2 == 0 else 0.3)
        m = int(0.32 * SR)
        tt = np.linspace(0, 0.32, m, endpoint=False)
        f0 = 88.0 if step % 4 == 0 else 118.0
        freq = f0 * np.exp(-tt * 7.0) + 46.0
        ph = 2 * np.pi * np.cumsum(freq) / SR
        drum = np.sin(ph) * np.exp(-tt * 9.5)
        add_at(music, drum, bt, 0.14 * accent)
        bt += beat_sec
        step += 1

    # Smooth fade in/out
    fade_in = np.minimum(1.0, t_all / 2.2)
    fade_out = np.minimum(1.0, (total_sec - t_all) / 3.0)
    return music * fade_in * fade_out


def main():
    with open(TIMELINE_JSON, "r", encoding="utf-8") as f:
        tl = json.load(f)

    total_sec = float(tl["durationSec"])
    n = int(np.ceil(total_sec * SR))
    rng = np.random.default_rng(108)

    print(f"Generating procedural music & SFX track ({total_sec:.3f}s)...", flush=True)
    bed = gen_soft_flute_and_drum(total_sec, rng)
    sfx = np.zeros(n)

    # 1. Chapter curtain swishes (open & close)
    for ch in tl["chapters"]:
        if ch["number"] == 1:
            add_at(sfx, gen_curtain_swish(1.2, rng), 1.3, 0.52)
        else:
            add_at(sfx, gen_curtain_swish(0.95, rng), max(0, ch["start"] - 1.1), 0.45)
            add_at(sfx, gen_curtain_swish(1.1, rng), ch["start"] + 0.9, 0.50)
    # Final curtain close swish
    add_at(sfx, gen_curtain_swish(1.4, rng), max(0, total_sec - 1.85), 0.50)

    # 2. Scene-specific SFX per shot
    last_bell = -10.0
    for shot in tl["shots"]:
        st = float(shot["start"])
        du = max(0.8, float(shot["end"]) - st)
        sc = shot["scene"]
        if sc in ("mystery_mountains_dawn", "mystery_hanuman"):
            add_at(sfx, gen_wind(du + 0.2, rng), st, 0.24)
        elif sc == "indra_vajra_storm":
            add_at(sfx, gen_thunder(2.5, rng), st + 0.22, 0.48)
        elif sc in ("bal_hanuman_sun_leap", "bal_hanuman_sun_close", "bal_hanuman_fall_vayu"):
            add_at(sfx, gen_whoosh(min(1.5, du), rng), st + 0.1, 0.34)
        elif sc == "hanuman_ocean_launch":
            add_at(sfx, gen_waves(du + 0.3, rng), st, 0.28)
            add_at(sfx, gen_whoosh(1.2, rng), st + 0.4, 0.38)
        elif sc in ("hanuman_ocean_fly_wide", "hanuman_ocean_fly_close", "lanka_horizon_approach"):
            add_at(sfx, gen_waves(du + 0.2, rng), st, 0.22)
            add_at(sfx, gen_whoosh(min(1.3, du), rng), st + 0.15, 0.26)
        elif sc in ("ashok_vatika_sita", "sita_blessing_hanuman"):
            add_at(sfx, gen_birds(du + 0.2, rng), st, 0.42)
        elif sc in ("bhima_straining_tail", "bhima_meets_tail"):
            if sc == "bhima_straining_tail":
                add_at(sfx, gen_deep_thud(1.0, rng), st + 0.3, 0.42)
            else:
                add_at(sfx, gen_wind(du, rng), st, 0.18)
        elif sc == "hanuman_vishwaroop":
            add_at(sfx, gen_deep_thud(1.2, rng), st + 0.05, 0.38)
        elif sc in ("temple_bell_proof", "rama_hanuman_finale"):
            if st - last_bell > 6.0:
                add_at(sfx, gen_temple_bell(4.4), st + 0.15, 0.36)
                last_bell = st

    # 3. Curiosity break heartbeat
    cb = tl["curiosityBreak"]
    add_at(sfx, gen_heartbeat(cb["end"] - cb["start"]), cb["start"], 0.65)
    # Soft duck music slightly during curiosity break for suspense
    i0 = max(0, int(cb["start"] * SR))
    i1 = min(n, int(cb["end"] * SR))
    bed[i0:i1] *= 0.35

    # Combine music + SFX conservatively so voiceover always dominates clearly!
    m = min(len(bed), len(sfx))
    mix = bed[:m] * 0.52 + sfx[:m] * 0.50
    peak = np.max(np.abs(mix))
    if peak > 0.85:
        mix = mix / peak * 0.85

    wav_i16 = np.int16(np.clip(mix, -1.0, 1.0) * 32767)
    wavfile.write(OUT_SFX_WAV, SR, wav_i16)
    print(f"Wrote background track: {OUT_SFX_WAV}", flush=True)

    # Mix untouched original voiceover (kept loudest!) with SFX+music via ffmpeg
    # Using amix with normalize=0 and explicit volumes so voice is NEVER attenuated or altered!
    cmd = [
        "ffmpeg", "-y",
        "-i", VOICE_MP3,
        "-i", OUT_SFX_WAV,
        "-filter_complex",
        "[0:a]aresample=44100,aformat=channel_layouts=stereo,volume=1.0[v];"
        "[1:a]aresample=44100,aformat=channel_layouts=stereo,volume=0.32[b];"
        "[v][b]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.96[out]",
        "-map", "[out]",
        "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
        "-t", f"{total_sec:.6f}",
        OUT_MASTER_M4A,
    ]
    subprocess.run(cmd, check=True)
    print(f"Wrote master mixed audio: {OUT_MASTER_M4A}", flush=True)


if __name__ == "__main__":
    main()
