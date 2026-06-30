export type MuscleCategory = "chest" | "back" | "shoulders" | "arms" | "legs" | "cardio";

export const CATEGORY_LABELS: Record<MuscleCategory, string> = {
  chest: "가슴",
  back: "등",
  shoulders: "어깨",
  arms: "팔",
  legs: "하체",
  cardio: "유산소",
};

export const CATEGORY_ICONS: Record<MuscleCategory, string> = {
  chest: "💪",
  back: "🔙",
  shoulders: "🤲",
  arms: "💪",
  legs: "🦵",
  cardio: "🏃",
};

export interface WorkoutExerciseDef {
  id: string;
  name: string;
  category: MuscleCategory;
  equipment: string;
  poseId: string;
  isCardio: boolean;
  defaultSets?: number;
  defaultReps?: string;
  defaultDurationMin?: number;
  met?: number;
}

export const WORKOUT_EXERCISES: WorkoutExerciseDef[] = [
  // 가슴 (15)
  { id: "bench-press", name: "벤치프레스", category: "chest", equipment: "바벨", poseId: "bench-press", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "decline-bench-press", name: "디클라인 벤치프레스", category: "chest", equipment: "바벨", poseId: "bench-press", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "dumbbell-bench-press", name: "덤벨 벤치프레스", category: "chest", equipment: "덤벨", poseId: "bench-press", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "smith-bench-press", name: "스미스 머신 벤치프레스", category: "chest", equipment: "머신", poseId: "bench-press", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "chest-press-machine", name: "체스트 프레스 머신", category: "chest", equipment: "머신", poseId: "bench-press", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "incline-press", name: "인클라인 벤치프레스", category: "chest", equipment: "바벨", poseId: "incline-press", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "incline-dumbbell-press", name: "인클라인 덤벨 프레스", category: "chest", equipment: "덤벨", poseId: "incline-press", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "dumbbell-fly", name: "덤벨 플라이", category: "chest", equipment: "덤벨", poseId: "fly", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "incline-dumbbell-fly", name: "인클라인 덤벨 플라이", category: "chest", equipment: "덤벨", poseId: "fly", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "pec-deck-fly", name: "펙덱 플라이 (머신)", category: "chest", equipment: "머신", poseId: "fly", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "pushup", name: "푸시업", category: "chest", equipment: "맨몸", poseId: "pushup", isCardio: false, defaultSets: 3, defaultReps: "최대한" },
  { id: "wide-pushup", name: "와이드 푸시업", category: "chest", equipment: "맨몸", poseId: "pushup", isCardio: false, defaultSets: 3, defaultReps: "최대한" },
  { id: "cable-crossover", name: "케이블 크로스오버", category: "chest", equipment: "케이블", poseId: "cable-cross", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "low-cable-fly", name: "로우 케이블 플라이", category: "chest", equipment: "케이블", poseId: "cable-cross", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "chest-dip", name: "딥스 (가슴 집중)", category: "chest", equipment: "맨몸", poseId: "dip", isCardio: false, defaultSets: 3, defaultReps: "10-12" },

  // 등 (15)
  { id: "deadlift", name: "데드리프트", category: "back", equipment: "바벨", poseId: "deadlift", isCardio: false, defaultSets: 4, defaultReps: "5-6" },
  { id: "romanian-deadlift", name: "루마니안 데드리프트", category: "back", equipment: "바벨", poseId: "deadlift", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "good-morning", name: "굿모닝", category: "back", equipment: "바벨", poseId: "deadlift", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "back-extension", name: "백 익스텐션", category: "back", equipment: "머신", poseId: "deadlift", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "pullup", name: "풀업", category: "back", equipment: "맨몸", poseId: "pullup", isCardio: false, defaultSets: 4, defaultReps: "최대한" },
  { id: "chinup", name: "친업 (언더그립)", category: "back", equipment: "맨몸", poseId: "pullup", isCardio: false, defaultSets: 4, defaultReps: "최대한" },
  { id: "lat-pulldown", name: "랫풀다운", category: "back", equipment: "머신", poseId: "lat-pulldown", isCardio: false, defaultSets: 4, defaultReps: "10-12" },
  { id: "behind-neck-pulldown", name: "비하인드 넥 랫풀다운", category: "back", equipment: "머신", poseId: "lat-pulldown", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "straight-arm-pulldown", name: "스트레이트암 풀다운", category: "back", equipment: "케이블", poseId: "lat-pulldown", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "barbell-row", name: "바벨 로우", category: "back", equipment: "바벨", poseId: "row-bent", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "pendlay-row", name: "펜들레이 로우", category: "back", equipment: "바벨", poseId: "row-bent", isCardio: false, defaultSets: 4, defaultReps: "6-8" },
  { id: "t-bar-row", name: "티바 로우", category: "back", equipment: "바벨", poseId: "row-bent", isCardio: false, defaultSets: 3, defaultReps: "8-10" },
  { id: "one-arm-row", name: "원암 덤벨 로우", category: "back", equipment: "덤벨", poseId: "row-bent", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "seated-cable-row", name: "시티드 케이블 로우", category: "back", equipment: "케이블", poseId: "row-seated", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "machine-row", name: "머신 로우", category: "back", equipment: "머신", poseId: "row-seated", isCardio: false, defaultSets: 3, defaultReps: "10-12" },

  // 어깨 (15)
  { id: "overhead-press", name: "오버헤드 프레스", category: "shoulders", equipment: "바벨", poseId: "overhead-press", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "dumbbell-shoulder-press", name: "덤벨 숄더프레스", category: "shoulders", equipment: "덤벨", poseId: "overhead-press", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "arnold-press", name: "아놀드 프레스", category: "shoulders", equipment: "덤벨", poseId: "overhead-press", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "machine-shoulder-press", name: "머신 숄더프레스", category: "shoulders", equipment: "머신", poseId: "overhead-press", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "cable-shoulder-press", name: "케이블 숄더 프레스", category: "shoulders", equipment: "케이블", poseId: "overhead-press", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "lateral-raise", name: "사이드 레터럴 레이즈", category: "shoulders", equipment: "덤벨", poseId: "lateral-raise", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "cable-lateral-raise", name: "케이블 레터럴 레이즈", category: "shoulders", equipment: "케이블", poseId: "lateral-raise", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "front-raise", name: "프론트 레이즈", category: "shoulders", equipment: "덤벨", poseId: "front-raise", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "plate-front-raise", name: "플레이트 프론트 레이즈", category: "shoulders", equipment: "원판", poseId: "front-raise", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "upright-row", name: "업라이트 로우", category: "shoulders", equipment: "바벨", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "face-pull", name: "페이스 풀", category: "shoulders", equipment: "케이블", poseId: "face-pull", isCardio: false, defaultSets: 3, defaultReps: "15-20" },
  { id: "rear-delt-fly", name: "리어 델트 플라이", category: "shoulders", equipment: "덤벨", poseId: "rear-delt-fly", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "reverse-pec-deck", name: "펙덱 리버스 플라이 (머신)", category: "shoulders", equipment: "머신", poseId: "rear-delt-fly", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "shrug", name: "슈러그", category: "shoulders", equipment: "덤벨", poseId: "shrug", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "barbell-shrug", name: "바벨 슈러그", category: "shoulders", equipment: "바벨", poseId: "shrug", isCardio: false, defaultSets: 3, defaultReps: "12-15" },

  // 팔 (15)
  { id: "barbell-curl", name: "바벨 컬", category: "arms", equipment: "바벨", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "ez-bar-curl", name: "EZ바 컬", category: "arms", equipment: "바벨", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "dumbbell-curl", name: "덤벨 컬", category: "arms", equipment: "덤벨", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "hammer-curl", name: "해머 컬", category: "arms", equipment: "덤벨", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "concentration-curl", name: "컨센트레이션 컬", category: "arms", equipment: "덤벨", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "preacher-curl", name: "프리처 컬", category: "arms", equipment: "바벨", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "cable-curl", name: "케이블 컬", category: "arms", equipment: "케이블", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "reverse-curl", name: "리버스 컬", category: "arms", equipment: "바벨", poseId: "curl", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "triceps-pushdown", name: "트라이셉스 푸시다운", category: "arms", equipment: "케이블", poseId: "pushdown", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "rope-pushdown", name: "로프 푸시다운", category: "arms", equipment: "케이블", poseId: "pushdown", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "triceps-kickback", name: "트라이셉스 킥백", category: "arms", equipment: "덤벨", poseId: "pushdown", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "skull-crusher", name: "라잉 트라이셉스 익스텐션", category: "arms", equipment: "바벨", poseId: "skull-crusher", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "overhead-triceps-extension", name: "오버헤드 트라이셉스 익스텐션", category: "arms", equipment: "덤벨", poseId: "skull-crusher", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "close-grip-bench-press", name: "클로즈그립 벤치프레스", category: "arms", equipment: "바벨", poseId: "bench-press", isCardio: false, defaultSets: 3, defaultReps: "8-10" },
  { id: "bench-dip", name: "벤치 딥스 (삼두 집중)", category: "arms", equipment: "맨몸", poseId: "dip", isCardio: false, defaultSets: 3, defaultReps: "12-15" },

  // 하체 (15)
  { id: "squat", name: "스쿼트", category: "legs", equipment: "바벨", poseId: "squat", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "front-squat", name: "프론트 스쿼트", category: "legs", equipment: "바벨", poseId: "squat", isCardio: false, defaultSets: 4, defaultReps: "6-8" },
  { id: "smith-squat", name: "스미스 머신 스쿼트", category: "legs", equipment: "머신", poseId: "squat", isCardio: false, defaultSets: 4, defaultReps: "8-10" },
  { id: "hack-squat", name: "핵 스쿼트", category: "legs", equipment: "머신", poseId: "squat", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "leg-press", name: "레그 프레스", category: "legs", equipment: "머신", poseId: "leg-press", isCardio: false, defaultSets: 4, defaultReps: "10-12" },
  { id: "lunge", name: "런지", category: "legs", equipment: "덤벨", poseId: "lunge", isCardio: false, defaultSets: 3, defaultReps: "10-12 (각 다리)" },
  { id: "walking-lunge", name: "워킹 런지", category: "legs", equipment: "덤벨", poseId: "lunge", isCardio: false, defaultSets: 3, defaultReps: "12-14 (각 다리)" },
  { id: "bulgarian-split-squat", name: "불가리안 스플릿 스쿼트", category: "legs", equipment: "덤벨", poseId: "lunge", isCardio: false, defaultSets: 3, defaultReps: "10-12 (각 다리)" },
  { id: "leg-extension", name: "레그 익스텐션", category: "legs", equipment: "머신", poseId: "leg-extension", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "leg-curl", name: "레그 컬", category: "legs", equipment: "머신", poseId: "leg-curl", isCardio: false, defaultSets: 3, defaultReps: "12-15" },
  { id: "stiff-leg-deadlift", name: "스티프 레그 데드리프트", category: "legs", equipment: "바벨", poseId: "deadlift", isCardio: false, defaultSets: 3, defaultReps: "10-12" },
  { id: "hip-thrust", name: "힙 쓰러스트", category: "legs", equipment: "바벨", poseId: "leg-curl", isCardio: false, defaultSets: 4, defaultReps: "10-12" },
  { id: "glute-bridge", name: "글루트 브릿지", category: "legs", equipment: "맨몸", poseId: "leg-curl", isCardio: false, defaultSets: 3, defaultReps: "15-20" },
  { id: "calf-raise", name: "카프 레이즈", category: "legs", equipment: "맨몸/머신", poseId: "calf-raise", isCardio: false, defaultSets: 4, defaultReps: "15-20" },
  { id: "seated-calf-raise", name: "시티드 카프 레이즈", category: "legs", equipment: "머신", poseId: "calf-raise", isCardio: false, defaultSets: 3, defaultReps: "15-20" },

  // 유산소
  { id: "treadmill-run", name: "러닝머신", category: "cardio", equipment: "유산소 머신", poseId: "run", isCardio: true, defaultDurationMin: 20, met: 8.3 },
  { id: "cycling", name: "사이클", category: "cardio", equipment: "유산소 머신", poseId: "cycle", isCardio: true, defaultDurationMin: 20, met: 7.5 },
  { id: "rowing-machine", name: "로잉머신", category: "cardio", equipment: "유산소 머신", poseId: "row-machine", isCardio: true, defaultDurationMin: 15, met: 7.0 },
  { id: "jump-rope", name: "줄넘기", category: "cardio", equipment: "맨몸", poseId: "jump-rope", isCardio: true, defaultDurationMin: 10, met: 11.0 },
  { id: "stair-climb", name: "스텝밀 / 계단 오르기", category: "cardio", equipment: "유산소 머신", poseId: "stairs", isCardio: true, defaultDurationMin: 15, met: 8.8 },
  { id: "elliptical", name: "일립티컬", category: "cardio", equipment: "유산소 머신", poseId: "elliptical", isCardio: true, defaultDurationMin: 20, met: 5.0 },
];

export const CATEGORIES: MuscleCategory[] = ["chest", "back", "shoulders", "arms", "legs", "cardio"];

export function exercisesByCategory(category: MuscleCategory): WorkoutExerciseDef[] {
  return WORKOUT_EXERCISES.filter((e) => e.category === category);
}

export function getWorkoutExercise(id: string): WorkoutExerciseDef | undefined {
  return WORKOUT_EXERCISES.find((e) => e.id === id);
}
