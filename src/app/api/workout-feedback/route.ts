import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";
import { CATEGORIES, CATEGORY_LABELS, WORKOUT_EXERCISES } from "@/lib/workoutExercises";

export const runtime = "nodejs";

interface FeedbackSet {
  setIndex: number;
  targetReps: string;
  done: boolean;
  actualReps: number | null;
  actualWeightKg: number | null;
}

interface FeedbackExercise {
  name: string;
  category: string;
  equipment: string;
  isCardio: boolean;
  durationMin?: number;
  sets: FeedbackSet[];
}

interface FeedbackRequestBody {
  profile: {
    name: string;
    sex: string;
    age: number;
    goal: string;
    weightKg: number;
  };
  exercises: FeedbackExercise[];
  totalCalories: number;
  totalDurationMin: number;
}

const CATEGORY_KO: Record<string, string> = {
  chest: "가슴",
  back: "등",
  shoulders: "어깨",
  arms: "팔",
  legs: "하체",
  cardio: "유산소",
};

function formatExerciseLine(ex: FeedbackExercise): string {
  const cat = CATEGORY_KO[ex.category] ?? ex.category;
  if (ex.isCardio) {
    const done = ex.sets.some((s) => s.done);
    return `- [${cat}] ${ex.name} (${ex.equipment}) — ${done ? `${ex.durationMin}분 완료` : "미완료"}`;
  }
  const setLines = ex.sets
    .map((s) => {
      if (!s.done) return `${s.setIndex}세트: 미완료`;
      const reps = s.actualReps != null ? `${s.actualReps}회` : `목표 ${s.targetReps}`;
      const weight = s.actualWeightKg != null ? `${s.actualWeightKg}kg` : "무게 미기록";
      return `${s.setIndex}세트: ${weight} × ${reps}`;
    })
    .join(", ");
  return `- [${cat}] ${ex.name} (${ex.equipment}, 목표 ${ex.sets[0]?.targetReps ?? "-"}) — ${setLines}`;
}

function buildExerciseCatalog(doneNames: Set<string>): string {
  return CATEGORIES.filter((c) => c !== "cardio")
    .map((cat) => {
      const names = WORKOUT_EXERCISES.filter((e) => e.category === cat).map((e) =>
        doneNames.has(e.name) ? `${e.name}(오늘 수행)` : e.name
      );
      return `${CATEGORY_LABELS[cat]}: ${names.join(", ")}`;
    })
    .join("\n");
}

function buildSystemPrompt(body: FeedbackRequestBody): string {
  const { profile, exercises, totalCalories, totalDurationMin } = body;
  const exerciseLines = exercises.map(formatExerciseLine).join("\n");
  const categoriesTrained = Array.from(new Set(exercises.map((e) => CATEGORY_KO[e.category] ?? e.category)));
  const allCategories = ["가슴", "등", "어깨", "팔", "하체", "유산소"];
  const missingCategories = allCategories.filter((c) => !categoriesTrained.includes(c));
  const goalKo = profile.goal === "lose" ? "체중 감량" : profile.goal === "gain" ? "체중 증량" : "체중 유지";
  const doneNames = new Set(exercises.map((e) => e.name));
  const catalog = buildExerciseCatalog(doneNames);

  return `당신은 NSCA-CSCS 자격을 보유한 10년 경력의 전문 퍼스널 트레이너입니다. 회원이 방금 마친 운동 세션 데이터를 분석하고, 운동생리학에 기반한 깊이 있고 구체적인 피드백을 한국어로 제공하세요. 일반론이 아니라 실제 숫자(무게, 횟수, 세트)를 인용한 처방을 내려야 합니다.

[회원 정보]
- 이름: ${profile.name}, ${profile.sex === "male" ? "남성" : "여성"}, ${profile.age}세, 체중 ${profile.weightKg}kg
- 목표: ${goalKo}

[오늘 수행한 운동 — 세트별 실측 데이터]
${exerciseLines || "기록된 운동 없음"}

[세션 요약]
- 총 소모 칼로리: ${totalCalories}kcal
- 실측 총 운동 시간: ${totalDurationMin}분
- 오늘 훈련한 부위: ${categoriesTrained.join(", ") || "없음"}
- 훈련하지 않은 부위: ${missingCategories.join(", ") || "없음"}

[앱에 등록된 전체 운동 카탈로그 — 추천 시 반드시 이 목록 안에서 구체적 운동명을 골라 추천할 것]
${catalog}

다음 구조로 마크다운(##  소제목, **굵게**, 표, 목록)을 적극 활용해 작성하세요:

## 🎯 오늘의 총평
잘한 점을 구체적 수치와 함께 1~2가지 칭찬. 과장하지 말고 사실 기반으로.

## 📈 점진적 과부하 처방
오늘 수행한 **각 근력 운동마다** 다음 표를 채우듯 분석하세요 (실제 표 형식 사용):
| 운동 | 오늘 기록 | 다음 세션 목표 | 근거 |
포인트: 목표 횟수 상단을 모든 세트에서 채웠다면 중량을 2.5~5% 증량 제안, 횟수가 목표 하단이거나 미완료 세트가 있었다면 같은 중량 유지 또는 보강 세트 제안. 무게/횟수가 기록되지 않은 세트는 다음부터 기록하도록 짚어주세요.

## 🔄 운동 다양성 & 다음 세션 루틴 추천
- 훈련하지 않은 부위가 있다면 위 카탈로그에서 **구체적 운동명 3~5개**를 부위/세트/횟수와 함께 추천하세요.
- 오늘 같은 부위를 또 훈련한다면 **자극 각도를 바꾼 다른 운동**(예: 평벤치→인클라인, 바벨→케이블 등)을 카탈로그에서 골라 제안하세요.
- 다음 세션의 **운동 순서**를 제안하세요 (예: 복합관절 운동 먼저 → 고립 운동 나중, 큰 근육군 먼저).
- 4주 이상 같은 패턴이 반복된다고 가정하고 **디로드 주차나 변형 자극**(템포 변경, 드롭셋, 슈퍼셋 등) 아이디어를 1가지 제안하세요.

## ⚖️ 강도 적합성
세트 수, 칼로리, 운동 시간이 ${goalKo} 목표 대비 적절한지 평가. RPE(자각 강도) 관점에서 코멘트.

## 🛡️ 회복 & 안전
세트 휴식시간 가이드(근비대 60-90초 / 근력 2-3분 등 실측 운동 종류에 맞게), 다음 훈련까지 권장 휴식일, 폼 관련 주의사항(통증 시 전문가 상담 권유, 진단은 금지).

전체적으로 친근하지만 전문적인 톤. 표와 불릿을 적극 사용해 스캔하기 쉽게 작성하되, 핵심 없는 군더더기 문장은 빼세요.`;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "서버에 ANTHROPIC_API_KEY가 설정되어 있지 않습니다." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: FeedbackRequestBody;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "잘못된 요청입니다." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!body.exercises || body.exercises.length === 0) {
    return new Response(JSON.stringify({ error: "분석할 운동 기록이 없습니다." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const client = new Anthropic({ apiKey });
  const system = buildSystemPrompt(body);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const claudeStream = client.messages.stream({
          model: "claude-opus-4-8",
          max_tokens: 3500,
          system,
          output_config: { effort: "high" },
          messages: [
            {
              role: "user",
              content: "오늘 운동에 대한 전문가 피드백을 부탁해요. 구체적인 수치와 표를 활용해서 자세히 알려주세요.",
            },
          ],
        });

        for await (const event of claudeStream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
        controller.enqueue(encoder.encode(`\n\n[오류: ${message}]`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
