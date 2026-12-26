import "@/lib/amplify-config";
import { getUrl } from "aws-amplify/storage";

// Signed URLs are valid for an hour; reuse them within the page load.
const cache = new Map<string, { url: string; expires: number }>();

/** Signed URL for a private storage object (profile or progress photo). */
export async function signedUrl(path: string): Promise<string> {
  const cached = cache.get(path);
  if (cached && cached.expires > Date.now() + 60_000) return cached.url;
  const { url, expiresAt } = await getUrl({ path, options: { expiresIn: 3600 } });
  cache.set(path, { url: url.toString(), expires: expiresAt.getTime() });
  return url.toString();
}

export function forgetSignedUrl(path: string | null | undefined): void {
  if (path) cache.delete(path);
}
