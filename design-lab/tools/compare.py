"""Compare a reference screenshot with a recreation, globally and region by region.

Usage:
  py -3 compare.py ref.png rec.png out_dir [regions.json]

regions.json (optional) lists named boxes in REFERENCE pixel coordinates:
  [{"name": "sidebar", "x": 0, "y": 0, "w": 440, "h": 1800}, ...]

Writes to out_dir:
  side-by-side.png    reference | recreation
  overlay.png         50/50 blend (misalignment shows as ghosting)
  diff.png            amplified absolute difference (black = identical)
  report.json         global SSIM, mean abs diff, % pixels differing > 24/255,
                      and the same per region
Why per region: a large matching background can give a high global score while
type and components are wrong, so judge each region separately.
"""
import json
import os
import sys

import numpy as np
from PIL import Image


def to_gray(a):
    return (0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]).astype(np.float64)


def ssim(a, b, win=8):
    """Mean SSIM over non-overlapping windows of grayscale images (simple, dependency-free)."""
    c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    h, w = a.shape
    h, w = h - h % win, w - w % win
    if h == 0 or w == 0:
        return float("nan")
    a = a[:h, :w].reshape(h // win, win, w // win, win)
    b = b[:h, :w].reshape(h // win, win, w // win, win)
    mu_a, mu_b = a.mean(axis=(1, 3)), b.mean(axis=(1, 3))
    va, vb = a.var(axis=(1, 3)), b.var(axis=(1, 3))
    cov = ((a - mu_a[:, None, :, None]) * (b - mu_b[:, None, :, None])).mean(axis=(1, 3))
    s = ((2 * mu_a * mu_b + c1) * (2 * cov + c2)) / ((mu_a**2 + mu_b**2 + c1) * (va + vb + c2))
    return float(s.mean())


def stats(ra, rb):
    diff = np.abs(ra.astype(np.int16) - rb.astype(np.int16)).max(axis=2)
    return {
        "ssim": round(ssim(to_gray(ra), to_gray(rb)), 4),
        "mean_abs_diff": round(float(diff.mean()), 2),
        "pct_pixels_off": round(float((diff > 24).mean() * 100), 2),
    }


def main():
    if len(sys.argv) < 4:
        print(__doc__)
        sys.exit(1)
    ref_p, rec_p, out = sys.argv[1:4]
    regions = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else []
    os.makedirs(out, exist_ok=True)

    ref = Image.open(ref_p).convert("RGB")
    rec = Image.open(rec_p).convert("RGB")
    if rec.size != ref.size:
        print(f"note: resizing recreation {rec.size} to reference {ref.size}")
        rec = rec.resize(ref.size, Image.LANCZOS)
    a, b = np.asarray(ref), np.asarray(rec)

    sbs = Image.new("RGB", (ref.width * 2 + 16, ref.height), (255, 0, 255))
    sbs.paste(ref, (0, 0))
    sbs.paste(rec, (ref.width + 16, 0))
    sbs.save(os.path.join(out, "side-by-side.png"))
    Image.blend(ref, rec, 0.5).save(os.path.join(out, "overlay.png"))
    d = np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2)
    Image.fromarray(np.clip(d * 4, 0, 255).astype(np.uint8)).save(os.path.join(out, "diff.png"))

    report = {"reference": ref_p, "recreation": rec_p, "size": ref.size, "global": stats(a, b), "regions": {}}
    for r in regions:
        x, y, w, h = r["x"], r["y"], r["w"], r["h"]
        report["regions"][r["name"]] = stats(a[y : y + h, x : x + w], b[y : y + h, x : x + w])
        Image.fromarray(
            np.concatenate([a[y : y + h, x : x + w], np.full((h, 8, 3), [255, 0, 255], np.uint8), b[y : y + h, x : x + w]], axis=1)
        ).save(os.path.join(out, f"region-{r['name']}.png"))
    json.dump(report, open(os.path.join(out, "report.json"), "w"), indent=2)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
