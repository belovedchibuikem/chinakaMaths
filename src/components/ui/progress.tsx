export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const bounded = Math.min(100, Math.max(0, value));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm font-bold text-navy">
        <span>{label}</span>
        <span>{bounded}%</span>
      </div>
      <div
        className="h-3 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={bounded}
        aria-label={label}
      >
        <div className="h-full rounded-full bg-mint" style={{ width: `${bounded}%` }} />
      </div>
    </div>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 font-bold text-purple" role="status">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-purple border-r-transparent" />
      {label}
    </div>
  );
}
