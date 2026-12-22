/** The "fitqo" text logo. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-black tracking-tight ${className}`}>
      <span className="text-zinc-50">fit</span>
      <span className="text-emerald-400">qo</span>
    </span>
  );
}
