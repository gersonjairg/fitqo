/**
 * Shrink a meal photo before it leaves the phone: camera photos are 3-12 MB,
 * Gemini only needs ~1024 px, and smaller uploads are faster on mobile data.
 */

const MAX_SIDE = 1024;
const JPEG_QUALITY = 0.8;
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
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo procesar la foto");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  let blob = await canvasToBlob(canvas, JPEG_QUALITY);
  let base64 = await blobToBase64(blob);
  if (base64.length > MAX_BASE64_LENGTH) {
    // Very detailed photos: one more pass at lower quality.
    blob = await canvasToBlob(canvas, 0.6);
    base64 = await blobToBase64(blob);
  }

  return { blob, base64, mimeType: "image/jpeg", previewUrl: URL.createObjectURL(blob) };
}
