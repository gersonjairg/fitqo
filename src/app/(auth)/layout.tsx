// Configures Amplify for sign-in and onboarding (the public landing doesn't load it).
import { ConfigureAmplify } from "@/components/shared/ConfigureAmplify";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-zinc-950 flex items-center justify-center p-4">
      <ConfigureAmplify />
      <div className="w-full max-w-md">
        {children}
      </div>
    </div>
  );
}
