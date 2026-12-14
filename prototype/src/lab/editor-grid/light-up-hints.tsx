import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { ClipFuncOutput } from "konva/lib/Container";
import { Group, Line } from "react-konva";
import type { Alignment, Centre } from "./alignment";
import { CENTRE_WIDTH } from "./stamp-grid";

const MATCH_OPACITY = 0.6;

type LightUpHintsProps = {
  alignment: Alignment;
  centre: Centre;
  ink: string;
  clipFunc: () => ClipFuncOutput;
};

export function LightUpHints({ alignment, centre, ink, clipFunc }: LightUpHintsProps) {
  return (
    <Group listening={false} clipFunc={clipFunc}>
      {alignment.centredX && (
        <Line
          points={[centre.x, 0, centre.x, STAMP_HEIGHT]}
          stroke={ink}
          strokeWidth={CENTRE_WIDTH}
          strokeScaleEnabled={false}
        />
      )}
      {alignment.centredY && (
        <Line
          points={[0, centre.y, STAMP_WIDTH, centre.y]}
          stroke={ink}
          strokeWidth={CENTRE_WIDTH}
          strokeScaleEnabled={false}
        />
      )}
      {alignment.matches.map((match) => (
        <Line
          key={`${match.axis}${match.at}${match.label}`}
          points={match.axis === "x" ? [match.at, match.from, match.at, match.to] : [match.from, match.at, match.to, match.at]}
          stroke={ink}
          opacity={MATCH_OPACITY}
          strokeWidth={1}
          strokeScaleEnabled={false}
        />
      ))}
    </Group>
  );
}
