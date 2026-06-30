import { Goal } from "./types";

export interface FoodItem {
  name: string;
  kcal: string;
  note: string;
}

export interface FoodCategory {
  id: string;
  label: string;
  icon: string;
  items: FoodItem[];
}

export const FOOD_CATEGORIES: FoodCategory[] = [
  {
    id: "protein",
    label: "고단백",
    icon: "🍗",
    items: [
      { name: "닭가슴살", kcal: "100g당 110kcal", note: "근손실 방지의 기본" },
      { name: "달걀(흰자 위주)", kcal: "1개 70kcal", note: "완전 단백질" },
      { name: "그릭요거트", kcal: "100g당 60kcal", note: "단백질 + 유산균" },
      { name: "두부", kcal: "100g당 80kcal", note: "식물성 단백질" },
      { name: "흰살 생선", kcal: "100g당 100kcal", note: "지방 적고 소화 잘 됨" },
      { name: "연어", kcal: "100g당 200kcal", note: "오메가-3까지 보충" },
    ],
  },
  {
    id: "carb",
    label: "복합 탄수화물",
    icon: "🍚",
    items: [
      { name: "현미밥", kcal: "1공기 300kcal", note: "혈당 천천히 올림" },
      { name: "고구마", kcal: "100g당 130kcal", note: "포만감 좋은 간식" },
      { name: "귀리(오트밀)", kcal: "50g당 190kcal", note: "식이섬유 풍부" },
      { name: "통밀빵", kcal: "1쪽 80kcal", note: "흰 빵 대체" },
      { name: "현미국수", kcal: "1인분 250kcal", note: "면 요리 대체" },
    ],
  },
  {
    id: "fat",
    label: "건강한 지방",
    icon: "🥑",
    items: [
      { name: "아보카도", kcal: "1/2개 120kcal", note: "불포화지방산" },
      { name: "아몬드/견과류", kcal: "한 줌 160kcal", note: "간식 대체" },
      { name: "올리브유", kcal: "1큰술 120kcal", note: "조리용 기름 대체" },
      { name: "땅콩버터(무가당)", kcal: "1큰술 95kcal", note: "단백질도 함께" },
    ],
  },
  {
    id: "veggie",
    label: "채소 & 저칼로리",
    icon: "🥦",
    items: [
      { name: "브로콜리", kcal: "100g당 35kcal", note: "비타민C 풍부" },
      { name: "시금치", kcal: "100g당 23kcal", note: "철분 보충" },
      { name: "양배추", kcal: "100g당 25kcal", note: "포만감 + 저칼로리" },
      { name: "오이/토마토", kcal: "100g당 15~20kcal", note: "간식 대체" },
      { name: "버섯류", kcal: "100g당 20kcal", note: "감칠맛 + 저칼로리" },
    ],
  },
];

const GOAL_TIPS: Record<Goal, string> = {
  lose: "체중 감량 중에는 고단백 + 채소 위주로 포만감을 챙기고, 탄수화물은 활동량에 맞춰 적당히 섭취하세요.",
  maintain: "현재 체중을 유지하려면 단백질·탄수화물·지방을 균형 있게, 정해진 칼로리 안에서 다양하게 드세요.",
  gain: "체중 증량 중에는 복합 탄수화물과 건강한 지방을 충분히 더해 칼로리 잉여를 만드는 게 핵심이에요.",
};

export function goalTip(goal: Goal): string {
  return GOAL_TIPS[goal];
}
