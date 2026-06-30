export interface ExerciseDef {
  id: string;
  name: string;
  category: "유산소" | "근력" | "스포츠" | "일상활동";
  met: number;
}

// MET (Metabolic Equivalent of Task) values sourced from the Compendium of
// Physical Activities. Calories burned = MET * weightKg * durationHours.
export const EXERCISES: ExerciseDef[] = [
  { id: "walk_slow", name: "걷기 (느리게, 3km/h)", category: "유산소", met: 2.8 },
  { id: "walk_brisk", name: "걷기 (빠르게, 5.5km/h)", category: "유산소", met: 3.8 },
  { id: "walk_fast", name: "걷기 (매우 빠르게, 6.5km/h)", category: "유산소", met: 4.8 },
  { id: "jog", name: "조깅", category: "유산소", met: 7.0 },
  { id: "run_8kmh", name: "달리기 (8km/h)", category: "유산소", met: 8.3 },
  { id: "run_10kmh", name: "달리기 (10km/h)", category: "유산소", met: 9.8 },
  { id: "run_12kmh", name: "달리기 (12km/h)", category: "유산소", met: 11.8 },
  { id: "cycling_light", name: "자전거 (가볍게)", category: "유산소", met: 5.8 },
  { id: "cycling_moderate", name: "자전거 (보통, 16~19km/h)", category: "유산소", met: 7.5 },
  { id: "cycling_vigorous", name: "자전거 (빠르게, 19~22km/h)", category: "유산소", met: 8.5 },
  { id: "swimming_light", name: "수영 (가볍게)", category: "유산소", met: 6.0 },
  { id: "swimming_vigorous", name: "수영 (격렬하게)", category: "유산소", met: 9.8 },
  { id: "jump_rope", name: "줄넘기", category: "유산소", met: 11.0 },
  { id: "elliptical", name: "일립티컬 머신", category: "유산소", met: 5.0 },
  { id: "stair_climbing", name: "계단 오르기", category: "유산소", met: 8.8 },
  { id: "hiking", name: "등산", category: "유산소", met: 6.0 },
  { id: "weight_training_light", name: "웨이트 트레이닝 (가볍게)", category: "근력", met: 3.5 },
  { id: "weight_training_vigorous", name: "웨이트 트레이닝 (격렬하게)", category: "근력", met: 6.0 },
  { id: "bodyweight_circuit", name: "맨몸운동 / 서킷 트레이닝", category: "근력", met: 8.0 },
  { id: "pilates", name: "필라테스", category: "근력", met: 3.0 },
  { id: "yoga", name: "요가", category: "근력", met: 2.5 },
  { id: "crossfit", name: "크로스핏", category: "근력", met: 8.0 },
  { id: "soccer", name: "축구", category: "스포츠", met: 7.0 },
  { id: "basketball", name: "농구", category: "스포츠", met: 6.5 },
  { id: "tennis", name: "테니스", category: "스포츠", met: 7.3 },
  { id: "badminton", name: "배드민턴", category: "스포츠", met: 5.5 },
  { id: "table_tennis", name: "탁구", category: "스포츠", met: 4.0 },
  { id: "boxing", name: "복싱 (스파링/미트)", category: "스포츠", met: 9.0 },
  { id: "dancing", name: "댄스", category: "스포츠", met: 5.0 },
  { id: "golf", name: "골프 (걸어서)", category: "스포츠", met: 4.8 },
  { id: "house_cleaning", name: "집안일 (청소)", category: "일상활동", met: 3.3 },
  { id: "gardening", name: "정원 가꾸기", category: "일상활동", met: 4.0 },
  { id: "standing_work", name: "서서 일하기", category: "일상활동", met: 2.0 },
];

export function calcCaloriesBurned(met: number, weightKg: number, durationMin: number): number {
  return Math.round(met * weightKg * (durationMin / 60));
}

export function getExerciseById(id: string): ExerciseDef | undefined {
  return EXERCISES.find((e) => e.id === id);
}
