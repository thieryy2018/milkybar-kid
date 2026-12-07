"""
Removes the black triangle in the top-right corner of public/images/jimbo.jpg
by filling it with the surrounding warm pinkish-beige wall colour.

Usage:
    python scripts/fix_jimbo_photo.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

SOURCE_PATH = Path("public/images/gallery/jimbo.jpg")
OUTPUT_PATH = Path("public/images/gallery/jimbo.jpg")

# How dark a pixel must be (0-255) to be considered part of the black triangle.
BLACK_THRESHOLD = 40

# Corner region to search in, as a fraction of image width/height.
SEARCH_WIDTH_FRACTION = 0.45
SEARCH_HEIGHT_FRACTION = 0.45

# The wall-colour sample ring is offset outward from the mask edge by this many
# pixels, to skip the dark JPEG compression halo right at the black boundary.
SAMPLE_GAP_PX = 10
SAMPLE_RING_PX = 15


def find_black_mask(rgb: np.ndarray) -> np.ndarray:
    height, width, _ = rgb.shape
    region_w = int(width * SEARCH_WIDTH_FRACTION)
    region_h = int(height * SEARCH_HEIGHT_FRACTION)

    corner = rgb[:region_h, width - region_w :]
    is_dark = corner.max(axis=2) < BLACK_THRESHOLD

    mask = np.zeros((height, width), dtype=bool)
    mask[:region_h, width - region_w :] = is_dark
    return mask


def dilate(mask: np.ndarray, iterations: int) -> np.ndarray:
    result = mask.copy()
    for _ in range(iterations):
        padded = np.pad(result, 1, mode="constant", constant_values=False)
        result = (
            padded[1:-1, 1:-1]
            | padded[:-2, 1:-1]
            | padded[2:, 1:-1]
            | padded[1:-1, :-2]
            | padded[1:-1, 2:]
        )
    return result


def sample_wall_colour(rgb: np.ndarray, mask: np.ndarray) -> np.ndarray:
    inner = dilate(mask, SAMPLE_GAP_PX)
    outer = dilate(mask, SAMPLE_GAP_PX + SAMPLE_RING_PX)
    ring = outer & ~inner

    sample_pixels = rgb[ring]
    # Drop any leftover dark pixels (e.g. shadow or a second dark edge) so they
    # don't pull the average away from the true wall colour.
    brightness = sample_pixels.max(axis=1)
    clean_pixels = sample_pixels[brightness > BLACK_THRESHOLD * 2]

    if clean_pixels.size == 0:
        raise ValueError("Could not find a clean border region to sample the wall colour from.")
    return np.median(clean_pixels.reshape(-1, 3), axis=0)


def main() -> None:
    if not SOURCE_PATH.exists():
        raise FileNotFoundError(f"Could not find {SOURCE_PATH}")

    image = Image.open(SOURCE_PATH).convert("RGB")
    rgb = np.array(image)

    mask = find_black_mask(rgb)
    if not mask.any():
        print("No black triangle detected — nothing to do.")
        return

    # Grow the mask a little to swallow the dark compression halo right at
    # the triangle's edge, so no thin dark outline is left behind.
    mask = dilate(mask, 3)

    wall_colour = sample_wall_colour(rgb, mask)
    print(f"Detected black triangle ({mask.sum()} px). Filling with RGB {wall_colour.round().astype(int).tolist()}.")

    filled = rgb.copy().astype(np.float32)

    # Fill the masked pixels with the sampled wall colour plus a little noise,
    # so the patch doesn't look like a flat, unnaturally smooth block.
    rng = np.random.default_rng(seed=42)
    noise = rng.normal(loc=0, scale=4, size=(mask.sum(), 3))
    filled[mask] = np.clip(wall_colour + noise, 0, 255)

    result_image = Image.fromarray(filled.astype(np.uint8), mode="RGB")

    # Feather the mask edge so the patch blends smoothly into the real photo.
    mask_image = Image.fromarray((mask * 255).astype(np.uint8), mode="L")
    feathered_mask = mask_image.filter(ImageFilter.GaussianBlur(radius=6))

    blended = Image.composite(result_image, image, feathered_mask)

    # Light blur over just the patched area keeps it from looking sharply flat
    # next to the photo's natural grain.
    patched_blurred = blended.filter(ImageFilter.GaussianBlur(radius=1.2))
    final = Image.composite(patched_blurred, blended, mask_image)

    final.save(OUTPUT_PATH, quality=95)
    print(f"Saved fixed image to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
