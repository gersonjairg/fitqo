import ProgressScreen from "./progress";

// Same pattern as the other (main) pages: behind the client-side AuthGuard.
export const instant = false;

export default function Page() {
  return <ProgressScreen />;
}
