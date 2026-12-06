"""Builds a GIF from the frames recorder.mjs took, each shown as long as it lasted, the last one held."""
import json
import sys
from pathlib import Path

from PIL import Image, ImageChops

HOLD_LAST_MS = 2500
MINIMUM_FRAME_MS = 40


def load_frames(folder: Path):
    frames = json.loads((folder / "frames.json").read_text())
    images = [Image.open(folder / frame["file"]).convert("RGB") for frame in frames]
    durations = [max(MINIMUM_FRAME_MS, later["at"] - earlier["at"]) for earlier, later in zip(frames, frames[1:])]
    durations.append(HOLD_LAST_MS)
    kept = [index for index, frame in enumerate(frames) if not frame.get("skip")]
    return [images[index] for index in kept], [durations[index] for index in kept]


def merge_identical(images, durations):
    merged_images, merged_durations = [images[0]], [durations[0]]
    for image, duration in zip(images[1:], durations[1:]):
        if ImageChops.difference(image, merged_images[-1]).getbbox() is None:
            merged_durations[-1] += duration
        else:
            merged_images.append(image)
            merged_durations.append(duration)
    return merged_images, merged_durations


def main(folder: str, output: str, trim_start: int = 0, scale: float = 1.0):
    images, durations = load_frames(Path(folder))
    images, durations = images[trim_start:], durations[trim_start:]
    images, durations = merge_identical(images, durations)
    if scale != 1.0:
        size = (round(images[0].width * scale), round(images[0].height * scale))
        images = [image.resize(size, Image.LANCZOS) for image in images]
    # One palette for every frame: a palette per frame makes the dark background flicker.
    palette = images[len(images) // 2].quantize(colors=255, method=Image.MEDIANCUT)
    quantized = [image.quantize(palette=palette, dither=Image.NONE) for image in images]
    quantized[0].save(output, save_all=True, append_images=quantized[1:], duration=durations, loop=0, optimize=True, disposal=1)
    print(f"{output}: {len(quantized)} frames, {sum(durations) / 1000:.1f}s, {Path(output).stat().st_size // 1024} KB")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 0, float(sys.argv[4]) if len(sys.argv) > 4 else 1.0)
