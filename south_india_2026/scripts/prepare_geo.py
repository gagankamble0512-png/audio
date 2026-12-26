#!/usr/bin/env python3
"""
Prepare all geographic data for the 2026 South India MapAnim video:
1. Simplify India state GeoJSON (keep full India + Karnataka/Tamil Nadu/etc. crisp)
2. Extract Sri Lanka & neighboring landmass context for realism
3. Fetch real OSRM driving geometries for every unique city pair
4. Download & color-grade seamless Esri World Imagery dark satellite basemap pyramids
"""
import json
import math
import os
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

BASE = Path("/home/antigravity/south_india_travel/assets")
GEO_DIR = BASE / "geo"
TILE_DIR = BASE / "tiles"
TILE_DIR.mkdir(parents=True, exist_ok=True)

# Accurate WGS84 coordinates for all 12 destinations
CITIES = {
    "Hubballi":       {"lat": 15.3647, "lon": 75.1240, "state": "Karnataka"},
    "Koppal":         {"lat": 15.3547, "lon": 76.1548, "state": "Karnataka"},
    "Hassan":         {"lat": 13.0068, "lon": 76.1004, "state": "Karnataka"},
    "Belur":          {"lat": 13.1623, "lon": 75.8648, "state": "Karnataka"},
    "Chikkamagaluru": {"lat": 13.3153, "lon": 75.7754, "state": "Karnataka"},
    "Dharmasthala":   {"lat": 12.9565, "lon": 75.3806, "state": "Karnataka"},
    "Subrahmanya":    {"lat": 12.6626, "lon": 75.6149, "state": "Karnataka"},
    "Sakleshpur":     {"lat": 12.9442, "lon": 75.7866, "state": "Karnataka"},
    "Mysuru":         {"lat": 12.2958, "lon": 76.6394, "state": "Karnataka"},
    "Bengaluru":      {"lat": 12.9716, "lon": 77.5946, "state": "Karnataka"},
    "Chennai":        {"lat": 13.0827, "lon": 80.2707, "state": "Tamil Nadu"},
    "Rameswaram":     {"lat": 9.2876,  "lon": 79.3129, "state": "Tamil Nadu"},
}

# Unique undirected city pairs used across Routes 1–10
PAIRS = [
    ("Hubballi", "Koppal"),
    ("Hubballi", "Hassan"),
    ("Hassan", "Belur"),
    ("Belur", "Chikkamagaluru"),
    ("Chikkamagaluru", "Hassan"),
    ("Hassan", "Dharmasthala"),
    ("Dharmasthala", "Subrahmanya"),
    ("Subrahmanya", "Hassan"),
    ("Hubballi", "Chennai"),
    ("Chennai", "Rameswaram"),
    ("Rameswaram", "Bengaluru"),
    ("Bengaluru", "Hubballi"),
    ("Hubballi", "Mysuru"),
    ("Hassan", "Sakleshpur"),
    ("Hassan", "Mysuru"),
    ("Hassan", "Bengaluru"),
    ("Bengaluru", "Chennai"),
]

# Verify exact lat/lon of each tile conversion
def lonlat_to_tile(lon, lat, z):
    n = 2 ** z
    x = (lon + 180.0) / 360.0 * n
    lat_rad = math.radians(lat)
    y = (1.0 - math.asinh(math.tan(lat_rad)) / math.pi) / 2.0 * n
    return x, y

def tile_to_lonlat(x, y, z):
    n = 2 ** z
    lon = x / n * 360.0 - 180.0
    lat = math.degrees(math.atan(math.sinh(math.pi * (1.0 - 2.0 * y / n))))
    return lon, lat

# Douglas-Peucker simplification for crisp fast Canvas rendering
def sq_dist_seg(p, a, b):
    px, py = p
    ax, ay = a
    bx, by = b
    dx, dy = bx - ax, by - ay
    if dx == 0 and dy == 0:
        return (px - ax) ** 2 + (py - ay) ** 2
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    cx, cy = ax + t * dx, ay + t * dy
    return (px - cx) ** 2 + (py - cy) ** 2

def simplify_ring(pts, tol):
    if len(pts) <= 4:
        return pts
    tol2 = tol * tol
    stack = [(0, len(pts) - 1)]
    keep = [False] * len(pts)
    keep[0] = True
    keep[-1] = True
    while stack:
        lo, hi = stack.pop()
        if hi - lo <= 1:
            continue
        max_d = -1.0
        idx = -1
        a, b = pts[lo], pts[hi]
        for i in range(lo + 1, hi):
            d = sq_dist_seg(pts[i], a, b)
            if d > max_d:
                max_d = d
                idx = i
        if max_d > tol2:
            keep[idx] = True
            stack.append((lo, idx))
            stack.append((idx, hi))
    return [pts[i] for i in range(len(pts)) if keep[i]]

def simplify_geometry(geom, tol, min_pts=4):
    gtype = geom["type"]
    polys = [geom["coordinates"]] if gtype == "Polygon" else geom["coordinates"]
    out = []
    for poly in polys:
        outer = simplify_ring(poly[0], tol)
        if len(outer) >= min_pts:
            # Round to 3 decimal places (~110m precision) to keep JS bundle tiny
            out.append([[round(p[0], 3), round(p[1], 3)] for p in outer])
    return out

def process_boundaries():
    print("Processing India & state GeoJSON boundaries...")
    src = json.loads((GEO_DIR / "india_state_alt.geojson").read_text())
    south_states = {"Karnataka", "Tamil Nadu", "Kerala", "Andhra Pradesh", "Goa", "Puducherry", "Maharashtra"}
    states_out = []
    india_outline_all = []
    for f in src["features"]:
        name = f["properties"].get("NAME_1", "")
        # Use finer detail for Karnataka/Tamil Nadu/Kerala/AP/Goa so Pamban/Rameswaram looks crisp
        tol = 0.008 if name in {"Karnataka", "Tamil Nadu", "Kerala", "Andhra Pradesh", "Goa", "Puducherry"} else 0.025
        polys = simplify_geometry(f["geometry"], tol, min_pts=5)
        if polys:
            states_out.append({
                "name": name,
                "isSouth": name in south_states,
                "polys": polys,
            })
            # Also keep outer polygons for crisp full-India silhouette glow
            india_outline_all.extend(polys)

    # Also grab Sri Lanka outline for south-india context
    sri_lanka = []
    ct_path = GEO_DIR / "countries_temp.geojson"
    if ct_path.exists():
        cd = json.loads(ct_path.read_text())
        for f in cd["features"]:
            adm = f["properties"].get("ADMIN") or f["properties"].get("name") or ""
            if adm == "Sri Lanka":
                sri_lanka = simplify_geometry(f["geometry"], 0.015, min_pts=6)
                break

    # Fetch accurate India national composite border from udit-001/india-maps-data or keep state union
    out = {
        "states": states_out,
        "sriLanka": sri_lanka,
    }
    out_path = BASE / "india_geo.json"
    out_path.write_text(json.dumps(out, separators=(",", ":")))
    print(f"Saved {out_path} ({out_path.stat().st_size / 1024:.1f} KB, {len(states_out)} states, {len(sri_lanka)} Sri Lanka polys)")

def haversine_km(lon1, lat1, lon2, lat2):
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

def resample_polyline(coords, max_pts=140):
    """Keep curvature nicely while bounding point count."""
    if len(coords) <= max_pts:
        return [[round(c[0], 4), round(c[1], 4)] for c in coords]
    # Compute cumulative arc length
    cum = [0.0]
    for i in range(1, len(coords)):
        dx = coords[i][0] - coords[i - 1][0]
        dy = coords[i][1] - coords[i - 1][1]
        cum.append(cum[-1] + math.hypot(dx, dy))
    total = cum[-1]
    if total == 0:
        return [[round(coords[0][0], 4), round(coords[0][1], 4)]]
    out = []
    j = 0
    for k in range(max_pts):
        target = total * k / (max_pts - 1)
        while j < len(cum) - 2 and cum[j + 1] < target:
            j += 1
        seg = cum[j + 1] - cum[j]
        t = (target - cum[j]) / seg if seg > 0 else 0.0
        lon = coords[j][0] + (coords[j + 1][0] - coords[j][0]) * t
        lat = coords[j][1] + (coords[j + 1][1] - coords[j][1]) * t
        out.append([round(lon, 4), round(lat, 4)])
    return out

def fetch_osrm_pair(a, b):
    ca, cb = CITIES[a], CITIES[b]
    url = f"https://router.project-osrm.org/route/v1/driving/{ca['lon']},{ca['lat']};{cb['lon']},{cb['lat']}?overview=full&geometries=geojson"
    req = urllib.request.Request(url, headers={"User-Agent": "SouthIndiaTravelMapAnim/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode())
            if data.get("code") == "Ok" and data.get("routes"):
                r = data["routes"][0]
                coords = r["geometry"]["coordinates"]
                # Ensure exact start and end pin coordinates
                coords[0] = [ca["lon"], ca["lat"]]
                coords[-1] = [cb["lon"], cb["lat"]]
                # Douglas-Peucker slightly then resample for butter-smooth curves
                coords = simplify_ring(coords, 0.004)
                coords = resample_polyline(coords, max_pts=140)
                return f"{a}__{b}", coords, round(r["distance"] / 1000.0, 1)
    except Exception as e:
        print(f"  OSRM fallback for {a}->{b}: {e}")
    # Fallback smooth great-circle arc if API fails
    pts = []
    for k in range(60):
        t = k / 59.0
        lon = ca["lon"] + (cb["lon"] - ca["lon"]) * t
        lat = ca["lat"] + (cb["lat"] - ca["lat"]) * t
        pts.append([round(lon, 4), round(lat, 4)])
    return f"{a}__{b}", pts, round(haversine_km(ca["lon"], ca["lat"], cb["lon"], cb["lat"]), 1)

def fetch_routes():
    print("Fetching real road/highway routes from OSRM...")
    routes = {}
    for a, b in PAIRS:
        key, coords, dist = fetch_osrm_pair(a, b)
        routes[key] = coords
        print(f"  {a:15s} <-> {b:15s}: {len(coords):3d} pts (OSRM {dist} km)")
        time.sleep(0.15)
    out = {"cities": CITIES, "routes": routes}
    out_path = BASE / "routes.json"
    out_path.write_text(json.dumps(out, separators=(",", ":")))
    print(f"Saved {out_path} ({out_path.stat().st_size / 1024:.1f} KB)")

def download_tile(z, x, y):
    cache = TILE_DIR / f"esri_{z}_{x}_{y}.jpg"
    if cache.exists() and cache.stat().st_size > 1000:
        return (x, y), cache.read_bytes()
    url = f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                b = resp.read()
                cache.write_bytes(b)
                return (x, y), b
        except Exception as e:
            if attempt == 2:
                print(f"  Failed tile {z}/{x}/{y}: {e}")
                return (x, y), None
            time.sleep(0.5)

def grade_dark_satellite(img: Image.Image) -> Image.Image:
    """
    Transform raw Esri World Imagery into a sleek modern dark satellite look:
    - Deep midnight navy oceans (recognizes blue/dark water pixels naturally)
    - Rich moody slate-emerald-charcoal land with preserved topographic relief
    - Slight warm highlights on arid plains & crisp Western Ghats ridges
    """
    arr = np.asarray(img.convert("RGB"), dtype=np.float32) / 255.0
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    lum = 0.299 * r + 0.587 * g + 0.114 * b

    # Detect water vs land softly (ocean in Esri is low luminance and blue-dominant)
    blue_excess = np.clip((b - np.maximum(r, g * 0.96)) * 5.0 + (0.28 - lum) * 3.0, 0.0, 1.0)
    water = np.clip(blue_excess * (1.0 - np.clip((r - 0.16) * 6.0, 0.0, 1.0)), 0.0, 1.0)

    # Desaturate land slightly & grade to dark moody teal-slate satellite
    gray = lum
    sat_keep = 0.42
    lr = gray + (r - gray) * sat_keep
    lg = gray + (g - gray) * sat_keep
    lb = gray + (b - gray) * sat_keep

    # Apply cinematic contrast curve (gamma + shadow lift) so Western Ghats pop without muddiness
    lr = np.power(np.clip(lr, 0.0, 1.0), 1.15) * 0.48 + 0.045
    lg = np.power(np.clip(lg, 0.0, 1.0), 1.12) * 0.56 + 0.068
    lb = np.power(np.clip(lb, 0.0, 1.0), 1.08) * 0.58 + 0.105

    # Deep midnight navy ocean grading
    wr = lum * 0.08 + 0.018
    wg = lum * 0.18 + 0.042
    wb = lum * 0.28 + 0.088

    out_r = lr * (1.0 - water) + wr * water
    out_g = lg * (1.0 - water) + wg * water
    out_b = lb * (1.0 - water) + wb * water

    out = np.stack([out_r, out_g, out_b], axis=-1)
    out = np.clip(out * 255.0, 0, 255).astype(np.uint8)
    res = Image.fromarray(out, mode="RGB")
    res = ImageEnhance.Sharpness(res).enhance(1.18)
    return res

def build_basemap_layer(name, z, lon_min, lon_max, lat_min, lat_max):
    tx0, ty1 = lonlat_to_tile(lon_min, lat_min, z)
    tx1, ty0 = lonlat_to_tile(lon_max, lat_max, z)
    x0, x1 = int(math.floor(tx0)), int(math.floor(tx1))
    y0, y1 = int(math.floor(ty0)), int(math.floor(ty1))
    w_tiles = x1 - x0 + 1
    h_tiles = y1 - y0 + 1
    print(f"Building layer '{name}' (z={z}): x=[{x0}..{x1}], y=[{y0}..{y1}] ({w_tiles}x{h_tiles}={w_tiles*h_tiles} tiles)")
    coords = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    canvas = Image.new("RGB", (w_tiles * 256, h_tiles * 256), (8, 17, 32))
    with ThreadPoolExecutor(max_workers=12) as ex:
        futs = [ex.submit(download_tile, z, x, y) for x, y in coords]
        for fut in as_completed(futs):
            (x, y), data = fut.result()
            if data:
                im = Image.open(BytesIO(data)).convert("RGB")
                canvas.paste(im, ((x - x0) * 256, (y - y0) * 256))
    graded = grade_dark_satellite(canvas)
    # Save as high-quality JPEG (fast decode, crisp satellite detail)
    out_img = BASE / f"basemap_{name}.jpg"
    graded.save(out_img, "JPEG", quality=92, optimize=True)
    # Exact Mercator bounds of the stitched tile rectangle
    west, north = tile_to_lonlat(x0, y0, z)
    east, south = tile_to_lonlat(x1 + 1, y1 + 1, z)
    meta = {
        "name": name,
        "z": z,
        "file": out_img.name,
        "width": graded.width,
        "height": graded.height,
        "x0": x0, "y0": y0,
        "x1": x1 + 1, "y1": y1 + 1,
        "west": west, "east": east, "north": north, "south": south,
    }
    print(f"  Saved {out_img} ({out_img.stat().st_size / 1024:.1f} KB, {graded.width}x{graded.height})")
    return meta

def build_basemaps():
    layers = [
        # Full India + neighboring ocean context
        ("india_z5", 5, 58.0, 102.0, 2.0, 39.0),
        # Closer India / Peninsula overview
        ("india_z6", 6, 65.0, 98.0, 4.0, 36.5),
        # South India full sweep (Mumbai/Goa down to Sri Lanka, Arabian Sea to Bay of Bengal)
        ("south_z7", 7, 71.0, 84.5, 6.0, 19.5),
        # High-res Karnataka + Tamil Nadu corridor (Hubballi - Bengaluru - Chennai - Rameswaram)
        ("kor_z8",   8, 73.5, 81.5, 8.2, 16.5),
        # Ultra-crisp Western Ghats / Malnad (Hassan - Belur - Chikkamagaluru - Dharmasthala - Subrahmanya - Sakleshpur - Mysuru)
        ("ghats_z9", 9, 74.6, 77.3, 11.9, 13.8),
    ]
    metas = []
    for args in layers:
        metas.append(build_basemap_layer(*args))
    meta_path = BASE / "basemaps.json"
    meta_path.write_text(json.dumps(metas, indent=2))
    print(f"Saved {meta_path}")

if __name__ == "__main__":
    process_boundaries()
    fetch_routes()
    build_basemaps()
    print("ALL GEO DATA READY!")
