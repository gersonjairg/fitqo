"use client";

import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import type { UserProfile } from "@/lib/data/profile";
import {
  type PhotoProvider,
  getProviderPhoto,
  importProviderPhotoOnce,
  profilePhotoUrl,
  removeProfilePhoto,
  setProfilePhoto,
  setProfilePhotoFromProvider,
} from "@/lib/profile/photo";
import { PickerPanel } from "@/components/shared/PickerPanel";

function initialOf(profile: UserProfile): string {
  return (profile.name?.trim().charAt(0) || profile.email?.charAt(0) || "?").toUpperCase();
}

/** The profile photo, or the name's initial while there is none (or it fails to load). */
export function Avatar({ profile, size }: { profile: UserProfile; size: number }) {
  const [loaded, setLoaded] = useState<{ key: string; url: string | null } | null>(null);
  const key = profile.photoKey ?? null;

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    profilePhotoUrl(key)
      .then((url) => !cancelled && setLoaded({ key, url }))
      .catch(() => !cancelled && setLoaded({ key, url: null }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const url = key && loaded?.key === key ? loaded.url : null;
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-emerald-500/30 bg-emerald-500/15 font-bold text-emerald-400"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL, already 256 px
        <img src={url} alt="" width={size} height={size} className="size-full object-cover" onError={() => setLoaded({ key: key!, url: null })} />
      ) : (
        initialOf(profile)
      )}
    </span>
  );
}

const PROVIDER_LABEL: Record<PhotoProvider, string> = { Google: "Google", Facebook: "Facebook" };

/**
 * Tappable avatar for the profile header. Imports the Google/Facebook photo
 * the first time; the sheet lets the user upload one, use the social one or
 * remove it.
 */
export function ProfilePhoto({ profile, onSaved }: { profile: UserProfile; onSaved: (p: UserProfile) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [provider, setProvider] = useState<{ provider: PhotoProvider; url: string } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // First visit after signing in with Google/Facebook: bring their photo.
  useEffect(() => {
    importProviderPhotoOnce(profile)
      .then((updated) => updated && onSaved(updated))
      .catch(() => {}); // the initial stays; the user can still upload one
    // Only once per profile load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getProviderPhoto()
      .then((photo) => !cancelled && setProvider(photo))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  async function run(action: () => Promise<UserProfile>) {
    setBusy(true);
    setError(null);
    try {
      onSaved(await action());
      setOpen(false);
    } catch {
      setError("No pudimos guardar la foto. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // choosing the same file again still fires
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Elige una imagen.");
      return;
    }
    run(() => setProfilePhoto(profile, file));
  }

  const button = "w-full rounded-2xl py-3.5 text-sm font-semibold transition-colors disabled:opacity-40";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        aria-label="Cambiar foto de perfil"
        className="relative block rounded-full active:scale-95 transition-transform"
      >
        <Avatar profile={profile} size={64} />
        <span className="absolute -bottom-0.5 -right-0.5 flex size-6 items-center justify-center rounded-full border-2 border-zinc-950 bg-zinc-800 text-zinc-200" aria-hidden>
          <Camera size={12} />
        </span>
      </button>

      <PickerPanel open={open} onClose={() => !busy && setOpen(false)} id="profile-photo" label="Foto de perfil">
        <div className="flex flex-col items-center gap-4">
          <h3 className="self-start text-base font-bold text-white">Foto de perfil</h3>
          <Avatar profile={profile} size={112} />
          <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <div className="flex w-full flex-col gap-2">
            <button type="button" disabled={busy} onClick={() => fileInput.current?.click()} className={`${button} bg-emerald-500 font-bold text-zinc-950`}>
              {busy ? "Guardando…" : profile.photoKey ? "Cambiar foto" : "Subir foto"}
            </button>
            {provider && (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => setProfilePhotoFromProvider(profile, provider.url))}
                className={`${button} bg-zinc-800 text-zinc-200`}
              >
                Usar mi foto de {PROVIDER_LABEL[provider.provider]}
              </button>
            )}
            {profile.photoKey && (
              <button type="button" disabled={busy} onClick={() => run(() => removeProfilePhoto(profile))} className={`${button} text-red-400 hover:bg-red-500/10`}>
                Quitar foto
              </button>
            )}
          </div>
          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}
          <p className="text-center text-xs text-zinc-500">Solo tú la ves. La guardamos reducida, en 256 × 256 px.</p>
        </div>
      </PickerPanel>
    </div>
  );
}
