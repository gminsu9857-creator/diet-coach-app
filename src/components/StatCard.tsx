export default function StatCard({
  label,
  value,
  unit,
  hint,
  accent = false,
}: {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-2.5 shadow-sm sm:rounded-2xl sm:p-4 ${
        accent ? "border-primary/30 bg-primary/5" : "border-border bg-card"
      }`}
    >
      <div className="truncate text-[10px] font-medium uppercase tracking-wide text-muted sm:text-xs">
        {label}
      </div>
      <div className="mt-0.5 flex items-baseline gap-1 sm:mt-1">
        <span className={`text-base font-bold sm:text-2xl ${accent ? "text-primary" : ""}`}>{value}</span>
        {unit && <span className="text-[11px] text-muted sm:text-sm">{unit}</span>}
      </div>
      {hint && <div className="mt-0.5 text-[10px] text-muted sm:text-xs">{hint}</div>}
    </div>
  );
}
