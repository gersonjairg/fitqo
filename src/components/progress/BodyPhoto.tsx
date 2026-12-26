"use client";

import { useEffect, useState } from "react";
import { signedUrl } from "@/lib/data/storage-url";

/** A private progress photo (signed URL), with a placeholder while it loads. */
export function BodyPhoto({ path, alt, className = "" }: { path: string; alt: string; className?: string }) {
  const [loaded, setLoaded] = useState<{ path: string; url: string | null } | null>(null);

  useEffect(() => {
    let cancelled = false;
    signedUrl(path)
      .then((url) => !cancelled && setLoaded({ path, url }))
      .catch(() => !cancelled && setLoaded({ path, url: null }));
    return () => {
      cancelled = true;
    };
  }, [path]);

  const url = loaded?.path === path ? loaded.url : undefined;
  if (url === undefined) return <div className={`animate-pulse bg-zinc-800 ${className}`} aria-hidden />;
  if (url === null)
    return (
      <div className={`flex items-center justify-center bg-zinc-800 text-xs text-zinc-500 ${className}`}>
        Sin conexión
      </div>
    );
  // eslint-disable-next-line @next/next/no-img-element -- signed S3 URL, resized on upload
  return <img src={url} alt={alt} className={`object-cover ${className}`} />;
}
