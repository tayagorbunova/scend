import type { ReactNode } from "react";
import type { Values } from "../types";

const CENTER = 10;
const T_WIDTH_RATIO = 0.86;
const CAP_HEIGHT_RATIO = 0.7;

type VersionProps = {
  values: Values;
};

function tOutline(size: number, weight: number) {
  const width = size * T_WIDTH_RATIO;
  const top = CENTER - size / 2;
  const bottom = CENTER + size / 2;
  const left = CENTER - width / 2;
  const right = CENTER + width / 2;
  const stemLeft = CENTER - weight / 2;
  const stemRight = CENTER + weight / 2;

  return `M${left} ${top}H${right}V${top + weight}H${stemRight}V${bottom}H${stemLeft}V${top + weight}H${left}Z`;
}

function roundedSquare(inset: number, radius: number) {
  const start = inset;
  const end = 20 - inset;
  const r = Math.min(radius, (end - start) / 2);

  return `M${start + r} ${start}H${end - r}A${r} ${r} 0 0 1 ${end} ${start + r}V${end - r}A${r} ${r} 0 0 1 ${end - r} ${end}H${start + r}A${r} ${r} 0 0 1 ${start} ${end - r}V${start + r}A${r} ${r} 0 0 1 ${start + r} ${start}Z`;
}

function Plain({ values }: VersionProps) {
  const size = Number(values.size);
  const weight = Number(values.weight);
  const roundness = Number(values.roundness);
  const width = size * T_WIDTH_RATIO;
  const top = CENTER - size / 2;

  return (
    <>
      <rect x={CENTER - width / 2} y={top} width={width} height={weight} rx={roundness} />
      <rect x={CENTER - weight / 2} y={top} width={weight} height={size} rx={roundness} />
    </>
  );
}

function Tile({ values }: VersionProps) {
  return (
    <path
      fillRule="evenodd"
      d={`${roundedSquare(1, Number(values.tileRadius))}${tOutline(Number(values.size), Number(values.weight))}`}
    />
  );
}

function Framed({ values }: VersionProps) {
  const radius = Number(values.frameRadius);
  const weight = Number(values.frameWeight);

  return (
    <>
      <path
        fillRule="evenodd"
        d={`${roundedSquare(1, radius)}${roundedSquare(1 + weight, Math.max(radius - weight, 0))}`}
      />
      <path d={tOutline(Number(values.size), Number(values.weight))} />
    </>
  );
}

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

function Editorial({ values }: VersionProps) {
  const size = Number(values.size);

  return (
    <text
      x={CENTER}
      y={CENTER + (size * CAP_HEIGHT_RATIO) / 2}
      textAnchor="middle"
      fontSize={size}
      fontWeight={Number(values.weight)}
      style={{ fontFamily: "var(--font-family-serif)" }}
    >
      T
    </text>
  );
}

export const TEXT_ICON_VERSIONS: Record<string, (props: VersionProps) => ReactNode> = {
  plain: Plain,
  tile: Tile,
  framed: Framed,
  pair: Pair,
  editorial: Editorial,
};
