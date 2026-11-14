const WIDTH = 32;
const HEIGHT = 12;
const MID = HEIGHT / 2;
const WAVES = 3;
const AMPLITUDE = 5;

function wavePath() {
  const half = WIDTH / (WAVES * 2);
  let path = `M0 ${MID}`;

  for (let index = 0; index < WAVES * 2; index += 1) {
    const peak = index % 2 === 0 ? MID - AMPLITUDE : MID + AMPLITUDE;

    path += ` Q${half * index + half / 2} ${peak} ${half * (index + 1)} ${MID}`;
  }

  return path;
}

const WAVE = wavePath();

export function Wave({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      style={{ height: `${HEIGHT}px` }}
      aria-hidden="true"
    >
      <path className="nav-wave__line" d={WAVE} pathLength={1} />
    </svg>
  );
}
