import { redirect } from "next/navigation";

// Registration and sign-in share one passwordless flow; keep the route for old links.
export default function RegisterPage() {
  redirect("/login");
}
