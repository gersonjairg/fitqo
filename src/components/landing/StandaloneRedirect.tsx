"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * When Fitqo runs as an installed PWA, the marketing page is never wanted:
 * send the user straight into the app. (Older installs may still open "/"
 * because iOS keeps the start_url it saw at install time.)
 */
export function StandaloneRedirect() {
  const router = useRouter();

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) router.replace("/dashboard");
  }, [router]);

  return null;
}
