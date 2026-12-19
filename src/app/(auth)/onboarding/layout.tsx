import { AuthGuard } from "@/components/shared/AuthGuard";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
