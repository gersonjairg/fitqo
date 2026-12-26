/** Centered square crop of a w×h image: { sx, sy, side }. */
export function squareCrop(width: number, height: number): { sx: number; sy: number; side: number } {
  const side = Math.min(width, height);
  return { sx: Math.round((width - side) / 2), sy: Math.round((height - side) / 2), side };
}

/** Size that fits within maxSide, keeping the aspect ratio (never upscales). */
export function fitWithin(width: number, height: number, maxSide: number): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Resize on the device before uploading, as JPEG (every browser encodes it).
 * `square` crops to a centered square first (avatars).
 */
export async function resizeImage(
  source: Blob,
  { maxSide, square = false, quality = 0.85 }: { maxSide: number; square?: boolean; quality?: number },
): Promise<Blob> {
  const bitmap = await createImageBitmap(source, { imageOrientation: "from-image" });
  try {
    const crop = square
      ? squareCrop(bitmap.width, bitmap.height)
      : { sx: 0, sy: 0, side: 0 };
    const srcW = square ? crop.side : bitmap.width;
    const srcH = square ? crop.side : bitmap.height;
    const out = fitWithin(srcW, srcH, maxSide);
    const canvas = document.createElement("canvas");
    canvas.width = out.width;
    canvas.height = out.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas not available");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, crop.sx, crop.sy, srcW, srcH, 0, 0, out.width, out.height);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode image"))), "image/jpeg", quality),
    );
  } finally {
    bitmap.close();
  }
}
