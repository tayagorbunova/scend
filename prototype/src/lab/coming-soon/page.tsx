import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { StampMark } from "@/ui/stamp-mark";
import { Wordmark } from "@/ui/wordmark";
import { Logo } from "@/ui/logo";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import type { Values } from "../types";
import { useExploration } from "../use-exploration";
import { Postmark } from "./postmark";
import { STAMPS, findStamp } from "./stamps";
import "./coming-soon.css";

const HEADLINE = "Something is coming your way.";
const TAGLINE = "A personal fragrance journal";

type VersionProps = { values: Values };

function vars(entries: Record<string, string>) {
  return entries as CSSProperties;
}

function PostmarkVersion({ values }: VersionProps) {
  return (
    <main
      className="cs cs--postmark"
      style={vars({
        "--cs-size": `${values.size}rem`,
        "--cs-ink": String(values.ink),
        "--cs-tilt": `${values.tilt}deg`,
        "--cs-delay": `${values.delay}ms`,
      })}
    >
      <div className="cs-postmark__art">
        <div className="cs-postmark__stamp">
          <StampMark />
        </div>
        <Postmark className="cs-postmark__mark" />
      </div>
      <h1 className="cs-headline">Something is on its way.</h1>
      <p className="cs-label">Scend · {TAGLINE}</p>
    </main>
  );
}

const PEEK_ROTATIONS = [-7, 4, 9];

function EnvelopeVersion({ values }: VersionProps) {
  const front = findStamp(String(values.stamp));
  const others = STAMPS.filter((stamp) => stamp !== front).slice(0, Number(values.peek) - 1);
  const peeking = Number(values.peek) > 0 ? [...others, front] : [];

  return (
    <main
      className="cs cs--envelope"
      style={vars({ "--cs-paper": String(values.paper), "--cs-tilt": `${values.tilt}deg` })}
    >
      <div className="cs-envelope">
        <div className="cs-envelope__stamps">
          {peeking.map((stamp, index) => (
            <img
              key={stamp.name}
              className="cs-stamp cs-envelope__stamp"
              src={stamp.src}
              alt=""
              style={vars({
                "--cs-index": String(index),
                "--cs-rotate": `${PEEK_ROTATIONS[(index + 3 - peeking.length) % 3]}deg`,
              })}
            />
          ))}
        </div>
        <svg className="cs-envelope__front" viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
          <rect width="160" height="100" rx="3" />
          <path className="cs-envelope__fold" d="M0 100 L66 50 M160 100 L94 50 M0 0 L80 56 L160 0" />
        </svg>
        <div className="cs-envelope__seal">
          <StampMark />
        </div>
      </div>
      <h1 className="cs-headline">{HEADLINE}</h1>
      <p className="cs-label">Scend · {TAGLINE}</p>
    </main>
  );
}

const SCATTER_SPOTS = [
  [11, 18, -8],
  [89, 20, 7],
  [7, 60, 6],
  [93, 64, -5],
  [24, 88, -3],
  [76, 86, 8],
  [31, 9, 4],
  [67, 11, -6],
  [50, 92, 3],
  [88, 42, -9],
] as const;

function ScatterVersion({ values }: VersionProps) {
  const spots = SCATTER_SPOTS.slice(0, Number(values.count));

  return (
    <main
      className="cs cs--scatter"
      style={vars({
        "--cs-size": `${values.size}rem`,
        "--cs-drift": `${values.drift}px`,
        "--cs-wordmark": `${values.wordmark}rem`,
      })}
    >
      {spots.map(([left, top, rotate], index) => (
        <img
          key={index}
          className="cs-stamp cs-scatter__stamp"
          src={STAMPS[index]!.src}
          alt=""
          style={vars({
            "--cs-left": `${left}%`,
            "--cs-top": `${top}%`,
            "--cs-rotate": `${rotate}deg`,
            "--cs-index": String(index),
          })}
        />
      ))}
      <div className="cs-scatter__centre">
        <h1 className="cs-scatter__title">
          <span className="cs-scatter__wordmark">
            <Wordmark />
          </span>
          <span className="cs-headline">is almost here.</span>
        </h1>
        <p className="cs-label">{TAGLINE}</p>
      </div>
    </main>
  );
}

const SHEET_ROWS = 3;
const SHEET_HOLD = 3;

function useSheetPrinting(slotCount: number, interval: number) {
  const [printed, setPrinted] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setPrinted((count) => (count >= slotCount + SHEET_HOLD ? 0 : count + 1));
    }, interval);

    return () => clearInterval(timer);
  }, [slotCount, interval]);

  return printed;
}

function SheetVersion({ values }: VersionProps) {
  const columns = Number(values.columns);
  const slotCount = columns * SHEET_ROWS;
  const printed = useSheetPrinting(slotCount, Number(values.interval));

  return (
    <main className="cs cs--sheet" style={vars({ "--cs-columns": String(columns), "--cs-gap": `${values.gap}rem` })}>
      <div className="cs-sheet__text">
        <Logo />
        <h1 className="cs-headline">{HEADLINE}</h1>
        <p className="cs-body">Every fragrance you wear, kept as a stamp. The first sheet is being printed.</p>
        <p className="cs-label">Coming soon</p>
      </div>
      <div className="cs-sheet">
        <p className="cs-label cs-sheet__margin">Scend · Series 01</p>
        <div className="cs-sheet__grid">
          {Array.from({ length: slotCount }, (_, index) => {
            // A fixed shuffle: 7 shares no factor with any slot count here, so every slot gets a turn.
            const isPrinted = (index * 7) % slotCount < printed;

            return (
              <div key={index} className="cs-sheet__slot" data-printed={isPrinted ? "" : undefined}>
                <svg className="cs-sheet__blank" viewBox={`0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}`} aria-hidden="true">
                  <path d={STAMP_OUTLINE_PATH} />
                </svg>
                <img className="cs-stamp cs-sheet__stamp" src={STAMPS[index % STAMPS.length]!.src} alt="" />
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

function PostcardVersion({ values }: VersionProps) {
  const stamp = findStamp(String(values.stamp));

  return (
    <main
      className="cs cs--postcard"
      style={vars({
        "--cs-paper": String(values.paper),
        "--cs-headline": `${values.headline}rem`,
        "--cs-tilt": `${values.tilt}deg`,
      })}
    >
      <article className="cs-postcard">
        <div className="cs-postcard__message">
          <h1 className="cs-postcard__headline">{HEADLINE}</h1>
          <p className="cs-postcard__signature">With love, Scend</p>
        </div>
        <div className="cs-postcard__address">
          <div className="cs-postcard__corner">
            <Postmark className="cs-postcard__postmark" />
            <img className="cs-stamp cs-postcard__stamp" src={stamp.src} alt="" />
          </div>
          <ul className="cs-postcard__lines">
            <li>You</li>
            <li>Wherever you are</li>
            <li>Arriving soon</li>
          </ul>
        </div>
      </article>
      <p className="cs-label">{TAGLINE}</p>
    </main>
  );
}

const VERSIONS: Record<string, (props: VersionProps) => ReactNode> = {
  postmark: PostmarkVersion,
  envelope: EnvelopeVersion,
  scatter: ScatterVersion,
  sheet: SheetVersion,
  postcard: PostcardVersion,
};

export default function ComingSoonPage() {
  const { current, values, key } = useExploration("coming-soon");
  const Version = VERSIONS[current]!;

  return <Version key={key} values={values} />;
}
