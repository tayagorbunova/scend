import { useId, type PropsWithChildren } from "react";
import type { DateMarkShape } from "../../helpers/pick-date-mark";
import styles from "./postmark.module.css";

const LONG_DAY_LENGTH = 7;
const VERY_LONG_DAY_LENGTH = 9;

type PostmarkProps = {
  shape: DateMarkShape;
  weekday: string;
  day: string;
  year: string;
};

type DrawingProps = Omit<PostmarkProps, "shape">;

type InkedProps = PropsWithChildren<{
  viewBox: string;
}>;

function scallopedRect(width: number, height: number, radius: number) {
  const across = Math.round(width / (2 * radius));
  const down = Math.round(height / (2 * radius));
  const stepX = width / across;
  const stepY = height / down;
  const arc = (dx: number, dy: number) => {
    const arcRadius = Math.abs(dx || dy) / 2;

    return `a ${arcRadius} ${arcRadius} 0 0 1 ${dx} ${dy}`;
  };

  return [
    "M 0 0",
    ...Array.from({ length: across }, () => arc(stepX, 0)),
    ...Array.from({ length: down }, () => arc(0, stepY)),
    ...Array.from({ length: across }, () => arc(-stepX, 0)),
    ...Array.from({ length: down }, () => arc(0, -stepY)),
    "Z",
  ].join(" ");
}

function getSqueezedLength(text: string, length: number) {
  if (text.length > LONG_DAY_LENGTH) {
    return length;
  }

  return undefined;
}

function Inked({ viewBox, children }: InkedProps) {
  const filterId = useId();

  return (
    <svg className={styles.postmark} viewBox={viewBox} aria-hidden="true">
      <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="1.1"
          numOctaves={2}
          seed={4}
          result="grain"
        />
        <feColorMatrix
          in="grain"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.8 2"
          result="speckles"
        />
        <feComposite in="SourceGraphic" in2="speckles" operator="in" result="inked" />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.05"
          numOctaves={2}
          seed={9}
          result="warp"
        />
        <feDisplacementMap
          in="inked"
          in2="warp"
          scale={2}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
      <g filter={`url(#${filterId})`}>{children}</g>
    </svg>
  );
}

function RingPostmark({ weekday, day, year }: DrawingProps) {
  const pathId = useId();

  return (
    <Inked viewBox="0 0 100 100">
      <defs>
        <path id={`${pathId}top`} d="M 16 50 A 34 34 0 0 1 84 50" />
        <path id={`${pathId}bottom`} d="M 13 50 A 37 37 0 0 0 87 50" />
      </defs>
      <circle cx="50" cy="50" r="47" strokeWidth="2.4" />
      <circle cx="50" cy="50" r="43.5" strokeWidth="0.8" />
      <circle cx="50" cy="50" r="27" strokeWidth="0.8" />
      <text className={styles.ringText} fontSize="10">
        <textPath href={`#${pathId}top`} startOffset="50%" textAnchor="middle">
          {weekday}
        </textPath>
      </text>
      <text className={styles.ringText} fontSize="10">
        <textPath
          href={`#${pathId}bottom`}
          startOffset="50%"
          textAnchor="middle"
          dominantBaseline="hanging"
        >
          {`· ${year} ·`}
        </textPath>
      </text>
      <text className={styles.mono} fontSize="12" x="50" y="55" textAnchor="middle">
        {day}
      </text>
    </Inked>
  );
}

function OvalPostmark({ weekday, day, year }: DrawingProps) {
  const pathId = useId();

  return (
    <Inked viewBox="0 0 150 96">
      <defs>
        <path id={`${pathId}top`} d="M 22 48 A 53 32 0 0 1 128 48" />
        <path id={`${pathId}bottom`} d="M 19 48 A 56 35 0 0 0 131 48" />
      </defs>
      <ellipse cx="75" cy="48" rx="72" ry="45" strokeWidth="2.2" />
      <ellipse cx="75" cy="48" rx="50" ry="21" strokeWidth="0.8" />
      <text className={styles.ringText} fontSize="10">
        <textPath href={`#${pathId}top`} startOffset="50%" textAnchor="middle">
          {`· ${weekday} ·`}
        </textPath>
      </text>
      <text className={styles.ringText} fontSize="10">
        <textPath
          href={`#${pathId}bottom`}
          startOffset="50%"
          textAnchor="middle"
          dominantBaseline="hanging"
        >
          {`· ${year} ·`}
        </textPath>
      </text>
      <text
        className={styles.serif}
        fontSize="18"
        x="75"
        y="54"
        textAnchor="middle"
        textLength={getSqueezedLength(day, 60)}
        lengthAdjust="spacingAndGlyphs"
      >
        {day}
      </text>
    </Inked>
  );
}

function BoxPostmark({ weekday, day }: DrawingProps) {
  let dayFontSize = 26;

  if (day.length > VERY_LONG_DAY_LENGTH) {
    dayFontSize = 15;
  }

  return (
    <Inked viewBox="0 0 150 86">
      <rect x="2" y="2" width="146" height="82" rx="8" strokeWidth="2.4" />
      <rect x="10" y="10" width="72" height="18" strokeWidth="0.9" />
      <text className={styles.label} fontSize="10" x="46" y="23" textAnchor="middle">
        {weekday}
      </text>
      <text
        className={styles.block}
        fontSize={dayFontSize}
        x="14"
        y="62"
        textLength={getSqueezedLength(day, 122)}
        lengthAdjust="spacingAndGlyphs"
      >
        {day}
      </text>
    </Inked>
  );
}

function ScallopPostmark({ weekday, day }: DrawingProps) {
  return (
    <Inked viewBox="-6 -6 152 92">
      <path d={scallopedRect(140, 80, 5)} strokeWidth="1.8" />
      <rect x="9" y="9" width="122" height="62" strokeWidth="0.8" />
      <text className={styles.type} fontSize="9" x="70" y="32" textAnchor="middle">
        {weekday}
      </text>
      <text className={styles.typeBig} fontSize="15" x="70" y="56" textAnchor="middle">
        {day}
      </text>
    </Inked>
  );
}

export function Postmark({ shape, ...drawing }: PostmarkProps) {
  if (shape === "ring") {
    return <RingPostmark {...drawing} />;
  }

  if (shape === "oval") {
    return <OvalPostmark {...drawing} />;
  }

  if (shape === "box") {
    return <BoxPostmark {...drawing} />;
  }

  return <ScallopPostmark {...drawing} />;
}
