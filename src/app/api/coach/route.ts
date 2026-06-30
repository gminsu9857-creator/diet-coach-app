import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

interface CoachRequestBody {
  messages: { role: "user" | "assistant"; content: string }[];
  context: {
    profile: {
      name: string;
      sex: string;
      age: number;
      heightCm: number;
      weightKg: number;
      bodyFatPct: number | null;
      goalWeightKg: number;
      activityLevel: string;
      goal: string;
      weeklyPaceKg: number;
    };
    target: {
      bmr: number;
      tdee: number;
      dailyCalorieTarget: number;
      proteinG: number;
      fatG: number;
      carbsG: number;
    };
    todaySummary: {
      caloriesEaten: number;
      caloriesBurned: number;
      meals: string[];
      exercises: string[];
    };
  };
}

function buildSystemPrompt(ctx: CoachRequestBody["context"]): string {
  const { profile, target, todaySummary } = ctx;
  return `당신은 친절하고 전문적인 다이어트 AI 코치입니다. 사용자의 실제 신체 데이터와 오늘의 기록을 바탕으로 구체적이고 실행 가능한 조언을 한국어로 제공하세요.

[사용자 프로필]
- 이름: ${profile.name}
- 성별: ${profile.sex === "male" ? "남성" : "여성"}, 나이: ${profile.age}세
- 키: ${profile.heightCm}cm, 현재 체중: ${profile.weightKg}kg${
    profile.bodyFatPct != null ? `, 체지방률: ${profile.bodyFatPct}%` : ""
  }
- 목표: ${profile.goal === "lose" ? "체중 감량" : profile.goal === "gain" ? "체중 증량" : "체중 유지"}, 목표 체중: ${profile.goalWeightKg}kg
- 주간 목표 변화량: ${profile.weeklyPaceKg}kg/주
- 활동 수준: ${profile.activityLevel}

[계산된 목표]
- 기초대사량(BMR): ${target.bmr}kcal
- 활동대사량(TDEE): ${target.tdee}kcal
- 하루 권장 섭취 칼로리: ${target.dailyCalorieTarget}kcal
- 권장 탄수화물: ${target.carbsG}g, 단백질: ${target.proteinG}g, 지방: ${target.fatG}g

[오늘 기록]
- 섭취 칼로리: ${todaySummary.caloriesEaten}kcal (${todaySummary.meals.length > 0 ? todaySummary.meals.join(", ") : "기록 없음"})
- 운동 소모 칼로리: ${todaySummary.caloriesBurned}kcal (${todaySummary.exercises.length > 0 ? todaySummary.exercises.join(", ") : "기록 없음"})

지침:
- 사용자의 실제 숫자를 적극적으로 인용하며 답변하세요 (예: "오늘 ${target.dailyCalorieTarget}kcal 중 ${todaySummary.caloriesEaten}kcal를 드셨으니...")
- 식단 추천 시 한국에서 쉽게 구할 수 있는 음식 위주로 추천하세요.
- 운동 추천 시 소요 시간과 예상 소모 칼로리를 함께 언급하세요.
- 의학적 진단이나 처방은 하지 말고, 필요시 전문가 상담을 권하세요.
- 답변은 간결하게, 핵심 위주로 작성하세요. 불필요한 서론은 생략하세요.`;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error:
          "서버에 ANTHROPIC_API_KEY가 설정되어 있지 않습니다. .env.local 파일에 키를 추가해주세요.",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let body: CoachRequestBody;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: "잘못된 요청입니다." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!body.messages || body.messages.length === 0) {
    return new Response(JSON.stringify({ error: "메시지가 필요합니다." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const client = new Anthropic({ apiKey });
  const system = buildSystemPrompt(body.context);

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const claudeStream = client.messages.stream({
          model: "claude-opus-4-8",
          max_tokens: 2048,
          system,
          messages: body.messages.map((m) => ({ role: m.role, content: m.content })),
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
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
