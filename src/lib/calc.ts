import { ActivityLevel, UserProfile } from "./types";

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const KCAL_PER_KG_FAT = 7700;

/**
 * Mifflin-St Jeor when body fat % is unknown.
 * Katch-McArdle (uses lean body mass) when body fat % is known — more accurate.
 */
export function calcBMR(profile: Pick<UserProfile, "sex" | "age" | "heightCm" | "weightKg" | "bodyFatPct">): number {
  const { sex, age, heightCm, weightKg, bodyFatPct } = profile;

  if (bodyFatPct != null && bodyFatPct > 0 && bodyFatPct < 75) {
    const leanMassKg = weightKg * (1 - bodyFatPct / 100);
    return Math.round(370 + 21.6 * leanMassKg);
  }

  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(sex === "male" ? base + 5 : base - 161);
}

export function calcTDEE(profile: Pick<UserProfile, "sex" | "age" | "heightCm" | "weightKg" | "bodyFatPct" | "activityLevel">): number {
  return Math.round(calcBMR(profile) * ACTIVITY_MULTIPLIER[profile.activityLevel]);
}

export interface CalorieTarget {
  bmr: number;
  tdee: number;
  dailyCalorieTarget: number;
  dailyDeficitOrSurplus: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
}

/**
 * Computes the daily calorie target based on goal direction and desired weekly pace.
 * weeklyPaceKg is always a positive magnitude; direction comes from `goal`.
 */
export function calcCalorieTarget(profile: UserProfile): CalorieTarget {
  const bmr = calcBMR(profile);
  const tdee = calcTDEE(profile);

  const dailyAdjustment = (profile.weeklyPaceKg * KCAL_PER_KG_FAT) / 7;

  let dailyCalorieTarget: number;
  let dailyDeficitOrSurplus: number;

  if (profile.goal === "lose") {
    dailyDeficitOrSurplus = -Math.round(dailyAdjustment);
    dailyCalorieTarget = tdee + dailyDeficitOrSurplus;
  } else if (profile.goal === "gain") {
    dailyDeficitOrSurplus = Math.round(dailyAdjustment);
    dailyCalorieTarget = tdee + dailyDeficitOrSurplus;
  } else {
    dailyDeficitOrSurplus = 0;
    dailyCalorieTarget = tdee;
  }

  // Safety floor: never recommend below BMR-ish minimums.
  const minSafeCalories = profile.sex === "male" ? 1500 : 1200;
  dailyCalorieTarget = Math.max(dailyCalorieTarget, minSafeCalories);

  // Macro split: protein by bodyweight, fat as % of calories, rest carbs.
  const proteinPerKg = profile.goal === "lose" ? 2.0 : 1.8;
  const proteinG = Math.round(profile.weightKg * proteinPerKg);
  const fatG = Math.round((dailyCalorieTarget * 0.25) / 9);
  const carbsG = Math.max(
    0,
    Math.round((dailyCalorieTarget - proteinG * 4 - fatG * 9) / 4)
  );

  return {
    bmr,
    tdee,
    dailyCalorieTarget: Math.round(dailyCalorieTarget),
    dailyDeficitOrSurplus,
    proteinG,
    fatG,
    carbsG,
  };
}

export function estimateWeeksToGoal(profile: UserProfile): number | null {
  if (profile.goal === "maintain") return null;
  const diff = Math.abs(profile.weightKg - profile.goalWeightKg);
  if (profile.weeklyPaceKg <= 0) return null;
  return Math.ceil(diff / profile.weeklyPaceKg);
}

export function calcBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}
