"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Markdown({ children }: { children: string }) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-bold prose-h1:text-lg prose-h2:text-base prose-h2:mt-5 prose-h3:text-sm prose-p:leading-relaxed prose-li:my-0.5 prose-strong:text-primary-dark dark:prose-strong:text-primary prose-hr:my-4">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
