export type Sex = "male" | "female";

export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";

export type Goal = "lose" | "maintain" | "gain";

export interface UserProfile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  bodyFatPct: number | null;
  goalWeightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  /** kg per week, positive number representing desired pace of change */
  weeklyPaceKg: number;
  createdAt: string;
  updatedAt: string;
}

export interface WeightLogEntry {
  id: string;
  date: string; // ISO date (yyyy-mm-dd)
  weightKg: number;
  bodyFatPct: number | null;
}

export interface ExerciseLogEntry {
  id: string;
  date: string; // ISO date (yyyy-mm-dd)
  exerciseId: string;
  exerciseName: string;
  durationMin: number;
  caloriesBurned: number;
}

export interface MealLogEntry {
  id: string;
  date: string;
  name: string;
  calories: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: "거의 운동 안 함 (좌식 생활)",
  light: "가벼운 운동 (주 1~3회)",
  moderate: "보통 운동 (주 3~5회)",
  active: "활발한 운동 (주 6~7회)",
  very_active: "매우 활발 (하루 2회 운동/육체노동)",
};

export const GOAL_LABELS: Record<Goal, string> = {
  lose: "체중 감량",
  maintain: "체중 유지",
  gain: "체중 증량",
};
