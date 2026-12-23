import { signOut } from "aws-amplify/auth";
import "@/lib/amplify-config";

/**
 * Sign out and load the login page fresh. A full page load (not a client-side
 * navigation) drops every in-memory cache (frequent foods, products, meal
 * draft) and the pages Next.js keeps alive, so the next person to sign in on
 * this device never sees the previous user's data.
 */
export async function signOutAndReset(): Promise<void> {
  await signOut();
  window.location.replace("/login");
}
