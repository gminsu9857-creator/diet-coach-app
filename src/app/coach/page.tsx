"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useProfile } from "@/lib/useProfile";
import { calcCalorieTarget } from "@/lib/calc";
import { ChatStorage, ExerciseLogStorage, MealLogStorage, genId, todayISO } from "@/lib/storage";
import { ChatMessage } from "@/lib/types";

const SUGGESTIONS = [
  "오늘 저녁 뭐 먹으면 좋을까?",
  "오늘 운동 추천해줘",
  "정체기가 왔어, 어떻게 해야 해?",
  "치킨 먹어도 될까?",
];

export default function CoachPage() {
  const profile = useProfile();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration on mount
    setMessages(ChatStorage.getAll());
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || !profile || loading) return;

    const userMsg: ChatMessage = {
      id: genId(),
      role: "user",
      content: text.trim(),
      createdAt: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    ChatStorage.set(nextMessages);
    setInput("");
    setLoading(true);

    const target = calcCalorieTarget(profile);
    const today = todayISO();
    const todayMeals = MealLogStorage.getByDate(today);
    const todayExercises = ExerciseLogStorage.getByDate(today);

    const assistantMsg: ChatMessage = {
      id: genId(),
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };
    setMessages([...nextMessages, assistantMsg]);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          context: {
            profile,
            target,
            todaySummary: {
              caloriesEaten: todayMeals.reduce((s, m) => s + m.calories, 0),
              caloriesBurned: todayExercises.reduce((s, e) => s + e.caloriesBurned, 0),
              meals: todayMeals.map((m) => m.name),
              exercises: todayExercises.map((e) => `${e.exerciseName} ${e.durationMin}분`),
            },
          },
        }),
      });

      if (!res.ok || !res.body) {
        const errBody = await res.json().catch(() => ({ error: "응답을 받을 수 없습니다." }));
        throw new Error(errBody.error ?? "오류가 발생했습니다.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      const accumulatedRef = { text: "" };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulatedRef.text += decoder.decode(value, { stream: true });
        const snapshot = accumulatedRef.text;
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = { ...updated[updated.length - 1], content: snapshot };
          return updated;
        });
      }

      setMessages((prev) => {
        const final = [...prev];
        final[final.length - 1] = { ...final[final.length - 1], content: accumulatedRef.text };
        ChatStorage.set(final);
        return final;
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "오류가 발생했습니다.";
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { ...updated[updated.length - 1], content: `⚠️ ${message}` };
        ChatStorage.set(updated);
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  if (profile === undefined || profile === null) {
    return <div className="px-4 py-10 text-center text-muted">불러오는 중...</div>;
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-2xl flex-col px-4 py-4">
      <div className="mb-3">
        <h1 className="text-xl font-bold">🤖 AI 다이어트 코치</h1>
        <p className="text-xs text-muted">{profile.name}님의 데이터를 바탕으로 답변해드려요.</p>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-border bg-card p-4">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <div className="text-3xl">💬</div>
            <p className="text-sm text-muted">무엇이든 편하게 물어보세요!</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-border px-3 py-1.5 text-xs hover:bg-border/40"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
                m.role === "user"
                  ? "bg-primary text-white"
                  : "border border-border bg-background"
              }`}
            >
              {m.content || (loading && m.role === "assistant" ? "…" : "")}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
        <input
          className="input flex-1"
          placeholder="메시지를 입력하세요..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          전송
        </button>
      </form>
    </div>
  );
}
