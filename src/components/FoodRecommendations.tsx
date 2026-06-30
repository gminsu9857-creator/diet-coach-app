"use client";

import { useState } from "react";
import { FOOD_CATEGORIES, goalTip } from "@/lib/foodRecommendations";
import { Goal } from "@/lib/types";

export default function FoodRecommendations({ goal }: { goal: Goal }) {
  const [activeId, setActiveId] = useState(FOOD_CATEGORIES[0].id);
  const active = FOOD_CATEGORIES.find((c) => c.id === activeId) ?? FOOD_CATEGORIES[0];

  return (
    <section className="rounded-xl border border-border bg-card p-3.5 shadow-sm sm:rounded-2xl sm:p-5">
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-sm font-semibold sm:text-base">🥗 건강한 추천 식단</h2>
      </div>
      <p className="mb-3 text-[11px] leading-relaxed text-muted sm:text-xs">{goalTip(goal)}</p>

      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-0.5">
        {FOOD_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveId(c.id)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition ${
              activeId === c.id
                ? "bg-primary text-white"
                : "border border-border bg-background text-muted hover:bg-border/40"
            }`}
          >
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {active.items.map((item) => (
          <div key={item.name} className="rounded-lg border border-border bg-background px-2.5 py-2">
            <div className="text-xs font-semibold sm:text-sm">{item.name}</div>
            <div className="mt-0.5 text-[10px] text-primary sm:text-[11px]">{item.kcal}</div>
            <div className="mt-0.5 text-[10px] text-muted sm:text-[11px]">{item.note}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
