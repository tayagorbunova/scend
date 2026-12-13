import type { ReactNode } from "react";
import type { Values } from "../types";

const CENTER = 10;
const CAP_HEIGHT_RATIO = 0.7;

type VersionProps = {
  values: Values;
};

function Pair({ values }: VersionProps) {
  const size = Number(values.size);

  return (
    <text
      x={CENTER}
      y={CENTER + (size * CAP_HEIGHT_RATIO) / 2}
      textAnchor="middle"
      fontSize={size}
      fontWeight={Number(values.weight)}
      letterSpacing={Number(values.spacing)}
      style={{ fontFamily: "var(--font-family-sans)" }}
    >
      Aa
    </text>
  );
}

export const TEXT_ICON_VERSIONS: Record<string, (props: VersionProps) => ReactNode> = {
  pair: Pair,
};
