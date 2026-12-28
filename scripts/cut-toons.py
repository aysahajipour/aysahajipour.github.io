#!/usr/bin/env python3
"""Cuts each cartoon (a transparent PNG holding a character and a few floating things) into layers, so the site can move
them separately. Writes public/toons/*.webp and src/lib/toons.ts. Needs pillow, numpy and scipy.
Usage: python3 scripts/cut-toons.py <folder with the original PNG files> [names, to redo only those]"""
import json, pathlib, sys
import numpy as np
from PIL import Image
from scipy import ndimage

NAMES = "restaurant clinic shop beauty realestate education hotel fitness law interior robot girl".split()
root = pathlib.Path(__file__).resolve().parent.parent
source, out = pathlib.Path(sys.argv[1]), root / "public" / "toons"
out.mkdir(parents=True, exist_ok=True)
toons = {}
for name in sys.argv[2:] or NAMES:
    image = Image.open(source / f"{name}.png").convert("RGBA")
    pixels = np.array(image)
    alpha = pixels[..., 3]
    labels, count = ndimage.label(alpha > 20)
    sizes = np.bincount(labels.ravel(), minlength=count + 1)
    sizes[0] = 0
    big = [i for i in np.argsort(sizes)[::-1] if sizes[i] > 5000]
    # Smoke, sparkles and soft edges belong to the nearest large piece.
    nearest = ndimage.distance_transform_edt(~np.isin(labels, big), return_distances=False, return_indices=True)
    owner = labels[tuple(nearest)]
    ys, xs = np.where(alpha > 20)
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    width, height = int(x1 - x0), int(y1 - y0)
    layers = []
    for n, piece in enumerate(big):
        layer = pixels.copy()
        layer[owner != piece] = 0
        cut = Image.fromarray(layer)
        box = Image.fromarray((layer[..., 3] > 8).astype("uint8") * 255).getbbox()
        cut = cut.crop(box)
        cut.save(out / f"{name}-{n}.webp", quality=84, method=6)
        cut.resize((round(cut.width / 2), round(cut.height / 2)), Image.LANCZOS).save(out / f"{name}-{n}-s.webp", quality=82, method=6)
        layers.append({"x": round((box[0] - int(x0)) / width * 100, 2), "y": round((box[1] - int(y0)) / height * 100, 2), "w": cut.width, "h": cut.height})
    toons[name] = {"w": width, "h": height, "layers": layers}
lines = ",\n".join(f"  {n}: {json.dumps(t)}" for n, t in toons.items())
(root / "src/lib/toons.ts").write_text(
    "// Made by scripts/cut-toons.py; do not edit by hand. Layer 0 is the character, the others float around it.\n"
    "export type Toon = { w: number; h: number; layers: { x: number; y: number; w: number; h: number }[] };\n"
    f"export const toons = {{\n{lines},\n}} satisfies Record<string, Toon>;\nexport type ToonName = keyof typeof toons;\n")
