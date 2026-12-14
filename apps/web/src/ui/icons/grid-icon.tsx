const FRAME =
  "M3 1.5h14A1.5 1.5 0 0 1 18.5 3v14a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 17V3A1.5 1.5 0 0 1 3 1.5Zm.25 1.75v13.5h13.5V3.25H3.25Z";

export function GridIcon() {
  return (
    <svg viewBox="0 0 20 20" width="100%" height="100%" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d={FRAME} />
      <rect x="7" y="3.25" width="1.5" height="13.5" />
      <rect x="11.5" y="3.25" width="1.5" height="13.5" />
      <rect x="3.25" y="7" width="13.5" height="1.5" />
      <rect x="3.25" y="11.5" width="13.5" height="1.5" />
    </svg>
  );
}
