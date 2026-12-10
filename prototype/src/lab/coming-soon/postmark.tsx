import { useId } from "react";

const RING_TEXT = "COMING SOON · SCEND · COMING SOON · SCEND · ";

export function Postmark({ className }: { className?: string }) {
  const ringId = useId();

  return (
    <svg className={className} viewBox="0 0 260 120" aria-hidden="true">
      <path id={ringId} d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" fill="none" />
      <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text fontFamily="var(--font-family-mono)" fontSize="9.5" fill="currentColor">
        <textPath href={`#${ringId}`} textLength="272" lengthAdjust="spacing">{RING_TEXT}</textPath>
      </text>
      <text
        x="60"
        y="64"
        textAnchor="middle"
        fontFamily="var(--font-family-mono)"
        fontSize="12"
        letterSpacing="1"
        fill="currentColor"
      >
        2026
      </text>
      {[34, 50, 66, 82].map((y) => (
        <path
          key={y}
          d={`M122 ${y} q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
}
