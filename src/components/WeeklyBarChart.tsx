const WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"];

export interface DayValue {
  date: string; // yyyy-mm-dd
  value: number;
}

/** Returns the last n ISO dates ending today, oldest first. */
export function lastNDays(n: number): string[] {
  const out: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export function sumByDate(entries: { date: string; value: number }[], dates: string[]): DayValue[] {
  const map = new Map<string, number>();
  for (const e of entries) {
    map.set(e.date, (map.get(e.date) ?? 0) + e.value);
  }
  return dates.map((date) => ({ date, value: Math.round(map.get(date) ?? 0) }));
}

export default function WeeklyBarChart({
  title,
  data,
  unit,
  color = "bg-primary",
  highlightThreshold,
  emptyHint,
}: {
  title: string;
  data: DayValue[];
  unit: string;
  color?: string;
  /** values >= this render in amber to flag outliers (e.g. overeating days) */
  highlightThreshold?: number;
  emptyHint?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const today = new Date().toISOString().slice(0, 10);
  const total = data.reduce((s, d) => s + d.value, 0);
  const hasAny = data.some((d) => d.value > 0);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-baseline justify-between">
        <h3 className="font-semibold">{title}</h3>
        <span className="text-xs text-muted">
          최근 7일 합계 <span className="font-semibold text-foreground">{total.toLocaleString()}</span>
          {unit}
        </span>
      </div>

      {!hasAny && emptyHint ? (
        <p className="py-6 text-center text-sm text-muted">{emptyHint}</p>
      ) : (
        <div className="flex items-end justify-between gap-2" style={{ height: 140 }}>
          {data.map((d) => {
            const date = new Date(d.date + "T00:00:00");
            const isToday = d.date === today;
            const heightPct = d.value > 0 ? Math.max(4, Math.round((d.value / max) * 100)) : 0;
            const isHigh = highlightThreshold != null && d.value >= highlightThreshold;
            return (
              <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-medium text-muted">
                  {d.value > 0 ? d.value.toLocaleString() : ""}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-8 rounded-t-md transition-all ${isHigh ? "bg-accent" : color} ${
                      d.value === 0 ? "bg-border/60" : ""
                    }`}
                    style={{ height: `${d.value > 0 ? heightPct : 3}%` }}
                  />
                </div>
                <span
                  className={`text-[11px] ${
                    isToday ? "font-bold text-primary" : "text-muted"
                  }`}
                >
                  {WEEKDAY_KO[date.getDay()]}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
