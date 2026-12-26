# 2026 South India Travel Journey — MapAnim Video

A cinematic 1080p @ 30 fps (`102.0s`) MapAnim-style animated travel video covering **8,922 km**, **12 destinations**, and **32 journeys** across Karnataka and Tamil Nadu.

## Video Output

- [`output/south_india_2026_travel.mp4`](output/south_india_2026_travel.mp4) — 1920×1080 @ 30 fps, H.264 (`yuv420p`) + AAC 48 kHz stereo (`256 kbps`)

## Preview Frames

| Opening | All Routes | Finale | Outro |
|---|---|---|---|
| ![Opening](preview/opening_india.png) | ![All Routes](preview/all_routes_south_india.png) | ![Finale](preview/finale_2026.png) | ![Outro](preview/outro_india.png) |

## Routes Covered

1. **Karnataka** — Hubballi ↔ Koppal (`124 km` Car ×2)
2. **Hubballi ↔ Hassan** — Car (`346 km`), Train (`346 km`), Train (`346 km`)
3. **Belur & Chikkamagaluru** — Hassan → Belur (`38 km`), Belur → Chikkamagaluru (`61 km`), Chikkamagaluru → Hassan (`110 km`)
4. **Temple Journey** — Hassan → Dharmasthala (`114 km`), Dharmasthala → Subrahmanya (`53 km`), Subrahmanya → Hassan (`97 km`), Hassan → Hubballi (`346 km` Train)
5. **Hubballi → Chennai** — `757 km` Train
6. **Coastal & Return Loop** — Chennai → Rameswaram (`558 km` Bus) → Bengaluru (`551 km` Bus) → Hubballi (`417 km` Bus)
7. **Hubballi ↔ Mysuru** — `442 km` Train ×2
8. **Sakleshpur** — Hubballi → Hassan (`346 km` Train) → Sakleshpur (`40 km` Car ×2) → Hubballi (`346 km` Train)
9. **Hassan → Mysuru** — Hubballi → Hassan (`346 km` Train) → Mysuru (`111 km` Car ×2) → Hubballi (`346 km` Train)
10. **Bengaluru → Chennai** — Hassan → Bengaluru (`185 km` Bus) → Hubballi (`350 km` Bus / Train) → Chennai (`331 km` Train / Bus) → Hubballi (`417 km` Bus)

## Project Structure

- `scripts/prepare_geo.py` — India/state GeoJSON simplifier, OSRM highway fetcher, dark-graded Esri satellite pyramid builder
- `scripts/compose_music.py` — Synthesizes the 102s 120 BPM D-major travel-documentary soundtrack (`-15.2 LUFS` / `-1.0 dBTP`)
- `web/index.html` — Deterministic HTML5 Canvas + glassmorphic HUD MapAnim engine
- `scripts/render_video.py` — 4-worker parallel Playwright + FFmpeg renderer (supports `--preview`)
