"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useProfile } from "@/lib/useProfile";
import { PoseIcon } from "@/lib/poses";
import Markdown from "@/components/Markdown";
import WeeklyBarChart, { lastNDays, sumByDate } from "@/components/WeeklyBarChart";
import {
  CATEGORIES,
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  MuscleCategory,
  exercisesByCategory,
  getWorkoutExercise,
} from "@/lib/workoutExercises";
import {
  PlannedExercise,
  WorkoutHistoryStorage,
  WorkoutPlan,
  WorkoutPlanStorage,
  estimateWorkoutCalories,
  measuredElapsedMinutes,
} from "@/lib/workoutPlan";
import { ExerciseLogStorage, genId, todayISO } from "@/lib/storage";
import { ExerciseLogEntry, UserProfile } from "@/lib/types";

type Mode = "select" | "track" | "confirm" | "summary";

export default function WorkoutPage() {
  const profile = useProfile();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [mode, setMode] = useState<Mode>("select");
  const [activeCategory, setActiveCategory] = useState<MuscleCategory>("chest");
  const [lastResult, setLastResult] = useState<{ calories: number; duration: number } | null>(null);
  const [weeklyLogs, setWeeklyLogs] = useState<ExerciseLogEntry[]>([]);

  useEffect(() => {
    const p = WorkoutPlanStorage.get();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration on mount
    setPlan(p);
    if (p.completedAt) setMode("summary");
    else if (p.exercises.length > 0) setMode("track");
    else setMode("select");
    setWeeklyLogs(ExerciseLogStorage.getAll());
  }, []);

  const plannedIds = useMemo(() => new Set(plan?.exercises.map((e) => e.exerciseId) ?? []), [plan]);

  function refresh(p: WorkoutPlan) {
    setPlan({ ...p });
  }

  function handleToggleExercise(exerciseId: string) {
    if (!plan) return;
    if (plannedIds.has(exerciseId)) {
      const target = plan.exercises.find((e) => e.exerciseId === exerciseId);
      if (target) refresh(WorkoutPlanStorage.removeExercise(target.id));
    } else {
      const def = getWorkoutExercise(exerciseId);
      if (def) refresh(WorkoutPlanStorage.addExercise(def));
    }
  }

  function startTracking() {
    if (!plan || plan.exercises.length === 0) return;
    setMode("track");
  }

  function goToConfirm() {
    setMode("confirm");
  }

  function finalizeWorkout(durationMin: number) {
    if (!plan || !profile) return;
    const { totalCalories } = estimateWorkoutCalories(plan, profile.weightKg, durationMin);

    if (totalCalories > 0) {
      ExerciseLogStorage.add({
        id: genId(),
        date: todayISO(),
        exerciseId: "gym-session",
        exerciseName: `헬스 운동 (${plan.exercises.length}종목)`,
        durationMin,
        caloriesBurned: totalCalories,
      });
      setWeeklyLogs(ExerciseLogStorage.getAll());
    }

    WorkoutHistoryStorage.add({
      id: genId(),
      date: todayISO(),
      exerciseNames: plan.exercises.map((e) => e.name),
      totalCalories,
      totalDurationMin: durationMin,
    });

    const completed = WorkoutPlanStorage.complete(durationMin);
    setPlan(completed);
    setLastResult({ calories: totalCalories, duration: durationMin });
    setMode("summary");
  }

  function startNewWorkout() {
    const fresh = WorkoutPlanStorage.reset();
    setPlan(fresh);
    setLastResult(null);
    setMode("select");
  }

  const weeklyChartData = useMemo(() => {
    const dates = lastNDays(7);
    const entries = weeklyLogs.map((l) => ({ date: l.date, value: l.caloriesBurned }));
    return sumByDate(entries, dates);
  }, [weeklyLogs]);

  if (profile === undefined || profile === null || !plan) {
    return <div className="px-4 py-10 text-center text-muted">불러오는 중...</div>;
  }

  const totalSets = plan.exercises.reduce((sum, e) => sum + e.sets.length, 0);
  const doneSets = plan.exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.done).length, 0);
  const progressPct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">🏋️ 오늘의 운동 계획</h1>
          <p className="mt-1 text-sm text-muted">
            {mode === "select" && "부위별로 운동을 골라 오늘의 루틴을 만들어보세요."}
            {mode === "track" && "세트마다 무게와 횟수를 입력하고 체크하세요. 실시간으로 진행률이 표시돼요."}
            {mode === "confirm" && "운동 시간을 확인하고 필요하면 수정해주세요."}
            {mode === "summary" && "오늘 운동을 마쳤어요. 수고하셨습니다! 💪"}
          </p>
        </div>
        {mode === "track" && (
          <button
            onClick={() => setMode("select")}
            className="rounded-full border border-border px-4 py-1.5 text-sm font-medium hover:bg-border/40"
          >
            + 운동 추가
          </button>
        )}
      </div>

      <WeeklyBarChart
        title="📊 주간 운동 소모 칼로리"
        data={weeklyChartData}
        unit="kcal"
        color="bg-primary"
        emptyHint="최근 7일간 기록된 운동이 없어요."
      />

      {mode === "select" && (
        <SelectView
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          plannedIds={plannedIds}
          onToggle={handleToggleExercise}
          planCount={plan.exercises.length}
          onConfirm={startTracking}
          hasExistingPlan={plan.exercises.length > 0 && !plan.completedAt}
          onBackToTrack={() => setMode("track")}
        />
      )}

      {mode === "track" && (
        <TrackView
          plan={plan}
          progressPct={progressPct}
          doneSets={doneSets}
          totalSets={totalSets}
          onChange={refresh}
          onFinish={goToConfirm}
        />
      )}

      {mode === "confirm" && (
        <ConfirmView plan={plan} onConfirm={finalizeWorkout} onBack={() => setMode("track")} />
      )}

      {mode === "summary" && (
        <SummaryView plan={plan} profile={profile} lastResult={lastResult} onStartNew={startNewWorkout} />
      )}
    </div>
  );
}

function SelectView({
  activeCategory,
  setActiveCategory,
  plannedIds,
  onToggle,
  planCount,
  onConfirm,
  hasExistingPlan,
  onBackToTrack,
}: {
  activeCategory: MuscleCategory;
  setActiveCategory: (c: MuscleCategory) => void;
  plannedIds: Set<string>;
  onToggle: (id: string) => void;
  planCount: number;
  onConfirm: () => void;
  hasExistingPlan: boolean;
  onBackToTrack: () => void;
}) {
  const exercises = exercisesByCategory(activeCategory);

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeCategory === cat
                ? "bg-primary text-white"
                : "border border-border bg-card text-foreground hover:bg-border/40"
            }`}
          >
            {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      <div className="mb-2 text-xs text-muted">{exercises.length}개 운동</div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {exercises.map((ex) => {
          const selected = plannedIds.has(ex.id);
          return (
            <button
              key={ex.id}
              onClick={() => onToggle(ex.id)}
              className={`group relative flex flex-col items-center rounded-2xl border p-3 text-center transition ${
                selected
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              {selected && (
                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-white">
                  ✓
                </span>
              )}
              <PoseIcon poseId={ex.poseId} className="h-16 w-16 text-foreground" />
              <span className="mt-1 text-sm font-semibold">{ex.name}</span>
              <span className="mt-0.5 rounded-full bg-border/60 px-2 py-0.5 text-[11px] text-muted">
                {ex.equipment}
              </span>
              <span className="mt-1 text-[11px] text-muted">
                {ex.isCardio ? `${ex.defaultDurationMin}분 목표` : `${ex.defaultSets}세트 × ${ex.defaultReps}`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="sticky bottom-4 mt-6 flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-lg">
        <div className="text-sm">
          <span className="font-semibold text-primary">{planCount}개</span> 운동 선택됨
        </div>
        <div className="flex gap-2">
          {hasExistingPlan && (
            <button
              onClick={onBackToTrack}
              className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-border/40"
            >
              계획으로 돌아가기
            </button>
          )}
          <button
            onClick={onConfirm}
            disabled={planCount === 0}
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
          >
            {hasExistingPlan ? "계획 업데이트" : "오늘 계획 시작하기"} →
          </button>
        </div>
      </div>
    </div>
  );
}

function TrackView({
  plan,
  progressPct,
  doneSets,
  totalSets,
  onChange,
  onFinish,
}: {
  plan: WorkoutPlan;
  progressPct: number;
  doneSets: number;
  totalSets: number;
  onChange: (p: WorkoutPlan) => void;
  onFinish: () => void;
}) {
  const grouped = useMemo(() => {
    const map = new Map<MuscleCategory, PlannedExercise[]>();
    for (const ex of plan.exercises) {
      const list = map.get(ex.category) ?? [];
      list.push(ex);
      map.set(ex.category, list);
    }
    return map;
  }, [plan]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="mb-1.5 flex justify-between text-sm">
          <span className="font-medium">진행률</span>
          <span className="text-muted">
            {doneSets} / {totalSets} 세트 완료
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-border">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {Array.from(grouped.entries()).map(([cat, list]) => (
        <div key={cat}>
          <h2 className="mb-2 text-sm font-semibold text-muted">
            {CATEGORY_ICONS[cat]} {CATEGORY_LABELS[cat]}
          </h2>
          <div className="space-y-3">
            {list.map((ex) => (
              <ExerciseTracker key={ex.id} exercise={ex} onChange={onChange} />
            ))}
          </div>
        </div>
      ))}

      <button
        onClick={onFinish}
        disabled={doneSets === 0}
        className="w-full rounded-full bg-primary py-3 text-base font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark disabled:opacity-40"
      >
        운동 종료하기
      </button>
    </div>
  );
}

function ExerciseTracker({
  exercise,
  onChange,
}: {
  exercise: PlannedExercise;
  onChange: (p: WorkoutPlan) => void;
}) {
  const completedCount = exercise.sets.filter((s) => s.done).length;

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <PoseIcon poseId={exercise.poseId} className="h-14 w-14 shrink-0 text-foreground" />
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-semibold">{exercise.name}</div>
              <div className="text-xs text-muted">{exercise.equipment}</div>
            </div>
            <button
              onClick={() => onChange(WorkoutPlanStorage.removeExercise(exercise.id))}
              className="text-xs text-muted hover:text-red-500"
              aria-label="운동 삭제"
            >
              ✕
            </button>
          </div>

          {exercise.isCardio ? (
            <div className="mt-3 flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted">목표 시간</span>
                <input
                  type="number"
                  className="input w-20"
                  value={exercise.durationMin ?? 20}
                  onChange={(e) =>
                    onChange(WorkoutPlanStorage.setDuration(exercise.id, Number(e.target.value) || 0))
                  }
                />
                <span className="text-muted">분</span>
              </label>
              <button
                onClick={() => onChange(WorkoutPlanStorage.toggleSet(exercise.id, 1))}
                className={`ml-auto rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  exercise.sets[0]?.done
                    ? "bg-primary text-white"
                    : "border border-border hover:bg-border/40"
                }`}
              >
                {exercise.sets[0]?.done ? "✓ 완료" : "완료 체크"}
              </button>
            </div>
          ) : (
            <div className="mt-3">
              <div className="mb-2 text-xs text-muted">
                {completedCount}/{exercise.sets.length}세트 완료 · 목표 {exercise.sets[0]?.targetReps}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 px-1 text-[11px] text-muted">
                  <span className="w-10">세트</span>
                  <span className="w-20">무게(kg)</span>
                  <span className="w-16">횟수</span>
                  <span className="ml-auto">완료</span>
                </div>
                {exercise.sets.map((s) => (
                  <div
                    key={s.setIndex}
                    className={`flex items-center gap-2 rounded-lg border p-1.5 transition ${
                      s.done ? "border-primary/40 bg-primary/5" : "border-border"
                    }`}
                  >
                    <span className="w-10 text-center text-sm font-semibold">{s.setIndex}</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      placeholder="-"
                      className="input w-20 px-2 py-1 text-sm"
                      value={s.actualWeightKg ?? ""}
                      onChange={(e) =>
                        onChange(
                          WorkoutPlanStorage.setActualWeight(
                            exercise.id,
                            s.setIndex,
                            e.target.value === "" ? null : Number(e.target.value)
                          )
                        )
                      }
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      placeholder={s.targetReps}
                      className="input w-16 px-2 py-1 text-sm"
                      value={s.actualReps ?? ""}
                      onChange={(e) =>
                        onChange(
                          WorkoutPlanStorage.setActualReps(
                            exercise.id,
                            s.setIndex,
                            e.target.value === "" ? null : Number(e.target.value)
                          )
                        )
                      }
                    />
                    <button
                      onClick={() => onChange(WorkoutPlanStorage.toggleSet(exercise.id, s.setIndex))}
                      className={`ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold transition ${
                        s.done
                          ? "bg-primary text-white"
                          : "border border-border bg-background hover:bg-border/40"
                      }`}
                      aria-label={`세트 ${s.setIndex} 완료 체크`}
                    >
                      ✓
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => onChange(WorkoutPlanStorage.addSet(exercise.id))}
                  className="rounded-lg border border-dashed border-border px-3 py-1 text-xs text-muted hover:bg-border/40"
                >
                  + 세트 추가
                </button>
                {exercise.sets.length > 1 && (
                  <button
                    onClick={() => onChange(WorkoutPlanStorage.removeSet(exercise.id))}
                    className="rounded-lg border border-dashed border-border px-3 py-1 text-xs text-muted hover:bg-border/40"
                  >
                    − 마지막 세트 삭제
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConfirmView({
  plan,
  onConfirm,
  onBack,
}: {
  plan: WorkoutPlan;
  onConfirm: (durationMin: number) => void;
  onBack: () => void;
}) {
  const measured = measuredElapsedMinutes(plan);
  const [duration, setDuration] = useState(measured);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="text-center">
        <div className="text-4xl">⏱️</div>
        <h2 className="mt-2 text-lg font-bold">운동 시간을 확인해주세요</h2>
        <p className="mt-1 text-sm text-muted">
          첫 세트 체크부터 지금까지 자동으로 측정된 시간이에요. 쉬는 시간이 길었거나 다르게 측정됐다면 직접 수정하세요.
        </p>
      </div>

      <div className="mx-auto mt-6 flex max-w-xs items-center justify-center gap-3">
        <input
          type="number"
          className="input w-28 text-center text-2xl font-bold"
          value={duration}
          min={1}
          onChange={(e) => setDuration(Math.max(1, Number(e.target.value) || 1))}
        />
        <span className="text-lg text-muted">분</span>
      </div>
      <p className="mt-2 text-center text-xs text-muted">자동 측정값: {measured}분</p>

      <div className="mt-6 flex gap-2">
        <button
          onClick={onBack}
          className="flex-1 rounded-full border border-border py-2.5 text-sm font-medium hover:bg-border/40"
        >
          돌아가기
        </button>
        <button
          onClick={() => onConfirm(duration)}
          className="flex-1 rounded-full bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          확인하고 AI 피드백 받기 →
        </button>
      </div>
    </div>
  );
}

function SummaryView({
  plan,
  profile,
  lastResult,
  onStartNew,
}: {
  plan: WorkoutPlan;
  profile: UserProfile;
  lastResult: { calories: number; duration: number } | null;
  onStartNew: () => void;
}) {
  const [feedback, setFeedback] = useState("");
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const requestedRef = useRef(false);

  const totals = useMemo(
    () => estimateWorkoutCalories(plan, profile.weightKg, plan.actualDurationMin),
    [plan, profile.weightKg]
  );

  useEffect(() => {
    if (requestedRef.current) return;
    requestedRef.current = true;

    async function fetchFeedback() {
      setFeedbackLoading(true);
      setFeedbackError(null);
      try {
        const res = await fetch("/api/workout-feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            profile: {
              name: profile.name,
              sex: profile.sex,
              age: profile.age,
              goal: profile.goal,
              weightKg: profile.weightKg,
            },
            exercises: plan.exercises.map((e) => ({
              name: e.name,
              category: e.category,
              equipment: e.equipment,
              isCardio: e.isCardio,
              durationMin: e.durationMin,
              sets: e.sets,
            })),
            totalCalories: lastResult?.calories ?? totals.totalCalories,
            totalDurationMin: lastResult?.duration ?? totals.totalDurationMin,
          }),
        });

        if (!res.ok || !res.body) {
          const errBody = await res.json().catch(() => ({ error: "피드백을 받을 수 없습니다." }));
          throw new Error(errBody.error ?? "오류가 발생했습니다.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          setFeedback(acc);
        }
      } catch (err) {
        setFeedbackError(err instanceof Error ? err.message : "오류가 발생했습니다.");
      } finally {
        setFeedbackLoading(false);
      }
    }

    fetchFeedback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="text-5xl">🎉</div>
        <div>
          <h2 className="text-xl font-bold">오늘 운동 완료!</h2>
          <p className="mt-1 text-sm text-muted">{plan.exercises.length}개 운동을 진행했어요.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-primary/10 px-6 py-3">
            <div className="text-2xl font-bold text-primary">
              {(lastResult?.calories ?? totals.totalCalories).toLocaleString()}
            </div>
            <div className="text-xs text-muted">소모 kcal</div>
          </div>
          <div className="rounded-xl bg-border/40 px-6 py-3">
            <div className="text-2xl font-bold">{lastResult?.duration ?? totals.totalDurationMin}</div>
            <div className="text-xs text-muted">분 (실측)</div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 shadow-sm">
        <h3 className="mb-3 flex items-center gap-2 font-semibold text-primary">🧑‍🏫 AI 트레이너 피드백</h3>
        {feedbackError ? (
          <p className="text-sm text-red-500">⚠️ {feedbackError}</p>
        ) : feedback ? (
          <Markdown>{feedback}</Markdown>
        ) : (
          <p className="text-sm text-muted">
            {feedbackLoading ? "오늘 운동을 분석하고 있어요..." : ""}
            {feedbackLoading && <span className="ml-0.5 animate-pulse">▍</span>}
          </p>
        )}
      </div>

      <button
        onClick={onStartNew}
        className="w-full rounded-full bg-primary py-3 text-base font-semibold text-white hover:bg-primary-dark"
      >
        새 운동 계획 시작하기
      </button>
    </div>
  );
}
