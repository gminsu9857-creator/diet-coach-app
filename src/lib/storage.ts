import {
  ChatMessage,
  ExerciseLogEntry,
  MealLogEntry,
  UserProfile,
  WeightLogEntry,
} from "./types";

const KEYS = {
  profile: "diet-coach:profile",
  weightLogs: "diet-coach:weight-logs",
  exerciseLogs: "diet-coach:exercise-logs",
  mealLogs: "diet-coach:meal-logs",
  chatHistory: "diet-coach:chat-history",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const ProfileStorage = {
  get(): UserProfile | null {
    return read<UserProfile | null>(KEYS.profile, null);
  },
  set(profile: UserProfile): void {
    write(KEYS.profile, profile);
  },
  clear(): void {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(KEYS.profile);
  },
};

export const WeightLogStorage = {
  getAll(): WeightLogEntry[] {
    return read<WeightLogEntry[]>(KEYS.weightLogs, []);
  },
  add(entry: WeightLogEntry): void {
    const all = WeightLogStorage.getAll();
    write(KEYS.weightLogs, [...all, entry]);
  },
  remove(id: string): void {
    write(
      KEYS.weightLogs,
      WeightLogStorage.getAll().filter((e) => e.id !== id)
    );
  },
};

export const ExerciseLogStorage = {
  getAll(): ExerciseLogEntry[] {
    return read<ExerciseLogEntry[]>(KEYS.exerciseLogs, []);
  },
  add(entry: ExerciseLogEntry): void {
    const all = ExerciseLogStorage.getAll();
    write(KEYS.exerciseLogs, [...all, entry]);
  },
  remove(id: string): void {
    write(
      KEYS.exerciseLogs,
      ExerciseLogStorage.getAll().filter((e) => e.id !== id)
    );
  },
  getByDate(date: string): ExerciseLogEntry[] {
    return ExerciseLogStorage.getAll().filter((e) => e.date === date);
  },
};

export const MealLogStorage = {
  getAll(): MealLogEntry[] {
    return read<MealLogEntry[]>(KEYS.mealLogs, []);
  },
  add(entry: MealLogEntry): void {
    const all = MealLogStorage.getAll();
    write(KEYS.mealLogs, [...all, entry]);
  },
  remove(id: string): void {
    write(KEYS.mealLogs, MealLogStorage.getAll().filter((e) => e.id !== id));
  },
  getByDate(date: string): MealLogEntry[] {
    return MealLogStorage.getAll().filter((e) => e.date === date);
  },
};

export const ChatStorage = {
  getAll(): ChatMessage[] {
    return read<ChatMessage[]>(KEYS.chatHistory, []);
  },
  set(messages: ChatMessage[]): void {
    write(KEYS.chatHistory, messages);
  },
  clear(): void {
    write(KEYS.chatHistory, []);
  },
};

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function genId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
