import json
import os
import subprocess
import numpy as np
from faster_whisper import WhisperModel

AUDIO_PATH = "/home/antigravity/gagankamble0512-png/audio/video/public/audio/voiceover.mp3"
OUT_DIR = "/home/antigravity/gagankamble0512-png/audio/video/src/data"
os.makedirs(OUT_DIR, exist_ok=True)

def detect_pauses(audio_path):
    """Use ffmpeg silencedetect to find natural pauses."""
    cmd = [
        "ffmpeg", "-i", audio_path,
        "-af", "silencedetect=noise=-32dB:d=0.45",
        "-f", "null", "-"
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    pauses = []
    start = None
    for line in res.stderr.splitlines():
        if "silence_start:" in line:
            try:
                start = float(line.split("silence_start:")[1].strip().split()[0])
            except Exception:
                pass
        elif "silence_end:" in line and start is not None:
            try:
                parts = line.split("silence_end:")[1].strip().split()
                end = float(parts[0])
                dur = end - start
                pauses.append({"start": round(start, 3), "end": round(end, 3), "duration": round(dur, 3)})
            except Exception:
                pass
            start = None
    return pauses

def main():
    print("Detecting pauses...", flush=True)
    pauses = detect_pauses(AUDIO_PATH)
    print(f"Found {len(pauses)} pauses >= 0.45s", flush=True)

    # Probe exact duration
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", AUDIO_PATH],
        capture_output=True, text=True
    )
    duration = float(probe.stdout.strip())
    print(f"Audio duration: {duration:.3f}s", flush=True)

    print("Loading faster-whisper model (small, int8, cpu)...", flush=True)
    model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4)

    initial_prompt = (
        "यह कहानी है हनुमान जी की। अंजना, केसरी, सूर्य देव, इंद्र का वज्र, वायु देव, "
        "समुद्र लांघना, लंका, अशोक वाटिका, माता सीता का आशीर्वाद, भीम और पूँछ, "
        "अमरत्व, चिरंजीवी, पर असली रहस्य अभी बाकी है। राम भक्त हनुमान, प्रमाण और संदेश।"
    )

    def load_audio_ffmpeg(path, sr=16000):
        cmd = [
            "ffmpeg", "-nostdin", "-threads", "0", "-i", path,
            "-f", "s16le", "-ac", "1", "-acodec", "pcm_s16le", "-ar", str(sr), "-"
        ]
        out = subprocess.run(cmd, capture_output=True, check=True)
        return np.frombuffer(out.stdout, np.int16).flatten().astype(np.float32) / 32768.0

    print("Decoding audio to 16kHz PCM via ffmpeg...", flush=True)
    audio_np = load_audio_ffmpeg(AUDIO_PATH)
    print(f"Decoded {len(audio_np)} samples ({len(audio_np)/16000:.2f}s)", flush=True)

    print("Transcribing Hindi audio with word timestamps...", flush=True)
    segments_gen, info = model.transcribe(
        audio_np,
        language="hi",
        task="transcribe",
        beam_size=1,
        best_of=1,
        word_timestamps=True,
        vad_filter=False,
        initial_prompt=initial_prompt,
        condition_on_previous_text=True,
    )

    segments = []
    for i, seg in enumerate(segments_gen):
        words = []
        if seg.words:
            for w in seg.words:
                words.append({
                    "word": w.word.strip(),
                    "start": round(w.start, 3),
                    "end": round(w.end, 3),
                    "prob": round(w.probability, 3),
                })
        item = {
            "id": i,
            "start": round(seg.start, 3),
            "end": round(seg.end, 3),
            "text": seg.text.strip(),
            "words": words,
        }
        segments.append(item)
        print(f"[{item['start']:6.2f} - {item['end']:6.2f}] {item['text']}", flush=True)

    out = {
        "duration": round(duration, 3),
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "pauses": pauses,
        "segments": segments,
    }
    out_path = os.path.join(OUT_DIR, "transcript_raw.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)

    print(f"\nSaved {len(segments)} segments to {out_path}", flush=True)

if __name__ == "__main__":
    main()
