import { FreshOnNavigation } from "@/components/shared/FreshOnNavigation";
import NewBodyRecordScreen from "./new-record";

// Client-only page behind the client-side AuthGuard: Next.js can't render it
// ahead of time to validate instant navigation, so opt it out of that check.
export const instant = false;

export default function Page() {
  // A fresh screen on every visit (see FreshOnNavigation).
  return (
    <FreshOnNavigation>
      <NewBodyRecordScreen />
    </FreshOnNavigation>
  );
}
