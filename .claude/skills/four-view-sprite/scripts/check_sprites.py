#!/usr/bin/env python3
"""Check sprite folders against section 8 of design/art/art-bible.md.

Usage: check_sprites.py FOLDER [FOLDER ...] [--palette PNG]

Prints one PROBLEM line per finding and a summary.
Exit 0: every folder checked, nothing found. 1: problems found.
2: something could not be checked, so nothing is proven about it.
"""
import argparse
import json
import re
import sys
from pathlib import Path

VIEWS = range(4)
HALF_TILE = 32
MIRROR_KINDS = {"people", "animals", "carts"}
DEFAULT_PALETTE = "assets/art/palette/feudal_palette.png"
MAX_COLOURS = 48


def is_int(value):
    return isinstance(value, int) and not isinstance(value, bool)


def is_pair(value, minimum):
    return (isinstance(value, list) and len(value) == 2
            and all(is_int(v) and v >= minimum for v in value))


def solid_colours(image):
    """Colours of the visible pixels, and whether any pixel is half transparent."""
    colours, soft = set(), False
    for _, (r, g, b, a) in image.getcolors(image.width * image.height):
        if a == 255:
            colours.add((r, g, b))
        elif a:
            soft = True
    return colours, soft


def check_manifest(data, name):
    """Return the problems that make the manifest unusable or wrong."""
    out = []
    if not isinstance(data, dict):
        return ["manifest is not a JSON object"]
    if data.get("name") != name:
        out.append(f"name is {data.get('name')!r}, folder is {name!r}")
    if not data.get("source"):
        out.append("source is missing")
    size, anims, anchors = data.get("frame_size"), data.get("animations"), data.get("anchors")
    if not is_pair(size, 1):
        out.append("frame_size must be two whole numbers above 0")
    if not isinstance(anims, dict) or not anims:
        out.append("animations must name at least one animation")
    else:
        out += [f"animation {k!r} needs a frame count of 1 or more"
                for k, v in anims.items() if not is_int(v) or v < 1]
    if not (isinstance(anchors, list) and len(anchors) == 4
            and all(is_pair(a, 0) for a in anchors)):
        out.append("anchors must hold four [x, y] pairs")
    mirrored = data.get("mirrored", {})
    if not isinstance(mirrored, dict) or any(
            k not in {"0", "1", "2", "3"} or not is_int(v) or v not in VIEWS
            or str(v) in mirrored for k, v in mirrored.items()):
        out.append("mirrored must map a view to another view that has a file")
    elif mirrored and data.get("kind") not in MIRROR_KINDS:
        out.append(f"mirrored is not allowed for kind {data.get('kind')!r}")
    footprint = data.get("footprint")
    if data.get("kind") == "buildings" and footprint is None:
        out.append("a building needs a footprint")
    elif footprint is not None and not is_pair(footprint, 1):
        out.append("footprint must be two whole numbers above 0")
    if out:
        return out
    if footprint:
        w, h = footprint
        if size[0] != (w + h) * HALF_TILE:
            out.append(f"frame width is {size[0]}, footprint {w}x{h} needs {(w + h) * HALF_TILE}")
        for view in VIEWS:
            want = (h if view % 2 == 0 else w) * HALF_TILE
            if anchors[view][0] != want:
                out.append(f"view {view} anchor x is {anchors[view][0]}, should be {want}")
    return out


def check_folder(folder, palette, Image, ImageOps):
    """Return (problems, not_checked) for one sprite folder."""
    name = folder.name
    manifest = folder / f"{name}_sprite.json"
    if not manifest.is_file():
        return [], [f"no {manifest.name}"]
    try:
        data = json.loads(manifest.read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        return [f"{manifest.name} cannot be read: {error}"], []
    problems = check_manifest(data, name)
    if problems:
        return problems, ["images, until the manifest is fixed"]

    mirrored = data.get("mirrored", {})
    expected = set()
    for anim, frames in data["animations"].items():
        images = {}
        for view in VIEWS:
            if str(view) in mirrored:
                continue
            path = folder / f"{name}_{anim}_{view}.png"
            expected.add(path.name)
            if not path.is_file():
                problems.append(f"missing {path.name}")
                continue
            try:
                with Image.open(path) as source:
                    image = source.convert("RGBA")
            except (OSError, ValueError) as error:
                problems.append(f"{path.name} cannot be read: {error}")
                continue
            want = (data["frame_size"][0] * frames, data["frame_size"][1])
            if image.size != want:
                problems.append(f"{path.name} is {image.size[0]}x{image.size[1]}, "
                                f"should be {want[0]}x{want[1]}")
            colours, soft = solid_colours(image)
            if soft:
                problems.append(f"{path.name} has half-transparent pixels")
            if not colours:
                problems.append(f"{path.name} is empty")
            if palette is not None and colours - palette:
                sample = ", ".join("#%02x%02x%02x" % c for c in sorted(colours - palette)[:3])
                problems.append(f"{path.name} has {len(colours - palette)} colours outside "
                                f"the palette, such as {sample}")
            images[view] = image
        for a in images:
            for b in images:
                if a >= b or images[a].size != images[b].size:
                    continue
                if images[a].tobytes() == images[b].tobytes():
                    problems.append(f"{anim}: views {a} and {b} are identical")
                elif ImageOps.mirror(images[a]).tobytes() == images[b].tobytes():
                    problems.append(f"{anim}: view {b} is view {a} mirrored")
    for path in sorted(folder.glob("*.png")):
        if path.name not in expected:
            problems.append(f"{path.name} is not in the manifest")
    if re.search(r"[^a-z0-9_]", name):
        problems.append("folder name must be lowercase with underscores")
    return problems, []


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("folders", nargs="+", type=Path)
    parser.add_argument("--palette", type=Path, default=Path(DEFAULT_PALETTE))
    args = parser.parse_args()
    try:
        from PIL import Image, ImageOps
    except ImportError:
        print("NOT CHECKED everything: Pillow is not installed (pip install pillow)")
        return 2

    found, skipped, palette = 0, 0, None
    if args.palette.is_file():
        with Image.open(args.palette) as source:
            palette, _ = solid_colours(source.convert("RGBA"))
        if len(palette) > MAX_COLOURS:
            print(f"PROBLEM {args.palette}: {len(palette)} colours, at most {MAX_COLOURS} allowed")
            found += 1
    else:
        print(f"NOT CHECKED colours: no palette at {args.palette}")
        skipped += 1

    for folder in (Path(f).resolve() for f in args.folders):
        problems, missing = ([], ["no such folder"]) if not folder.is_dir() else \
            check_folder(folder, palette, Image, ImageOps)
        for text in problems:
            print(f"PROBLEM {folder.name}: {text}")
        for text in missing:
            print(f"NOT CHECKED {folder.name}: {text}")
        found += len(problems)
        skipped += len(missing)
    print(f"{len(args.folders)} folder(s), {found} problem(s), {skipped} not checked")
    return 1 if found else 2 if skipped else 0


if __name__ == "__main__":
    sys.exit(main())
