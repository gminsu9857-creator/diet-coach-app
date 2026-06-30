"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useProfile } from "@/lib/useProfile";
import { calcBMI, calcCalorieTarget, estimateWeeksToGoal } from "@/lib/calc";
import StatCard from "@/components/StatCard";
import WorkoutCalendar from "@/components/WorkoutCalendar";
import FoodRecommendations from "@/components/FoodRecommendations";
import { ExerciseLogEntry, MealLogEntry } from "@/lib/types";
import { ExerciseLogStorage, MealLogStorage, todayISO } from "@/lib/storage";
import { WorkoutHistoryEntry, WorkoutHistoryStorage } from "@/lib/workoutPlan";

export default function DashboardPage() {
  const profile = useProfile();
  const [meals, setMeals] = useState<MealLogEntry[]>([]);
  const [exercises, setExercises] = useState<ExerciseLogEntry[]>([]);
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutHistoryEntry[]>([]);

  useEffect(() => {
    const today = todayISO();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration on mount
    setMeals(MealLogStorage.getByDate(today));
    setExercises(ExerciseLogStorage.getByDate(today));
    setWorkoutHistory(WorkoutHistoryStorage.getAll());
  }, []);

  const target = useMemo(() => (profile ? calcCalorieTarget(profile) : null), [profile]);
  const weeksToGoal = useMemo(() => (profile ? estimateWeeksToGoal(profile) : null), [profile]);

  if (profile === undefined || profile === null) {
    return <div className="px-4 py-10 text-center text-muted">불러오는 중...</div>;
  }
  if (!target) return null;

  const caloriesEaten = meals.reduce((sum, m) => sum + m.calories, 0);
  const caloriesBurned = exercises.reduce((sum, e) => sum + e.caloriesBurned, 0);
  const remaining = target.dailyCalorieTarget - caloriesEaten + caloriesBurned;
  const bmi = calcBMI(profile.weightKg, profile.heightCm);

  const progressPct = Math.min(
    100,
    Math.max(0, (caloriesEaten / target.dailyCalorieTarget) * 100)
  );

  return (
    <div className="mx-auto max-w-5xl space-y-3.5 px-3 py-4 sm:space-y-5 sm:px-4 sm:py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold sm:text-2xl">안녕하세요, {profile.name}님 👋</h1>
          <p className="mt-0.5 text-xs text-muted sm:text-sm">오늘의 목표와 진행 상황을 확인해보세요.</p>
        </div>
        <Link
          href="/profile"
          className="rounded-full border border-border px-3 py-1 text-xs font-medium hover:bg-border/40 sm:px-4 sm:py-1.5 sm:text-sm"
        >
          내 정보 수정
        </Link>
      </div>

      {/* Calorie target overview */}
      <section className="rounded-xl border border-border bg-card p-3.5 shadow-sm sm:rounded-2xl sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium text-muted sm:text-sm">오늘의 권장 섭취 칼로리</div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-primary sm:text-3xl">
                {target.dailyCalorieTarget.toLocaleString()}
              </span>
              <span className="text-sm text-muted">kcal</span>
            </div>
            <div className="mt-0.5 text-[10px] text-muted sm:text-xs">
              {target.dailyDeficitOrSurplus === 0
                ? "유지 칼로리"
                : target.dailyDeficitOrSurplus < 0
                ? `TDEE 대비 ${Math.abs(target.dailyDeficitOrSurplus)}kcal 적자`
                : `TDEE 대비 ${target.dailyDeficitOrSurplus}kcal 흑자`}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center sm:gap-4">
            <MacroPill label="탄수화물" value={target.carbsG} color="bg-amber-500" />
            <MacroPill label="단백질" value={target.proteinG} color="bg-primary" />
            <MacroPill label="지방" value={target.fatG} color="bg-rose-500" />
          </div>
        </div>

        <div className="mt-3 sm:mt-4">
          <div className="mb-1 flex justify-between text-[10px] text-muted sm:text-xs">
            <span>섭취 {caloriesEaten.toLocaleString()} kcal</span>
            <span>남은 칼로리 {remaining.toLocaleString()} kcal</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-border sm:h-2.5">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Stat grid */}
      <section className="grid grid-cols-4 gap-2 sm:gap-4">
        <StatCard label="BMR" value={target.bmr.toLocaleString()} unit="kcal" />
        <StatCard label="TDEE" value={target.tdee.toLocaleString()} unit="kcal" />
        <StatCard label="BMI" value={bmi} />
        <StatCard label="목표까지" value={weeksToGoal ?? "—"} unit={weeksToGoal ? "주" : undefined} accent />
      </section>

      {/* Today log summary */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <div className="rounded-xl border border-border bg-card p-3.5 shadow-sm sm:rounded-2xl sm:p-5">
          <div className="mb-2 flex items-center justify-between sm:mb-3">
            <h2 className="text-sm font-semibold sm:text-base">오늘 먹은 음식</h2>
            <Link href="/log?tab=meal" className="text-xs font-medium text-primary hover:underline sm:text-sm">
              + 기록하기
            </Link>
          </div>
          {meals.length === 0 ? (
            <p className="text-xs text-muted sm:text-sm">아직 기록된 식사가 없어요.</p>
          ) : (
            <ul className="space-y-1.5 sm:space-y-2">
              {meals.map((m) => (
                <li key={m.id} className="flex justify-between text-xs sm:text-sm">
                  <span className="truncate pr-2">{m.name}</span>
                  <span className="shrink-0 font-medium">{m.calories} kcal</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-3.5 shadow-sm sm:rounded-2xl sm:p-5">
          <div className="mb-2 flex items-center justify-between sm:mb-3">
            <h2 className="text-sm font-semibold sm:text-base">오늘 한 운동</h2>
            <Link href="/log?tab=exercise" className="text-xs font-medium text-primary hover:underline sm:text-sm">
              + 기록하기
            </Link>
          </div>
          {exercises.length === 0 ? (
            <p className="text-xs text-muted sm:text-sm">아직 기록된 운동이 없어요.</p>
          ) : (
            <ul className="space-y-1.5 sm:space-y-2">
              {exercises.map((ex) => (
                <li key={ex.id} className="flex justify-between text-xs sm:text-sm">
                  <span className="truncate pr-2">
                    {ex.exerciseName} · {ex.durationMin}분
                  </span>
                  <span className="shrink-0 font-medium text-primary">-{ex.caloriesBurned} kcal</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <FoodRecommendations goal={profile.goal} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
        <WorkoutCalendar history={workoutHistory} />

        <div className="flex flex-col gap-2.5 sm:gap-3">
          <Link
            href="/workout"
            className="flex flex-1 items-center justify-between rounded-xl border border-border bg-card p-3 shadow-sm transition hover:bg-border/30 sm:rounded-2xl sm:p-4"
          >
            <div>
              <div className="text-sm font-semibold sm:text-base">🏋️ 오늘 운동 계획하기</div>
              <div className="mt-0.5 text-[11px] text-muted sm:text-xs">
                부위별 운동을 골라 루틴을 짜고 세트를 실시간으로 체크해보세요.
              </div>
            </div>
            <span className="text-lg sm:text-xl">→</span>
          </Link>

          <Link
            href="/coach"
            className="flex flex-1 items-center justify-between rounded-xl border border-primary/30 bg-primary/5 p-3 shadow-sm transition hover:bg-primary/10 sm:rounded-2xl sm:p-4"
          >
            <div>
              <div className="text-sm font-semibold text-primary sm:text-base">🤖 AI 코치에게 물어보기</div>
              <div className="mt-0.5 text-[11px] text-muted sm:text-xs">
                오늘 뭘 먹어야 할지, 운동은 어떻게 할지 AI 코치와 상담해보세요.
              </div>
            </div>
            <span className="text-lg text-primary sm:text-xl">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function MacroPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className={`mx-auto mb-1 h-1.5 w-8 rounded-full sm:w-10 ${color}`} />
      <div className="text-xs font-bold sm:text-sm">{value}g</div>
      <div className="text-[9px] text-muted sm:text-[11px]">{label}</div>
    </div>
  );
}
