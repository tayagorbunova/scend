// Drawn at its 7rem size, with dashes spread evenly by pathLength. Each side runs from the middle of one rounded
// corner to the next and starts and ends on half a dash, so every corner is wrapped by one whole dash.
const DASH_LENGTH = 0.9;
const DASH_PERIOD = 2;
const DASH_PATTERN = `${DASH_LENGTH} ${DASH_PERIOD - DASH_LENGTH}`;
const OUTLINE_SIDES = [
  { d: "M1.629 1.629 A3 3 0 0 1 3.75 0.75 H108.25 A3 3 0 0 1 110.371 1.629", dashes: 17 },
  { d: "M110.371 1.629 A3 3 0 0 1 111.25 3.75 V73.25 A3 3 0 0 1 110.371 75.371", dashes: 11 },
  { d: "M110.371 75.371 A3 3 0 0 1 108.25 76.25 H3.75 A3 3 0 0 1 1.629 75.371", dashes: 17 },
  { d: "M1.629 75.371 A3 3 0 0 1 0.75 73.25 V3.75 A3 3 0 0 1 1.629 1.629", dashes: 11 },
];
// The real envelope's flaps scaled to 112 × 77, each line starting and ending on a whole dash just inside its corner.
// The bottom flap's edges are the real ones up to where they pass under the top flap, which hides the rest.
const FLAPS = [
  { d: "M5 6.3 L32.7 41.1 C40.1 47.6 71.9 47.6 79.3 41.1 L107 6.3", dashes: 22 },
  { d: "M3.9 70 L23.6 34.8", dashes: 6 },
  { d: "M108.1 70 L88.4 34.8", dashes: 6 },
];

function NewFolderDrawing() {
  return (
    <span className="cf-new-frame cf-frame" aria-hidden="true">
      <svg className="cf-new-drawing" viewBox="0 0 112 77">
        {OUTLINE_SIDES.map((side) => (
          <path
            key={side.d}
            d={side.d}
            pathLength={side.dashes * DASH_PERIOD}
            strokeDasharray={DASH_PATTERN}
            strokeDashoffset={DASH_LENGTH / 2}
          />
        ))}
        {FLAPS.map((flap) => (
          <path
            key={flap.d}
            d={flap.d}
            pathLength={flap.dashes * DASH_PERIOD + DASH_LENGTH}
            strokeDasharray={DASH_PATTERN}
          />
        ))}
      </svg>
    </span>
  );
}

export function NewFolder({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="cf-new">
      <button type="button" className="cf-button" onClick={onAdd}>
        <NewFolderDrawing />
        <span className="cf-label">New folder</span>
      </button>
    </div>
  );
}
