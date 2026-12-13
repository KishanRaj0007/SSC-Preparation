import ReactMarkdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

/** Markdown + KaTeX renderer (works in server and client components). */
export function Md({ children, className }: { children?: string | null; className?: string }) {
  if (!children) return null;
  return (
    <div className={`prose-ssc ${className ?? ""}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
