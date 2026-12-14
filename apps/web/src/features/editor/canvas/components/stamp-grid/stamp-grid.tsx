import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { ClipFuncOutput } from "konva/lib/Container";
import { Group, Line } from "react-konva";
import type { Alignment } from "../../helpers/alignment";

const CELL = 35;
const LINE_OPACITY = 0.2;
const CENTRE_OPACITY = 0.6;
const LIT_CENTRE_OPACITY = 1;
const MATCH_OPACITY = 0.6;
const CENTRE_LINE_WIDTH = 1.5;

type StampGridProps = {
  ink: string;
  centre: { x: number; y: number };
  alignment: Alignment | null;
  clipFunc: () => ClipFuncOutput;
};

function getLinePositions(centre: number, length: number) {
  const count = Math.ceil(Math.max(centre, length - centre) / CELL);

  return Array.from({ length: count }, (_, index) => [
    centre - (index + 1) * CELL,
    centre + (index + 1) * CELL,
  ])
    .flat()
    .filter((position) => position > 0 && position < length);
}

function getMatchPoints(match: Alignment["matches"][number]) {
  return match.axis === "x"
    ? [match.at, match.from, match.at, match.to]
    : [match.from, match.at, match.to, match.at];
}

function getCentreOpacity(isLit = false) {
  return isLit ? LIT_CENTRE_OPACITY : CENTRE_OPACITY;
}

export function StampGrid({ ink, centre, alignment, clipFunc }: StampGridProps) {
  const lineStyle = { stroke: ink, strokeScaleEnabled: false };

  return (
    <Group listening={false} clipFunc={clipFunc}>
      {getLinePositions(centre.x, STAMP_WIDTH).map((x) => (
        <Line
          key={`x${x}`}
          points={[x, 0, x, STAMP_HEIGHT]}
          opacity={LINE_OPACITY}
          strokeWidth={1}
          {...lineStyle}
        />
      ))}
      {getLinePositions(centre.y, STAMP_HEIGHT).map((y) => (
        <Line
          key={`y${y}`}
          points={[0, y, STAMP_WIDTH, y]}
          opacity={LINE_OPACITY}
          strokeWidth={1}
          {...lineStyle}
        />
      ))}
      <Line
        points={[centre.x, 0, centre.x, STAMP_HEIGHT]}
        opacity={getCentreOpacity(alignment?.isCentredX)}
        strokeWidth={CENTRE_LINE_WIDTH}
        {...lineStyle}
      />
      <Line
        points={[0, centre.y, STAMP_WIDTH, centre.y]}
        opacity={getCentreOpacity(alignment?.isCentredY)}
        strokeWidth={CENTRE_LINE_WIDTH}
        {...lineStyle}
      />
      {alignment?.matches.map((match, index) => (
        <Line
          key={index}
          points={getMatchPoints(match)}
          opacity={MATCH_OPACITY}
          strokeWidth={1}
          {...lineStyle}
        />
      ))}
    </Group>
  );
}
