import OnboardingScreen from "./onboarding";

// Client-only page that depends on the signed-in user: Next.js can't render it
// ahead of time to validate instant navigation, so opt it out of that check.
export const instant = false;

export default function Page() {
  return <OnboardingScreen />;
}
