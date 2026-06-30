"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ACTIVITY_LABELS,
  ActivityLevel,
  GOAL_LABELS,
  Goal,
  Sex,
  UserProfile,
} from "@/lib/types";
import { ProfileStorage } from "@/lib/storage";

const ACTIVITY_OPTIONS = Object.keys(ACTIVITY_LABELS) as ActivityLevel[];
const GOAL_OPTIONS = Object.keys(GOAL_LABELS) as Goal[];

interface FormState {
  name: string;
  sex: Sex;
  age: string;
  heightCm: string;
  weightKg: string;
  bodyFatPct: string;
  goalWeightKg: string;
  activityLevel: ActivityLevel;
  goal: Goal;
  weeklyPaceKg: string;
}

const DEFAULT_FORM: FormState = {
  name: "",
  sex: "male",
  age: "",
  heightCm: "",
  weightKg: "",
  bodyFatPct: "",
  goalWeightKg: "",
  activityLevel: "light",
  goal: "lose",
  weeklyPaceKg: "0.5",
};

export default function ProfilePage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [isEdit, setIsEdit] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const existing = ProfileStorage.get();
    if (existing) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration on mount
      setIsEdit(true);
      setForm({
        name: existing.name,
        sex: existing.sex,
        age: String(existing.age),
        heightCm: String(existing.heightCm),
        weightKg: String(existing.weightKg),
        bodyFatPct: existing.bodyFatPct != null ? String(existing.bodyFatPct) : "",
        goalWeightKg: String(existing.goalWeightKg),
        activityLevel: existing.activityLevel,
        goal: existing.goal,
        weeklyPaceKg: String(existing.weeklyPaceKg),
      });
    }
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const age = Number(form.age);
    const heightCm = Number(form.heightCm);
    const weightKg = Number(form.weightKg);
    const goalWeightKg = Number(form.goalWeightKg);
    const weeklyPaceKg = Number(form.weeklyPaceKg);
    const bodyFatPct = form.bodyFatPct.trim() === "" ? null : Number(form.bodyFatPct);

    if (!form.name.trim()) return setError("이름을 입력해주세요.");
    if (!age || age < 10 || age > 100) return setError("나이를 올바르게 입력해주세요.");
    if (!heightCm || heightCm < 100 || heightCm > 250) return setError("키를 올바르게 입력해주세요 (cm).");
    if (!weightKg || weightKg < 20 || weightKg > 300) return setError("현재 체중을 올바르게 입력해주세요 (kg).");
    if (!goalWeightKg || goalWeightKg < 20 || goalWeightKg > 300) return setError("목표 체중을 올바르게 입력해주세요 (kg).");
    if (bodyFatPct != null && (bodyFatPct < 1 || bodyFatPct > 70)) return setError("체지방률을 올바르게 입력해주세요 (%).");
    if (!weeklyPaceKg || weeklyPaceKg <= 0 || weeklyPaceKg > 1.5) return setError("주간 목표 변화량은 0~1.5kg 사이로 입력해주세요.");

    const now = new Date().toISOString();
    const existing = ProfileStorage.get();
    const profile: UserProfile = {
      name: form.name.trim(),
      sex: form.sex,
      age,
      heightCm,
      weightKg,
      bodyFatPct,
      goalWeightKg,
      activityLevel: form.activityLevel,
      goal: form.goal,
      weeklyPaceKg,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    ProfileStorage.set(profile);
    router.push("/dashboard");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">{isEdit ? "내 정보 수정" : "내 정보 입력"}</h1>
        <p className="mt-1 text-sm text-muted">
          인바디 등에서 확인한 체성분 데이터를 입력하면 더 정확한 칼로리 계산이 가능해요.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <Section title="기본 정보">
          <Field label="이름">
            <input
              className="input"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="홍길동"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="성별">
              <div className="flex gap-2">
                {(["male", "female"] as Sex[]).map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => update("sex", s)}
                    className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                      form.sex === s
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-card text-foreground hover:bg-border/40"
                    }`}
                  >
                    {s === "male" ? "남성" : "여성"}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="나이">
              <input
                className="input"
                type="number"
                inputMode="numeric"
                value={form.age}
                onChange={(e) => update("age", e.target.value)}
                placeholder="28"
              />
            </Field>
          </div>
        </Section>

        <Section title="체성분 (인바디 데이터)">
          <div className="grid grid-cols-2 gap-4">
            <Field label="키 (cm)">
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={form.heightCm}
                onChange={(e) => update("heightCm", e.target.value)}
                placeholder="170"
              />
            </Field>
            <Field label="현재 체중 (kg)">
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={form.weightKg}
                onChange={(e) => update("weightKg", e.target.value)}
                placeholder="70"
              />
            </Field>
          </div>
          <Field label="체지방률 (%) — 선택, 입력 시 더 정확한 계산">
            <input
              className="input"
              type="number"
              inputMode="decimal"
              value={form.bodyFatPct}
              onChange={(e) => update("bodyFatPct", e.target.value)}
              placeholder="예: 20"
            />
          </Field>
        </Section>

        <Section title="목표">
          <Field label="목표">
            <div className="flex gap-2">
              {GOAL_OPTIONS.map((g) => (
                <button
                  type="button"
                  key={g}
                  onClick={() => update("goal", g)}
                  className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium transition ${
                    form.goal === g
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-card text-foreground hover:bg-border/40"
                  }`}
                >
                  {GOAL_LABELS[g]}
                </button>
              ))}
            </div>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="목표 체중 (kg)">
              <input
                className="input"
                type="number"
                inputMode="decimal"
                value={form.goalWeightKg}
                onChange={(e) => update("goalWeightKg", e.target.value)}
                placeholder="65"
              />
            </Field>
            <Field label="주간 목표 변화량 (kg)">
              <input
                className="input"
                type="number"
                inputMode="decimal"
                step="0.1"
                value={form.weeklyPaceKg}
                onChange={(e) => update("weeklyPaceKg", e.target.value)}
                placeholder="0.5"
              />
            </Field>
          </div>
          <Field label="활동 수준">
            <select
              className="input"
              value={form.activityLevel}
              onChange={(e) => update("activityLevel", e.target.value as ActivityLevel)}
            >
              {ACTIVITY_OPTIONS.map((a) => (
                <option key={a} value={a}>
                  {ACTIVITY_LABELS[a]}
                </option>
              ))}
            </select>
          </Field>
        </Section>

        {error && (
          <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="w-full rounded-full bg-primary py-3 text-base font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
        >
          {isEdit ? "저장하기" : "시작하기"}
        </button>
      </form>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted">{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
