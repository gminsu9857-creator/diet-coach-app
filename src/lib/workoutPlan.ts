import { MuscleCategory, WorkoutExerciseDef } from "./workoutExercises";
import { genId, todayISO } from "./storage";

export interface WorkoutSet {
  setIndex: number;
  targetReps: string;
  done: boolean;
  actualReps: number | null;
  actualWeightKg: number | null;
}

export interface PlannedExercise {
  id: string;
  exerciseId: string;
  name: string;
  category: MuscleCategory;
  equipment: string;
  poseId: string;
  isCardio: boolean;
  met?: number;
  durationMin?: number; // cardio only
  sets: WorkoutSet[]; // strength only (cardio uses a single set as "완료 여부")
}

export interface WorkoutPlan {
  date: string;
  exercises: PlannedExercise[];
  startedAt: string | null;
  completedAt: string | null;
  actualDurationMin?: number;
}

const KEY = "diet-coach:workout-plan";
const HISTORY_KEY = "diet-coach:workout-history";

function emptyPlan(): WorkoutPlan {
  return { date: todayISO(), exercises: [], startedAt: null, completedAt: null };
}

function read(): WorkoutPlan {
  if (typeof window === "undefined") return emptyPlan();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyPlan();
    const parsed = JSON.parse(raw) as WorkoutPlan;
    if (parsed.date !== todayISO()) return emptyPlan();
    return parsed;
  } catch {
    return emptyPlan();
  }
}

function write(plan: WorkoutPlan): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(plan));
}

export function planExerciseFromDef(def: WorkoutExerciseDef): PlannedExercise {
  if (def.isCardio) {
    return {
      id: genId(),
      exerciseId: def.id,
      name: def.name,
      category: def.category,
      equipment: def.equipment,
      poseId: def.poseId,
      isCardio: true,
      met: def.met,
      durationMin: def.defaultDurationMin ?? 20,
      sets: [{ setIndex: 1, targetReps: "완료", done: false, actualReps: null, actualWeightKg: null }],
    };
  }
  const setCount = def.defaultSets ?? 3;
  return {
    id: genId(),
    exerciseId: def.id,
    name: def.name,
    category: def.category,
    equipment: def.equipment,
    poseId: def.poseId,
    isCardio: false,
    sets: Array.from({ length: setCount }, (_, i) => ({
      setIndex: i + 1,
      targetReps: def.defaultReps ?? "10-12",
      done: false,
      actualReps: null,
      actualWeightKg: null,
    })),
  };
}

export const WorkoutPlanStorage = {
  get(): WorkoutPlan {
    return read();
  },

  addExercise(def: WorkoutExerciseDef): WorkoutPlan {
    const plan = read();
    if (plan.exercises.some((e) => e.exerciseId === def.id)) return plan;
    plan.exercises = [...plan.exercises, planExerciseFromDef(def)];
    write(plan);
    return plan;
  },

  removeExercise(plannedId: string): WorkoutPlan {
    const plan = read();
    plan.exercises = plan.exercises.filter((e) => e.id !== plannedId);
    write(plan);
    return plan;
  },

  toggleSet(plannedId: string, setIndex: number): WorkoutPlan {
    const plan = read();
    plan.exercises = plan.exercises.map((e) =>
      e.id === plannedId
        ? { ...e, sets: e.sets.map((s) => (s.setIndex === setIndex ? { ...s, done: !s.done } : s)) }
        : e
    );
    if (!plan.startedAt) plan.startedAt = new Date().toISOString();
    write(plan);
    return plan;
  },

  addSet(plannedId: string): WorkoutPlan {
    const plan = read();
    plan.exercises = plan.exercises.map((e) => {
      if (e.id !== plannedId) return e;
      const nextIndex = e.sets.length + 1;
      const lastSet = e.sets[e.sets.length - 1];
      return {
        ...e,
        sets: [
          ...e.sets,
          {
            setIndex: nextIndex,
            targetReps: lastSet?.targetReps ?? "10-12",
            done: false,
            actualReps: null,
            actualWeightKg: lastSet?.actualWeightKg ?? null,
          },
        ],
      };
    });
    write(plan);
    return plan;
  },

  setActualReps(plannedId: string, setIndex: number, reps: number | null): WorkoutPlan {
    const plan = read();
    plan.exercises = plan.exercises.map((e) =>
      e.id === plannedId
        ? { ...e, sets: e.sets.map((s) => (s.setIndex === setIndex ? { ...s, actualReps: reps } : s)) }
        : e
    );
    write(plan);
    return plan;
  },

  setActualWeight(plannedId: string, setIndex: number, weightKg: number | null): WorkoutPlan {
    const plan = read();
    plan.exercises = plan.exercises.map((e) =>
      e.id === plannedId
        ? { ...e, sets: e.sets.map((s) => (s.setIndex === setIndex ? { ...s, actualWeightKg: weightKg } : s)) }
        : e
    );
    write(plan);
    return plan;
  },

  removeSet(plannedId: string): WorkoutPlan {
    const plan = read();
    plan.exercises = plan.exercises.map((e) =>
      e.id === plannedId && e.sets.length > 1 ? { ...e, sets: e.sets.slice(0, -1) } : e
    );
    write(plan);
    return plan;
  },

  setDuration(plannedId: string, durationMin: number): WorkoutPlan {
    const plan = read();
    plan.exercises = plan.exercises.map((e) => (e.id === plannedId ? { ...e, durationMin } : e));
    write(plan);
    return plan;
  },

  complete(actualDurationMin: number): WorkoutPlan {
    const plan = read();
    plan.completedAt = new Date().toISOString();
    plan.actualDurationMin = actualDurationMin;
    write(plan);
    return plan;
  },

  reset(): WorkoutPlan {
    const fresh = emptyPlan();
    write(fresh);
    return fresh;
  },
};

export interface CalorieEstimate {
  totalCalories: number;
  totalDurationMin: number;
}

const KCAL_PER_SET_PER_KG = 0.225; // ~MET 6.0 * (1.5min/60) approximation, used as a fallback while a session is still in progress
const STRENGTH_MET = 6.0; // moderate-vigorous resistance training

/**
 * Estimates calories burned. When `actualTotalDurationMin` is provided (the
 * real measured/edited session length), calorie math is anchored to it:
 * cardio keeps its own per-exercise MET*duration calc, and the remaining
 * time is attributed to resistance training at STRENGTH_MET. Without it
 * (e.g. a live progress preview mid-session), falls back to a per-set
 * approximation.
 */
export function estimateWorkoutCalories(
  plan: WorkoutPlan,
  weightKg: number,
  actualTotalDurationMin?: number
): CalorieEstimate {
  let cardioCalories = 0;
  let cardioDurationMin = 0;
  let completedStrengthSets = 0;

  for (const ex of plan.exercises) {
    if (ex.isCardio) {
      const done = ex.sets.some((s) => s.done);
      if (done && ex.met && ex.durationMin) {
        cardioCalories += Math.round(ex.met * weightKg * (ex.durationMin / 60));
        cardioDurationMin += ex.durationMin;
      }
    } else {
      completedStrengthSets += ex.sets.filter((s) => s.done).length;
    }
  }

  if (actualTotalDurationMin != null) {
    const strengthDurationMin = Math.max(0, actualTotalDurationMin - cardioDurationMin);
    const strengthCalories =
      completedStrengthSets > 0 ? Math.round(STRENGTH_MET * weightKg * (strengthDurationMin / 60)) : 0;
    return {
      totalCalories: cardioCalories + strengthCalories,
      totalDurationMin: Math.round(actualTotalDurationMin),
    };
  }

  const strengthCalories = Math.round(completedStrengthSets * weightKg * KCAL_PER_SET_PER_KG);
  return {
    totalCalories: cardioCalories + strengthCalories,
    totalDurationMin: Math.round(cardioDurationMin + completedStrengthSets * 1.5),
  };
}

/** Minutes elapsed since the first set/check-in was logged, i.e. the real measured workout duration so far. */
export function measuredElapsedMinutes(plan: WorkoutPlan): number {
  if (!plan.startedAt) return 0;
  const elapsedMs = Date.now() - new Date(plan.startedAt).getTime();
  return Math.max(1, Math.round(elapsedMs / 60000));
}

export interface WorkoutHistoryEntry {
  id: string;
  date: string;
  exerciseNames: string[];
  totalCalories: number;
  totalDurationMin: number;
}

export const WorkoutHistoryStorage = {
  getAll(): WorkoutHistoryEntry[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(HISTORY_KEY);
      return raw ? (JSON.parse(raw) as WorkoutHistoryEntry[]) : [];
    } catch {
      return [];
    }
  },
  add(entry: WorkoutHistoryEntry): void {
    const all = WorkoutHistoryStorage.getAll();
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify([...all, entry]));
  },
};
