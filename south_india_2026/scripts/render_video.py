#!/usr/bin/env python3
"""
Deterministic frame-exact parallel renderer for the 2026 South India Travel MapAnim video.
- --preview       : captures 10 keyframe PNGs for visual inspection
- --workers 4     : renders 3,060 Full HD (1920x1080 @ 30fps) frames across N Chrome workers,
                    concatenates seamlessly, and muxes with assets/soundtrack.wav (AAC 256k).
"""
import argparse
import concurrent.futures
import functools
import http.server
import os
import shutil
import socketserver
import subprocess
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path("/home/antigravity/south_india_travel")
PREVIEW_DIR = ROOT / "preview"
OUTPUT_MP4 = ROOT / "output" / "south_india_2026_travel.mp4"
AUDIO_WAV = ROOT / "assets" / "soundtrack.wav"
CHUNKS_DIR = ROOT / "output" / "_chunks"

FPS = 30
DURATION = 102.0

PREVIEW_TIMES = [
    (2.2,  "01_opening_india.png"),
    (7.3,  "02_route1_hubballi_koppal.png"),
    (14.5, "03_route2_hubballi_hassan_train.png"),
    (22.0, "04_route3_belur_chikkamagaluru.png"),
    (28.7, "05_route4_temple_journey.png"),
    (37.2, "06_route5_hubballi_chennai.png"),
    (41.5, "07_route6_chennai_rameswaram.png"),
    (82.0, "08_route10_bengaluru_chennai.png"),
    (92.4, "09_final_all_routes.png"),
    (96.4, "10_final_2026_hero.png"),
]

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

def start_server():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port

def launch_page(p, url):
    browser = p.chromium.launch(
        executable_path="/usr/bin/google-chrome",
        args=[
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
            "--use-gl=angle",
            "--use-angle=swiftshader-webgl",
            "--enable-unsafe-swiftshader",
            "--disable-gpu-sandbox",
            "--headless=new",
        ],
    )
    page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
    page.on("pageerror", lambda err: print("PAGE ERROR:", err, flush=True))
    page.goto(url, wait_until="networkidle", timeout=60000)
    page.wait_for_function("window.__READY__ === true || Boolean(window.__INIT_ERROR__)", timeout=60000)
    err = page.evaluate("window.__INIT_ERROR__ || ''")
    if err:
        raise RuntimeError(f"Page init error: {err}")
    return browser, page

def render_chunk(wid, f_start, f_end, fps, url, chunk_path):
    """Render frames [f_start, f_end) in one dedicated headless Chrome + ffmpeg pipe."""
    n_frames = f_end - f_start
    ff_cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "image2pipe",
        "-vcodec", "mjpeg",
        "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "17",
        "-pix_fmt", "yuv420p",
        "-r", str(fps),
        "-g", str(fps),
        "-video_track_timescale", "30000",
        str(chunk_path),
    ]
    t0 = time.time()
    proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)
    try:
        with sync_playwright() as p:
            browser, page = launch_page(p, url)
            try:
                for idx, f in enumerate(range(f_start, f_end)):
                    ts = f / fps
                    page.evaluate(f"window.setTime({ts:.5f})")
                    buf = page.screenshot(type="jpeg", quality=93, timeout=30000)
                    proc.stdin.write(buf)
                    if (idx + 1) % 150 == 0 or (idx + 1) == n_frames:
                        elapsed = time.time() - t0
                        rate = (idx + 1) / max(elapsed, 0.01)
                        eta = (n_frames - (idx + 1)) / max(rate, 0.01)
                        print(f"  [W{wid}] {idx+1:3d}/{n_frames} ({100*(idx+1)/n_frames:5.1f}%) | {rate:4.1f} fps | ETA {eta:5.1f}s", flush=True)
            finally:
                browser.close()
    finally:
        if proc.stdin:
            proc.stdin.close()
        rc = proc.wait()
        if rc != 0:
            raise RuntimeError(f"Worker {wid} ffmpeg failed with exit code {rc}")
    return chunk_path, n_frames, time.time() - t0

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    ap.add_argument("--fps", type=int, default=FPS)
    ap.add_argument("--workers", type=int, default=4)
    args = ap.parse_args()

    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/web/index.html"
    print(f"Serving {ROOT} at {url}", flush=True)

    if args.preview:
        with sync_playwright() as p:
            browser, page = launch_page(p, url)
            PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
            t0 = time.time()
            for ts, name in PREVIEW_TIMES:
                page.evaluate(f"window.setTime({ts:.4f})")
                out = PREVIEW_DIR / name
                page.screenshot(path=str(out), type="png", timeout=30000)
                print(f"  Saved {out.name} (t={ts:.1f}s)")
            print(f"Previewed {len(PREVIEW_TIMES)} keyframes in {time.time() - t0:.2f}s")
            browser.close()
        httpd.shutdown()
        return

    fps = args.fps
    total_frames = int(round(fps * DURATION))
    n_workers = max(1, min(args.workers, 8))

    if CHUNKS_DIR.exists():
        shutil.rmtree(CHUNKS_DIR)
    CHUNKS_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_MP4.parent.mkdir(parents=True, exist_ok=True)

    # Split frames evenly across workers
    base_n = total_frames // n_workers
    rem = total_frames % n_workers
    jobs = []
    cur = 0
    for w in range(n_workers):
        cnt = base_n + (1 if w < rem else 0)
        chunk_path = CHUNKS_DIR / f"chunk_{w:02d}.mp4"
        jobs.append((w, cur, cur + cnt, fps, url, chunk_path))
        cur += cnt

    print(f"Rendering {total_frames} frames ({DURATION:.1f}s @ 1920x1080 {fps}fps) across {n_workers} parallel workers...", flush=True)
    t_all = time.time()
    try:
        with concurrent.futures.ThreadPoolExecutor(max_workers=n_workers) as ex:
            futs = [ex.submit(render_chunk, *j) for j in jobs]
            results = [f.result() for f in futs]

        # Build concat manifest
        concat_txt = CHUNKS_DIR / "concat.txt"
        concat_txt.write_text("\n".join(f"file '{j[5].resolve()}'" for j in jobs) + "\n")

        # Concat chunks losslessly and mux with AAC 256kbps stereo soundtrack
        print("Concatenating chunks & muxing soundtrack.wav -> MP4...", flush=True)
        ff_mux = [
            "ffmpeg", "-y", "-loglevel", "warning",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-i", str(AUDIO_WAV),
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
            "-shortest",
            "-movflags", "+faststart",
            str(OUTPUT_MP4),
        ]
        subprocess.run(ff_mux, check=True)
    finally:
        httpd.shutdown()

    # Clean temp chunks
    shutil.rmtree(CHUNKS_DIR, ignore_errors=True)
    size_mb = OUTPUT_MP4.stat().st_size / (1024 * 1024)
    print(f"COMPLETE in {time.time() - t_all:.1f}s! -> {OUTPUT_MP4} ({size_mb:.2f} MB)", flush=True)

if __name__ == "__main__":
    main()
