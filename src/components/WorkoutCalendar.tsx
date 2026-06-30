"use client";

import { WorkoutHistoryEntry } from "@/lib/workoutPlan";

const WEEKDAY_KO = ["일", "월", "화", "수", "목", "금", "토"];

export default function WorkoutCalendar({ history }: { history: WorkoutHistoryEntry[] }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  const todayDate = now.getDate();

  const workoutDates = new Set(history.map((h) => h.date));

  const firstOfMonth = new Date(year, month, 1);
  const startWeekday = firstOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  function isoFor(day: number): string {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  const workoutDaysThisMonth = Array.from({ length: todayDate }, (_, i) => i + 1).filter((d) =>
    workoutDates.has(isoFor(d))
  ).length;

  return (
    <div className="rounded-2xl border border-border bg-card p-3.5 shadow-sm">
      <div className="mb-2.5 flex items-baseline justify-between">
        <h3 className="text-sm font-semibold">
          🗓️ {month + 1}월 운동 캘린더
        </h3>
        <span className="text-xs">
          <span className="font-bold text-primary">
            {workoutDaysThisMonth}/{todayDate}
          </span>
          일 운동
        </span>
      </div>

      <div className="mx-auto grid max-w-[280px] grid-cols-7 gap-1 text-center">
        {WEEKDAY_KO.map((w) => (
          <div key={w} className="text-[9px] font-medium text-muted">
            {w}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`empty-${i}`} />;
          const iso = isoFor(day);
          const didWorkout = workoutDates.has(iso);
          const isToday = day === todayDate;
          const isFuture = day > todayDate;
          return (
            <div
              key={iso}
              className={`flex h-7 w-7 items-center justify-center rounded-md text-[10px] font-medium ${
                didWorkout
                  ? "bg-primary text-white"
                  : isFuture
                  ? "text-muted/40"
                  : "text-muted"
              } ${isToday && !didWorkout ? "ring-2 ring-primary/60" : ""} ${
                isToday && didWorkout ? "ring-2 ring-primary-dark" : ""
              }`}
              title={didWorkout ? `${iso} 운동함` : iso}
            >
              {didWorkout ? "💪" : day}
            </div>
          );
        })}
      </div>
    </div>
  );
}
