"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

/**
 * QR code pointing at this site's own origin, so it works in every
 * environment (sandbox, staging, production) without configuration.
 */
export function InstallQr() {
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(window.location.origin, {
      type: "svg",
      margin: 0,
      errorCorrectionLevel: "M",
      color: { dark: "#09090b", light: "#ffffff" },
    })
      .then((markup) => {
        if (!cancelled) setSvg(markup);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-2xl bg-white p-3">
      {svg ? (
        <div
          className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
          role="img"
          aria-label="Código QR para abrir Fitqo en tu teléfono"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="h-full w-full animate-pulse rounded-xl bg-zinc-200" />
      )}
    </div>
  );
}
