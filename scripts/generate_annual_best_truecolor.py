import csv
import io
from pathlib import Path
import urllib.request

import ee
import numpy as np
from PIL import Image


GEE_PROJECT = "gen-lang-client-0882965774"
ROOT = Path(__file__).resolve().parents[1]
CSV_PATH = ROOT / "public" / "data" / "zhejiang_coastal_historical_2020_2025.csv"
OUT_DIR = ROOT / "public" / "annual-best"

SITES = {
    "dongjidao": {"lon": 122.685, "lat": 30.193, "buffer": 1800},
    "shengsi": {"lon": 122.458, "lat": 30.724, "buffer": 2000},
    "zhujiajian": {"lon": 122.406, "lat": 29.878, "buffer": 1800},
    "songlanshan": {"lon": 121.949, "lat": 29.428, "buffer": 1800},
    "dongtou": {"lon": 121.175, "lat": 27.838, "buffer": 1800},
    "nanji": {"lon": 121.078, "lat": 27.465, "buffer": 1800},
}


def init_gee():
    try:
        ee.Initialize(project=GEE_PROJECT)
    except Exception:
        ee.Authenticate()
        ee.Initialize(project=GEE_PROJECT)


def annual_best_rows():
    with CSV_PATH.open("r", encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    best = {}
    for row in rows:
        year = int(row["year"])
        score = float(row["water_clarity_score"])
        if year not in best or score > float(best[year]["water_clarity_score"]):
            best[year] = row

    return [best[year] for year in sorted(best)]


def truecolor_array(site_id, year, month):
    site = SITES[site_id]
    roi = ee.Geometry.Point([site["lon"], site["lat"]]).buffer(site["buffer"])

    start = f"{year}-{month:02d}-01"
    end_year = year if month < 12 else year + 1
    end_month = month + 1 if month < 12 else 1
    end = f"{end_year}-{end_month:02d}-01"
    base_threshold = 30 if month == 6 else 20

    for threshold in [base_threshold, 35, 50, 80]:
        col = (
            ee.ImageCollection("COPERNICUS/S2_SR_HARMONIZED")
            .filterBounds(roi)
            .filterDate(start, end)
            .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", threshold))
            .select(["B4", "B3", "B2"])
        )
        n = col.size().getInfo()
        if n == 0:
            continue

        composite = col.median()
        pct = composite.reduceRegion(
            reducer=ee.Reducer.percentile([2, 98]),
            geometry=roi,
            scale=20,
            maxPixels=1e8,
            bestEffort=True,
        ).getInfo()

        lows = [pct.get(f"B{band}_p2") for band in [4, 3, 2]]
        highs = [pct.get(f"B{band}_p98") for band in [4, 3, 2]]
        lows = [v for v in lows if v is not None]
        highs = [v for v in highs if v is not None]
        lo = min(lows) if lows else 200
        hi = max(highs) if highs else 2000
        if hi - lo < 500:
            hi = lo + 800

        url = composite.getThumbURL(
            {
                "region": roi,
                "dimensions": 520,
                "format": "png",
                "min": lo,
                "max": hi,
                "gamma": 1.4,
            }
        )
        with urllib.request.urlopen(url, timeout=120) as resp:
            raw = resp.read()

        image = Image.open(io.BytesIO(raw)).convert("RGB")
        arr = np.array(image)
        dark_ratio = np.mean(arr.mean(axis=2) < 8)
        if dark_ratio > 0.30 and threshold < 80:
            continue

        return image, n, threshold

    return None, 0, None


def main():
    init_gee()
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for row in annual_best_rows():
        year = int(row["year"])
        month = int(row["month"])
        site_id = row["site_id"]
        output = OUT_DIR / f"{year}-{site_id}-{month:02d}.png"

        print(f"{year} {row['site']} {month:02d}月 CWI={row['water_clarity_score']} -> {output.name}")
        image, n, threshold = truecolor_array(site_id, year, month)
        if image is None:
            print("  no valid Sentinel-2 image")
            continue

        image.save(output)
        print(f"  saved, images={n}, cloud_threshold={threshold}%")


if __name__ == "__main__":
    main()
