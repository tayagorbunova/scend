const DOT_ROWS = [3, 8, 13];

export function GripIcon() {
  return (
    <svg viewBox="0 0 10 16" width="100%" height="100%" fill="currentColor" aria-hidden="true">
      {DOT_ROWS.map((y) => (
        <g key={y}>
          <circle cx="2.5" cy={y} r="1.25" />
          <circle cx="7.5" cy={y} r="1.25" />
        </g>
      ))}
    </svg>
  );
}
