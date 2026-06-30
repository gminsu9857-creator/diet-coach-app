import { Suspense } from "react";
import LogContent from "./LogContent";

export default function LogPage() {
  return (
    <Suspense fallback={<div className="px-4 py-10 text-center text-muted">불러오는 중...</div>}>
      <LogContent />
    </Suspense>
  );
}
