"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useProfile } from "@/lib/useProfile";
import { calcCalorieTarget } from "@/lib/calc";
import { calcCaloriesBurned, EXERCISES } from "@/lib/exercises";
import {
  ExerciseLogStorage,
  MealLogStorage,
  WeightLogStorage,
  genId,
  todayISO,
} from "@/lib/storage";
import { ExerciseLogEntry, MealLogEntry, WeightLogEntry } from "@/lib/types";
import WeeklyBarChart, { lastNDays, sumByDate } from "@/components/WeeklyBarChart";

type Tab = "meal" | "exercise" | "weight";

export default function LogContent() {
  const profile = useProfile();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as Tab) || "meal";
  const [tab, setTab] = useState<Tab>(initialTab);

  const [meals, setMeals] = useState<MealLogEntry[]>([]);
  const [exercises, setExercises] = useState<ExerciseLogEntry[]>([]);
  const [weights, setWeights] = useState<WeightLogEntry[]>([]);

  function refresh() {
    setMeals(MealLogStorage.getAll().slice().reverse());
    setExercises(ExerciseLogStorage.getAll().slice().reverse());
    setWeights(WeightLogStorage.getAll().slice().reverse());
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration on mount
    refresh();
  }, []);

  const weeklyMealData = useMemo(() => {
    const dates = lastNDays(7);
    const entries = meals.map((m) => ({ date: m.date, value: m.calories }));
    return sumByDate(entries, dates);
  }, [meals]);

  if (profile === undefined || profile === null) {
    return <div className="px-4 py-10 text-center text-muted">불러오는 중...</div>;
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "meal", label: "🍚 식사" },
    { id: "exercise", label: "🏃 운동" },
    { id: "weight", label: "⚖️ 체중" },
  ];

  const dailyTarget = calcCalorieTarget(profile).dailyCalorieTarget;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold">기록하기</h1>
      <p className="mt-1 text-sm text-muted">오늘의 식사, 운동, 체중을 기록해보세요.</p>

      <div className="mt-6 flex gap-2 rounded-full bg-border/40 p-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-full py-2 text-sm font-medium transition ${
              tab === t.id ? "bg-card shadow-sm text-foreground" : "text-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "meal" && (
        <div className="mt-6">
          <WeeklyBarChart
            title="📊 주간 섭취 칼로리"
            data={weeklyMealData}
            unit="kcal"
            color="bg-amber-500"
            highlightThreshold={dailyTarget}
            emptyHint="최근 7일간 기록된 식사가 없어요."
          />
          <p className="mt-1.5 px-1 text-[11px] text-muted">
            🟠 주황 막대 = 하루 권장 칼로리({dailyTarget.toLocaleString()}kcal) 이상 섭취한 날
          </p>
        </div>
      )}

      <div className="mt-6">
        {tab === "meal" && <MealForm onAdded={refresh} />}
        {tab === "exercise" && <ExerciseForm weightKg={profile.weightKg} onAdded={refresh} />}
        {tab === "weight" && <WeightForm currentWeightKg={profile.weightKg} onAdded={refresh} />}
      </div>

      <div className="mt-8">
        {tab === "meal" && <MealHistory meals={meals} onRemoved={refresh} />}
        {tab === "exercise" && <ExerciseHistory exercises={exercises} onRemoved={refresh} />}
        {tab === "weight" && <WeightHistory weights={weights} onRemoved={refresh} />}
      </div>
    </div>
  );
}

function MealForm({ onAdded }: { onAdded: () => void }) {
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const cal = Number(calories);
    if (!name.trim() || !cal || cal <= 0) return;

    const entry: MealLogEntry = {
      id: genId(),
      date: todayISO(),
      name: name.trim(),
      calories: cal,
      proteinG: protein ? Number(protein) : undefined,
      carbsG: carbs ? Number(carbs) : undefined,
      fatG: fat ? Number(fat) : undefined,
    };
    MealLogStorage.add(entry);
    setName("");
    setCalories("");
    setProtein("");
    setCarbs("");
    setFat("");
    onAdded();
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <input
        className="input"
        placeholder="음식 이름 (예: 닭가슴살 샐러드)"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="input"
        type="number"
        inputMode="numeric"
        placeholder="칼로리 (kcal)"
        value={calories}
        onChange={(e) => setCalories(e.target.value)}
      />
      <div className="grid grid-cols-3 gap-2">
        <input
          className="input"
          type="number"
          placeholder="단백질(g)"
          value={protein}
          onChange={(e) => setProtein(e.target.value)}
        />
        <input
          className="input"
          type="number"
          placeholder="탄수(g)"
          value={carbs}
          onChange={(e) => setCarbs(e.target.value)}
        />
        <input
          className="input"
          type="number"
          placeholder="지방(g)"
          value={fat}
          onChange={(e) => setFat(e.target.value)}
        />
      </div>
      <button className="w-full rounded-full bg-primary py-2.5 font-semibold text-white hover:bg-primary-dark">
        식사 추가
      </button>
    </form>
  );
}

function ExerciseForm({ weightKg, onAdded }: { weightKg: number; onAdded: () => void }) {
  const [exerciseId, setExerciseId] = useState(EXERCISES[0].id);
  const [duration, setDuration] = useState("30");

  const selected = useMemo(() => EXERCISES.find((e) => e.id === exerciseId)!, [exerciseId]);
  const estimatedCalories = calcCaloriesBurned(selected.met, weightKg, Number(duration) || 0);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const dur = Number(duration);
    if (!dur || dur <= 0) return;

    const entry: ExerciseLogEntry = {
      id: genId(),
      date: todayISO(),
      exerciseId: selected.id,
      exerciseName: selected.name,
      durationMin: dur,
      caloriesBurned: calcCaloriesBurned(selected.met, weightKg, dur),
    };
    ExerciseLogStorage.add(entry);
    setDuration("30");
    onAdded();
  }

  const categories = Array.from(new Set(EXERCISES.map((e) => e.category)));

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <select className="input" value={exerciseId} onChange={(e) => setExerciseId(e.target.value)}>
        {categories.map((cat) => (
          <optgroup key={cat} label={cat}>
            {EXERCISES.filter((e) => e.category === cat).map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      <div className="flex items-center gap-3">
        <input
          className="input"
          type="number"
          inputMode="numeric"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
        />
        <span className="whitespace-nowrap text-sm text-muted">분 동안</span>
      </div>
      <div className="rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary">
        예상 소모 칼로리: {estimatedCalories.toLocaleString()} kcal
      </div>
      <button className="w-full rounded-full bg-primary py-2.5 font-semibold text-white hover:bg-primary-dark">
        운동 추가
      </button>
    </form>
  );
}

function WeightForm({
  currentWeightKg,
  onAdded,
}: {
  currentWeightKg: number;
  onAdded: () => void;
}) {
  const [weight, setWeight] = useState(String(currentWeightKg));
  const [bodyFat, setBodyFat] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const w = Number(weight);
    if (!w || w <= 0) return;

    const entry: WeightLogEntry = {
      id: genId(),
      date: todayISO(),
      weightKg: w,
      bodyFatPct: bodyFat ? Number(bodyFat) : null,
    };
    WeightLogStorage.add(entry);
    onAdded();
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <input
        className="input"
        type="number"
        inputMode="decimal"
        placeholder="체중 (kg)"
        value={weight}
        onChange={(e) => setWeight(e.target.value)}
      />
      <input
        className="input"
        type="number"
        inputMode="decimal"
        placeholder="체지방률 (%) - 선택"
        value={bodyFat}
        onChange={(e) => setBodyFat(e.target.value)}
      />
      <button className="w-full rounded-full bg-primary py-2.5 font-semibold text-white hover:bg-primary-dark">
        체중 기록
      </button>
    </form>
  );
}

function MealHistory({ meals, onRemoved }: { meals: MealLogEntry[]; onRemoved: () => void }) {
  if (meals.length === 0) return <EmptyState text="기록된 식사가 없어요." />;
  return (
    <HistoryList
      items={meals.map((m) => ({
        id: m.id,
        primary: m.name,
        secondary: m.date,
        value: `${m.calories} kcal`,
      }))}
      onRemove={(id) => {
        MealLogStorage.remove(id);
        onRemoved();
      }}
    />
  );
}

function ExerciseHistory({
  exercises,
  onRemoved,
}: {
  exercises: ExerciseLogEntry[];
  onRemoved: () => void;
}) {
  if (exercises.length === 0) return <EmptyState text="기록된 운동이 없어요." />;
  return (
    <HistoryList
      items={exercises.map((e) => ({
        id: e.id,
        primary: `${e.exerciseName} · ${e.durationMin}분`,
        secondary: e.date,
        value: `-${e.caloriesBurned} kcal`,
      }))}
      onRemove={(id) => {
        ExerciseLogStorage.remove(id);
        onRemoved();
      }}
    />
  );
}

function WeightHistory({
  weights,
  onRemoved,
}: {
  weights: WeightLogEntry[];
  onRemoved: () => void;
}) {
  if (weights.length === 0) return <EmptyState text="기록된 체중이 없어요." />;
  return (
    <HistoryList
      items={weights.map((w) => ({
        id: w.id,
        primary: `${w.weightKg} kg${w.bodyFatPct != null ? ` · 체지방 ${w.bodyFatPct}%` : ""}`,
        secondary: w.date,
        value: "",
      }))}
      onRemove={(id) => {
        WeightLogStorage.remove(id);
        onRemoved();
      }}
    />
  );
}

function HistoryList({
  items,
  onRemove,
}: {
  items: { id: string; primary: string; secondary: string; value: string }[];
  onRemove: (id: string) => void;
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold text-muted">최근 기록</h3>
      <ul className="space-y-1.5">
        {items.map((it) => (
          <li
            key={it.id}
            className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5 text-sm"
          >
            <div>
              <div className="font-medium">{it.primary}</div>
              <div className="text-xs text-muted">{it.secondary}</div>
            </div>
            <div className="flex items-center gap-3">
              {it.value && <span className="font-medium">{it.value}</span>}
              <button
                onClick={() => onRemove(it.id)}
                className="text-xs text-muted hover:text-red-500"
                aria-label="삭제"
              >
                ✕
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="py-6 text-center text-sm text-muted">{text}</p>;
}
