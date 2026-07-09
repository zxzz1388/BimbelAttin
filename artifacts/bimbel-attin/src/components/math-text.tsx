import { MathJax } from "better-react-mathjax";

export function MathText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  return (
    <MathJax inline dynamic className={className}>
      {text}
    </MathJax>
  );
}
