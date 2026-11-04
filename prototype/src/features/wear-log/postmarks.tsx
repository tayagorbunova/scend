import { useId } from "react";

export const INK_FILTER_ID = "wl-ink-texture";

// Uneven ink: speckles knocked out of the strokes, and edges nudged by low-frequency noise.
export function InkFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id={INK_FILTER_ID} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="4" result="grain" />
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.8 2" result="speckles" />
        <feComposite in="SourceGraphic" in2="speckles" operator="in" result="inked" />
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9" result="warp" />
        <feDisplacementMap in="inked" in2="warp" scale="2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

type RingMarkProps = {
  top: string;
  bottom: string;
  centre: string;
  emoji?: string;
};

export function RingMark({ top, bottom, centre, emoji }: RingMarkProps) {
  const id = useId();

  return (
    <svg className="wl-mark" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path id={`${id}t`} d="M 16 50 A 34 34 0 0 1 84 50" />
        <path id={`${id}b`} d="M 13 50 A 37 37 0 0 0 87 50" />
      </defs>
      <circle cx="50" cy="50" r="47" strokeWidth="2.4" />
      <circle cx="50" cy="50" r="43.5" strokeWidth="0.8" />
      <circle cx="50" cy="50" r="27" strokeWidth="0.8" />
      <text className="wl-mark__ring-text">
        <textPath href={`#${id}t`} startOffset="50%" textAnchor="middle">
          {top}
        </textPath>
      </text>
      <text className="wl-mark__ring-text">
        <textPath href={`#${id}b`} startOffset="50%" textAnchor="middle" dominantBaseline="hanging">
          {bottom}
        </textPath>
      </text>
      {emoji && (
        <text className="wl-mark__emoji" x="50" y="49" textAnchor="middle">
          {emoji}
        </text>
      )}
      <text className="wl-mark__centre" x="50" y={emoji ? 65 : 55} textAnchor="middle">
        {centre}
      </text>
    </svg>
  );
}

type OvalMarkProps = {
  top: string;
  bottom: string;
  centre: string;
  emoji?: string;
};

export function OvalMark({ top, bottom, centre, emoji }: OvalMarkProps) {
  const id = useId();

  return (
    <svg className="wl-mark" viewBox="0 0 150 96" aria-hidden="true">
      <defs>
        <path id={`${id}t`} d="M 22 48 A 53 32 0 0 1 128 48" />
        <path id={`${id}b`} d="M 19 48 A 56 35 0 0 0 131 48" />
      </defs>
      <ellipse cx="75" cy="48" rx="72" ry="45" strokeWidth="2.2" />
      <ellipse cx="75" cy="48" rx="50" ry="21" strokeWidth="0.8" />
      <text className="wl-mark__ring-text">
        <textPath href={`#${id}t`} startOffset="50%" textAnchor="middle">
          {top}
        </textPath>
      </text>
      <text className="wl-mark__ring-text">
        <textPath href={`#${id}b`} startOffset="50%" textAnchor="middle" dominantBaseline="hanging">
          {bottom}
        </textPath>
      </text>
      {emoji && (
        <text className="wl-mark__emoji wl-mark__emoji--small" x="34" y="55" textAnchor="middle">
          {emoji}
        </text>
      )}
      <text
        className="wl-mark__serif"
        x={emoji ? 87 : 75}
        y="54"
        textAnchor="middle"
        textLength={centre.length > 7 ? 60 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {centre}
      </text>
    </svg>
  );
}

type LabelledMarkProps = {
  label: string;
  centre: string;
  emoji?: string;
};

export function BoxMark({ label, centre, emoji }: LabelledMarkProps) {
  return (
    <svg className="wl-mark" viewBox="0 0 150 86" aria-hidden="true">
      <rect x="2" y="2" width="146" height="82" rx="8" strokeWidth="2.4" />
      <rect x="10" y="10" width="72" height="18" strokeWidth="0.9" />
      <text className="wl-mark__label" x="46" y="23" textAnchor="middle">
        {label}
      </text>
      {emoji && (
        <text className="wl-mark__emoji" x="128" y="28" textAnchor="middle">
          {emoji}
        </text>
      )}
      <text
        className={centre.length > 9 ? "wl-mark__block wl-mark__block--long" : "wl-mark__block"}
        x="14"
        y="62"
        textLength={centre.length > 7 ? 122 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {centre}
      </text>
    </svg>
  );
}

function scallopedRect(width: number, height: number, radius: number) {
  const across = Math.round(width / (2 * radius));
  const down = Math.round(height / (2 * radius));
  const stepX = width / across;
  const stepY = height / down;
  const arc = (dx: number, dy: number) => `a ${Math.abs(dx || dy) / 2} ${Math.abs(dx || dy) / 2} 0 0 1 ${dx} ${dy}`;

  return [
    "M 0 0",
    ...Array.from({ length: across }, () => arc(stepX, 0)),
    ...Array.from({ length: down }, () => arc(0, stepY)),
    ...Array.from({ length: across }, () => arc(-stepX, 0)),
    ...Array.from({ length: down }, () => arc(0, -stepY)),
    "Z",
  ].join(" ");
}

export function ScallopMark({ label, centre, emoji }: LabelledMarkProps) {
  return (
    <svg className="wl-mark" viewBox="-6 -6 152 92" aria-hidden="true">
      <path d={scallopedRect(140, 80, 5)} strokeWidth="1.8" />
      <rect x="9" y="9" width="122" height="62" strokeWidth="0.8" />
      {emoji && (
        <text className="wl-mark__emoji" x="28" y="50" textAnchor="middle">
          {emoji}
        </text>
      )}
      <text className="wl-mark__type" x={emoji ? 80 : 70} y="32" textAnchor="middle">
        {label}
      </text>
      <text className="wl-mark__type wl-mark__type--big" x={emoji ? 80 : 70} y="56" textAnchor="middle">
        {centre}
      </text>
    </svg>
  );
}
