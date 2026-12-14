import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { ClipFuncOutput } from "konva/lib/Container";
import { Group, Line } from "react-konva";

const CELL = 35;
const LINE_OPACITY = 0.2;
const CENTRE_OPACITY = 0.6;
export const CENTRE_WIDTH = 1.5;
export const CENTRE_X = STAMP_WIDTH / 2;
export const CENTRE_Y = STAMP_HEIGHT / 2;

type StampGridProps = {
  backgroundColor: string;
  clipFunc: () => ClipFuncOutput;
};

export function getGridInk(backgroundColor: string) {
  const value = Number.parseInt(backgroundColor.slice(1, 7), 16);
  const brightness = 0.299 * ((value >> 16) & 255) + 0.587 * ((value >> 8) & 255) + 0.114 * (value & 255);

  return brightness > 150 ? "#000000" : "#ffffff";
}

function offsetsFromCentre(centre: number, length: number) {
  const offsets: number[] = [];

  for (let offset = CELL; centre - offset >= 0 || centre + offset <= length; offset += CELL) {
    offsets.push(centre - offset, centre + offset);
  }

  return offsets.filter((position) => position > 0 && position < length);
}

export function StampGrid({ backgroundColor, clipFunc }: StampGridProps) {
  const ink = getGridInk(backgroundColor);

  return (
    <Group listening={false} clipFunc={clipFunc}>
      {offsetsFromCentre(CENTRE_X, STAMP_WIDTH).map((x) => (
        <Line
          key={`x${x}`}
          points={[x, 0, x, STAMP_HEIGHT]}
          stroke={ink}
          opacity={LINE_OPACITY}
          strokeWidth={1}
          strokeScaleEnabled={false}
        />
      ))}
      {offsetsFromCentre(CENTRE_Y, STAMP_HEIGHT).map((y) => (
        <Line
          key={`y${y}`}
          points={[0, y, STAMP_WIDTH, y]}
          stroke={ink}
          opacity={LINE_OPACITY}
          strokeWidth={1}
          strokeScaleEnabled={false}
        />
      ))}
      <Line
        points={[CENTRE_X, 0, CENTRE_X, STAMP_HEIGHT]}
        stroke={ink}
        opacity={CENTRE_OPACITY}
        strokeWidth={CENTRE_WIDTH}
        strokeScaleEnabled={false}
      />
      <Line
        points={[0, CENTRE_Y, STAMP_WIDTH, CENTRE_Y]}
        stroke={ink}
        opacity={CENTRE_OPACITY}
        strokeWidth={CENTRE_WIDTH}
        strokeScaleEnabled={false}
      />
    </Group>
  );
}
