"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ProfileStorage } from "@/lib/storage";

export default function Home() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const profile = ProfileStorage.get();
    if (profile) {
      router.replace("/dashboard");
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage check on mount
      setChecked(true);
    }
  }, [router]);

  if (!checked) return null;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-3xl flex-col items-center justify-center gap-8 px-6 py-16 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary text-4xl text-white shadow-lg shadow-primary/30">
        🥗
      </div>
      <div className="space-y-3">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
          FitCoach <span className="text-primary">AI</span>
        </h1>
        <p className="text-lg text-muted">
          체중, 체지방률 같은 인바디 데이터를 입력하면
          <br className="hidden sm:block" />
          하루 권장 칼로리와 운동별 소모 칼로리를 계산하고,
          <br className="hidden sm:block" />
          AI 코치가 옆에서 다이어트를 함께 코칭해드려요.
        </p>
      </div>
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { icon: "📊", title: "맞춤 칼로리 계산", desc: "BMR · TDEE 기반 정확한 목표 설정" },
          { icon: "🏃", title: "운동 칼로리 트래킹", desc: "운동 종류별 소모 칼로리 자동 계산" },
          { icon: "🤖", title: "AI 다이어트 코치", desc: "내 데이터를 아는 1:1 맞춤 코칭" },
        ].map((f) => (
          <div key={f.title} className="rounded-2xl border border-border bg-card p-5 text-left shadow-sm">
            <div className="mb-2 text-2xl">{f.icon}</div>
            <div className="font-semibold">{f.title}</div>
            <div className="mt-1 text-sm text-muted">{f.desc}</div>
          </div>
        ))}
      </div>
      <Link
        href="/profile"
        className="rounded-full bg-primary px-8 py-3 text-base font-semibold text-white shadow-lg shadow-primary/30 transition hover:bg-primary-dark"
      >
        내 정보 입력하고 시작하기 →
      </Link>
      <p className="text-xs text-muted">모든 데이터는 이 브라우저에만 저장되며 서버로 전송되지 않습니다.</p>
    </div>
  );
}
