import "@/lib/amplify-config";
import { fetchUserAttributes } from "aws-amplify/auth";
import { remove, uploadData } from "aws-amplify/storage";
import { forgetSignedUrl, signedUrl } from "@/lib/data/storage-url";
import { resizeImage } from "@/lib/utils/resize-image";
import { getDataClient, setCachedProfile, type UserProfile } from "@/lib/data/profile";

/** Side of the stored square photo, in px: sharp at the 64–96 px it is shown. */
export const PHOTO_SIZE = 256;

export type PhotoProvider = "Google" | "Facebook";

/**
 * The https URL inside Cognito's `picture` attribute: a plain URL (Google) or
 * the Graph API's JSON ({"data":{"url":…}}, Facebook). Anything else: null.
 */
export function pictureUrlFrom(raw: string | undefined | null): string | null {
  if (!raw) return null;
  let url: unknown = raw.trim();
  if (typeof url === "string" && url.startsWith("{")) {
    try {
      url = (JSON.parse(url) as { data?: { url?: unknown } }).data?.url;
    } catch {
      return null;
    }
  }
  if (typeof url !== "string") return null;
  try {
    return new URL(url).protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** Which linked provider the picture comes from, from Cognito's `identities` attribute. */
export function providerFrom(identities: string | undefined | null): PhotoProvider | null {
  if (!identities) return null;
  try {
    const list = JSON.parse(identities) as { providerName?: string }[];
    const names = list.map((i) => i.providerName);
    if (names.includes("Google")) return "Google";
    if (names.includes("Facebook")) return "Facebook";
  } catch {
    // not JSON: no provider
  }
  return null;
}

/** Crop to a centered square and resize to PHOTO_SIZE. */
export function resizePhoto(source: Blob): Promise<Blob> {
  return resizeImage(source, { maxSide: PHOTO_SIZE, square: true });
}

/** The photo the user's Google/Facebook account offers, if any. */
export async function getProviderPhoto(): Promise<{ provider: PhotoProvider; url: string } | null> {
  const attributes = await fetchUserAttributes();
  const url = pictureUrlFrom(attributes.picture);
  const provider = providerFrom(attributes.identities);
  return url && provider ? { provider, url } : null;
}

async function updateProfile(
  profile: UserProfile,
  changes: { photoKey?: string | null; photoImported?: boolean },
): Promise<UserProfile> {
  const res = await getDataClient().models.UserProfile.update({ id: profile.id, ...changes });
  if (res.errors?.length) throw new Error(res.errors[0].message);
  if (!res.data) throw new Error("No se pudo guardar el perfil");
  setCachedProfile(res.data);
  return res.data;
}

/** Best effort: an orphaned old photo only costs a few KB. */
function removeQuietly(path: string | null | undefined) {
  if (path) remove({ path }).catch(() => {});
}

/** Resize, upload and set as the profile photo; the previous one is deleted. */
export async function setProfilePhoto(profile: UserProfile, source: Blob): Promise<UserProfile> {
  const photo = await resizePhoto(source);
  const { path } = await uploadData({
    path: ({ identityId }) => `profile-photos/${identityId}/avatar-${Date.now()}.jpg`,
    data: photo,
    options: { contentType: "image/jpeg" },
  }).result;
  const updated = await updateProfile(profile, { photoKey: path, photoImported: true });
  removeQuietly(profile.photoKey);
  forgetSignedUrl(profile.photoKey);
  return updated;
}

/** Copy the Google/Facebook photo (its URL may expire) into our storage. */
export async function setProfilePhotoFromProvider(profile: UserProfile, url: string): Promise<UserProfile> {
  const response = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer" });
  if (!response.ok) throw new Error(`Photo download failed: ${response.status}`);
  return setProfilePhoto(profile, await response.blob());
}

export async function removeProfilePhoto(profile: UserProfile): Promise<UserProfile> {
  const updated = await updateProfile(profile, { photoKey: null, photoImported: true });
  removeQuietly(profile.photoKey);
  return updated;
}

let importTried = false;

/**
 * First time only: if the user signed in with Google/Facebook and has no
 * photo, copy theirs. Never again once it ran (or the user chose a photo or
 * removed it), so a removed photo doesn't come back. Returns null when
 * nothing changed.
 */
export async function importProviderPhotoOnce(profile: UserProfile): Promise<UserProfile | null> {
  if (importTried || profile.photoKey || profile.photoImported) return null;
  importTried = true;
  const photo = await getProviderPhoto();
  if (!photo) return null; // email-only account: a provider linked later can still import
  return setProfilePhotoFromProvider(profile, photo.url);
}

export function profilePhotoUrl(path: string): Promise<string> {
  return signedUrl(path);
}
