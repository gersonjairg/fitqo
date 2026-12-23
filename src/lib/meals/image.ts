/**
 * Shrink a meal photo before it leaves the phone: camera photos are 3-12 MB,
 * Gemini only needs ~1024 px, and smaller uploads are faster on mobile data.
 */

const MAX_SIDE = 1024;
/** Tried in order until the photo fits; then the photo is scaled down and retried. */
const JPEG_QUALITIES = [0.8, 0.65, 0.5];
const DOWNSCALE_STEP = 0.75;
/** Below this the photo is useless for the AI anyway. */
const MIN_SIDE = 480;
/** Keep the analyzeMeal request small (the Lambda rejects ~1.5 MB of base64). */
const MAX_BASE64_LENGTH = 900_000;

export interface PreparedPhoto {
  blob: Blob;
  base64: string;
  mimeType: "image/jpeg";
  /** Object URL for previews; revoke it when the photo is discarded. */
  previewUrl: string;
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("No se pudo procesar la foto"))),
      "image/jpeg",
      quality,
    );
  });
}

function drawScaled(source: CanvasImageSource, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo procesar la foto");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error ?? new Error("No se pudo leer la foto"));
    reader.readAsDataURL(blob);
  });
}

/**
 * Resize to at most `maxSide` px on the long side and re-encode as JPEG.
 * Meal photos use 1024 px; nutrition labels need more for the small print.
 */
export async function preparePhoto(file: File, { maxSide = MAX_SIDE } = {}): Promise<PreparedPhoto> {
  // createImageBitmap applies the EXIF orientation, so portrait photos stay upright.
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  let canvas = drawScaled(bitmap, bitmap.width * scale, bitmap.height * scale);
  bitmap.close();

  // Very detailed photos (e.g. small-print labels) can stay over the limit at
  // the first quality: lower the quality, then the size, until it fits.
  for (;;) {
    for (const quality of JPEG_QUALITIES) {
      const blob = await canvasToBlob(canvas, quality);
      const base64 = await blobToBase64(blob);
      if (base64.length <= MAX_BASE64_LENGTH) {
        return { blob, base64, mimeType: "image/jpeg", previewUrl: URL.createObjectURL(blob) };
      }
    }
    if (Math.max(canvas.width, canvas.height) * DOWNSCALE_STEP < MIN_SIDE) break;
    canvas = drawScaled(canvas, canvas.width * DOWNSCALE_STEP, canvas.height * DOWNSCALE_STEP);
  }
  throw new Error("La foto es demasiado pesada. Prueba con otra.");
}
