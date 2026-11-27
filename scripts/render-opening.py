"""Remove the lower captions from the supplied title image and render its stage video."""

import argparse
import subprocess
from pathlib import Path

from PIL import Image


def render(output: Path, source: Path, ffmpeg: Path) -> None:
    output.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as image:
        poster = image.convert("RGB")
    if poster.size != (474, 257):
        raise ValueError("Expected the supplied 474×257 OIP-C.jpg")
    # Copy the plain background immediately above the two lines of captions.
    caption_top = 200
    background = poster.crop((0, 190, poster.width, 191))
    poster.paste(background.resize((poster.width, poster.height - caption_top)), (0, caption_top))
    # Keep the supplied mark's proportions while filling the stage frame.
    height = round(poster.height * 1280 / poster.width)
    poster = poster.resize((1280, height), Image.Resampling.LANCZOS)
    poster = poster.crop((0, -(720 - height) // 2, 1280, -(720 - height) // 2 + 720))
    # Extend the edge colors into the letterbox rows introduced by the crop.
    top = (720 - height + 1) // 2
    bottom = 720 - height - top
    poster.paste(poster.crop((0, top, 1280, top + 1)).resize((1280, top)), (0, 0))
    poster.paste(poster.crop((0, top + height - 1, 1280, top + height)).resize((1280, bottom)), (0, top + height))
    poster_path = output / "poster.png"
    poster.save(poster_path)
    subprocess.run([
        str(ffmpeg), "-hide_banner", "-loglevel", "error", "-y", "-loop", "1",
        "-framerate", "30", "-i", str(poster_path), "-t", "1.2", "-an",
        "-vf", "fade=t=in:st=0:d=0.25:color=white,fade=t=out:st=0.85:d=0.25:color=white",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
        str(output / "opening.mp4"),
    ], check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("source", type=Path)
    parser.add_argument("ffmpeg", type=Path)
    args = parser.parse_args()
    render(args.output, args.source, args.ffmpeg)
