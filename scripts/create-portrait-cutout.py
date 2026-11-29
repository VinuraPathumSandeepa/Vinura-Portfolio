"""Create a non-generative cutout from the original portfolio photograph.

Requires Pillow, NumPy, and OpenCV only when regenerating the asset. The
original JPEG stays untouched. GrabCut estimates the background boundary;
Lanczos doubles the resolution without reconstructing facial details.
"""

from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public/images/profile.jpg"
OUTPUT = ROOT / "public/images/profile-cutout.webp"

image = cv2.imread(str(SOURCE), cv2.IMREAD_COLOR)
if image is None:
    raise SystemExit(f"Missing source photograph: {SOURCE}")

height, width = image.shape[:2]
mask = np.full((height, width), cv2.GC_BGD, dtype=np.uint8)

# The loose silhouette admits flyaway hair and the full visible suit. The
# smaller core anchors the person, so the algorithm never reinterprets a face.
outline = np.array([
    [62, height - 1], [60, 730], [79, 598], [112, 523], [180, 482],
    [285, 443], [295, 382], [278, 306], [287, 239], [304, 169],
    [349, 108], [407, 76], [474, 77], [530, 111], [557, 167],
    [566, 252], [562, 328], [545, 404], [573, 451], [666, 485],
    [738, 521], [781, 582], [815, 686], [width - 1, 792],
    [width - 1, height - 1],
], np.int32)
cv2.fillPoly(mask, [outline], cv2.GC_PR_FGD)
cv2.ellipse(mask, (427, 275), (105, 145), 0, 0, 360, cv2.GC_FGD, -1)
core = np.array([
    [340, 422], [489, 421], [567, 481], [685, 543],
    [736, 672], [750, height - 1], [139, height - 1],
    [111, 663], [176, 535], [292, 474],
], np.int32)
cv2.fillPoly(mask, [core], cv2.GC_FGD)

background = np.zeros((1, 65), np.float64)
foreground = np.zeros((1, 65), np.float64)
cv2.grabCut(image, mask, None, background, foreground, 8, cv2.GC_INIT_WITH_MASK)
alpha = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

# Keep only the main connected subject and soften the mask by one source pixel.
components, labels, stats, _ = cv2.connectedComponentsWithStats(alpha, 8)
if components > 1:
    largest = 1 + np.argmax(stats[1:, cv2.CC_STAT_AREA])
    alpha = np.where(labels == largest, 255, 0).astype(np.uint8)
alpha = cv2.morphologyEx(alpha, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))

portrait = Image.open(SOURCE).convert("RGBA")
portrait.putalpha(Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.7)))
portrait = portrait.resize((width * 2, height * 2), Image.Resampling.LANCZOS)
portrait.save(OUTPUT, "WEBP", quality=93, method=6, exact=True)
print(f"{OUTPUT}: {portrait.width}x{portrait.height}, {OUTPUT.stat().st_size} bytes")
