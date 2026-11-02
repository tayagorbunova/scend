const CRACK_GAP = 1.5;
const CRACK_TILT = 5;

export function CrackedPictureIcon() {
  return (
    <svg
      viewBox="-1 -1 22 22"
      width="100%"
      height="100%"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      overflow="visible"
      aria-hidden="true"
    >
      <g transform={`translate(${-CRACK_GAP / 2} 0) rotate(${-CRACK_TILT} 8.5 18.25)`}>
        <path d="M9.5 1.75H5.75a4 4 0 0 0-4 4v8.5a4 4 0 0 0 4 4H8.5L10 12.5 7.75 8Z" />
        <circle cx="5.5" cy="6" r="1.5" fill="currentColor" stroke="none" />
        <path d="M1.75 14.75 5.25 11.25 9.6 14" />
      </g>
      <g transform={`translate(${CRACK_GAP / 2} -0.5) rotate(${CRACK_TILT} 11 18.25)`}>
        <path d="M12 1.75h2.25a4 4 0 0 1 4 4v8.5a4 4 0 0 1-4 4H11l1.5-5.75L10.25 8Z" />
        <path d="M12.1 14 14.75 10.5 18.25 13.75" />
      </g>
    </svg>
  );
}
