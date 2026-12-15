export function UndoIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="100%"
      height="100%"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 3.75 3.5 7.25 7 10.75" />
      <path d="M3.5 7.25h8.5a4.5 4.5 0 0 1 0 9H8.5" />
    </svg>
  );
}

export function RedoIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="100%"
      height="100%"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g transform="matrix(-1 0 0 1 20 0)">
        <path d="M7 3.75 3.5 7.25 7 10.75" />
        <path d="M3.5 7.25h8.5a4.5 4.5 0 0 1 0 9H8.5" />
      </g>
    </svg>
  );
}
