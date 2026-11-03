import { useId, type CSSProperties } from "react";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { CHOICE_TINTS } from "../wear-log-pickers/choice-tints";
import type { Wear } from "./mock-wears";
import { EMOJI } from "./options";
import { TYPE_INK, marksFor, seededRandom } from "./answer-marks";
import { EmojiTags } from "./phrases";
import { BoxMark, InkFilter, OvalMark, RingMark, ScallopMark } from "./postmarks";
import { LoadMore, formatDay, parseDate, type SavedStamp, type WearLog } from "./shared";

type PostmarkProps = {
  date: string;
  timeOfDay: string | null;
  emoji: string | null;
};

function Postmark({ date, timeOfDay, emoji }: PostmarkProps) {
  const id = useId();
  const parsed = parseDate(date);
  const top = parsed
    .toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })
    .toUpperCase();

  return (
    <svg className="wl-postmark" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path id={`${id}-top`} d="M 18 50 A 32 32 0 0 1 82 50" />
        <path id={`${id}-bottom`} d="M 22 54 A 28 28 0 0 0 78 54" />
      </defs>
      <circle cx="50" cy="50" r="44" />
      <circle cx="50" cy="50" r="40" />
      <text>
        <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">
          {top}
        </textPath>
      </text>
      <text className="wl-postmark__small">
        <textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">
          {timeOfDay ? `· ${timeOfDay.toUpperCase()} ·` : "· SCEND ·"}
        </textPath>
      </text>
      {emoji ? (
        <text className="wl-postmark__emoji" x="50" y="60" textAnchor="middle">
          {emoji}
        </text>
      ) : (
        <text className="wl-postmark__year" x="50" y="56" textAnchor="middle">
          {parsed.getFullYear()}
        </text>
      )}
    </svg>
  );
}

const DATE_INKS = ["#28305e", "#c2475a", "#c39a2b", "#2f7f86", "#3a4790", "#8a4f9e"];

function DateMark({ wear }: { wear: Wear }) {
  const random = seededRandom(`${wear.id}:date`);
  const date = parseDate(wear.date);
  const weekday = date.toLocaleDateString("en-GB", { weekday: "long" }).toUpperCase();
  const day = date.toLocaleDateString("en-GB", { day: "numeric", month: "short" }).toUpperCase();
  const shapes = [
    <RingMark key="ring" top={weekday} bottom={`· ${date.getFullYear()} ·`} centre={day} />,
    <OvalMark key="oval" top={`· ${weekday} ·`} bottom={`· ${date.getFullYear()} ·`} centre={day} />,
    <BoxMark key="box" label={weekday} centre={day} />,
    <ScallopMark key="scallop" label={weekday} centre={day} />,
  ];
  const shape = shapes[Math.floor((random() + 0.5) * shapes.length)]!;
  const style = {
    color: DATE_INKS[Math.floor((random() + 0.5) * DATE_INKS.length)],
    rotate: `${random() * 24}deg`,
  } as CSSProperties;

  return (
    <span className="wl-pm__date-mark" data-shape={shape.key} style={style} aria-hidden="true">
      {shape}
    </span>
  );
}

const BACKGROUND_COLUMNS = 6;
const BACKGROUND_ROWS = 2;

// Covers the whole tile: a staggered grid of the wear's own postmarks centred on their cells, each nudged, tilted and sized at random.
function BackgroundMarks({ wear }: { wear: Wear }) {
  const random = seededRandom(wear.id);
  const marks = marksFor(wear).sort(() => random());

  if (marks.length === 0) {
    return null;
  }

  return (
    <span className="wl-pm__bg" aria-hidden="true">
      {Array.from({ length: BACKGROUND_COLUMNS * BACKGROUND_ROWS }, (_, index) => {
        const row = Math.floor(index / BACKGROUND_COLUMNS);
        const column = index % BACKGROUND_COLUMNS;
        const { kind, mark } = marks[index % marks.length]!;
        const style = {
          color: TYPE_INK[kind],
          left: `${(column + 0.25 + (row % 2) * 0.5 + random() * 0.6) * (100 / BACKGROUND_COLUMNS)}%`,
          top: `${(row + 0.5 + random() * 0.6) * (100 / BACKGROUND_ROWS)}%`,
          width: `${22 + random() * 8}%`,
          rotate: `${random() * 40}deg`,
        } as CSSProperties;

        return (
          <span key={index} className="wl-pm__bg-mark" style={style}>
            {mark}
          </span>
        );
      })}
    </span>
  );
}

// The original drawing: 8 waves across 0.9 stamp widths, so each wave is 0.1125 stamps long.
const WAVES_PER_STAMP = 8 / 0.9;

function Cancellation({ length }: { length: number }) {
  const waves = Math.max(1, Math.round(length * WAVES_PER_STAMP));
  const width = waves * 15;
  const wave = (y: number) => `M0 ${y} q7.5 -5 15 0${" t15 0".repeat(waves - 1)}`;

  return (
    <svg className="wl-cancel" viewBox={`0 0 ${width} 30`} preserveAspectRatio="none" aria-hidden="true">
      {[6, 15, 24].map((y) => (
        <g key={y}>
          <path className="wl-cancel__wave" d={wave(y)} />
          <path className="wl-cancel__line" d={`M0 ${y} H${width}`} />
        </g>
      ))}
    </svg>
  );
}

const MIN_STEP = 0.05;

function pileLayout(count: number, spread: number) {
  const visible = Math.min(count, Math.floor(spread / MIN_STEP) + 1);
  const step = visible > 1 ? spread / (visible - 1) : 0;

  return { visible, step, last: (visible - 1) * step };
}

function inkOption(wear: Wear, ink: string) {
  switch (ink) {
    case "Occasion":
      return wear.occasion;
    case "Mood":
      return wear.moods[0] ?? null;
    case "Weather":
      return wear.weather[0] ?? wear.temperature;
    default:
      return null;
  }
}

function centreEmoji(wear: Wear, option: string | null) {
  const fallback = option ?? wear.moods[0] ?? wear.weather[0] ?? wear.occasion ?? wear.timeOfDay;

  return fallback ? EMOJI[fallback]! : null;
}

type Look = {
  hasBackgroundMarks: boolean;
  ink: string;
  centre: string;
  spread: number;
  waveLength: number;
};

type PostmarkedWearProps = Look & {
  wear: Wear;
  byId: Map<string, SavedStamp>;
  onEdit: () => void;
};

function PostmarkedWear({ wear, byId, hasBackgroundMarks, ink, centre, spread, waveLength, onEdit }: PostmarkedWearProps) {
  const names = wear.stampIds.map((id) => byId.get(id)?.fragrance.name ?? "Deleted stamp");
  const option = inkOption(wear, ink);
  const style = (option ? { "--wl-ink-tint": CHOICE_TINTS[option] } : {}) as CSSProperties;
  const pile = pileLayout(wear.stampIds.length, spread);

  return (
    <li className="wl-pm__wear" style={style} data-ink-from-answer={Boolean(option)}>
      {hasBackgroundMarks && <BackgroundMarks wear={wear} />}
      <DateMark wear={wear} />
      <span className="wl-pm__stamps">
        <span
          className="wl-pm__pile"
          style={{ "--wl-pm-last": pile.last } as CSSProperties}
        >
          {wear.stampIds.map((id, index) => {
            const stamp = byId.get(id);
            const peek = index - pile.visible + 1;
            const position = {
              "--wl-pm-x": Math.min(index, pile.visible - 1) * pile.step,
              "--wl-pm-peek": Math.max(peek, 0),
            } as CSSProperties;

            return stamp ? (
              <span key={id} className="wl-pm__stamp" data-peek={peek > 0} style={position}>
                <StampThumbnail stamp={stamp} />
              </span>
            ) : null;
          })}
          <span className="wl-pm__mark">
            <Postmark
              date={wear.date}
              timeOfDay={wear.timeOfDay}
              emoji={centre === "Emoji" ? centreEmoji(wear, option) : null}
            />
            <Cancellation length={waveLength} />
          </span>
        </span>
      </span>
      <span className="wl-pm__body">
        <span className="wl-pm__names">{names.join(" + ")}</span>
        <EmojiTags wear={wear} />
        {wear.note && <span className="wl-pm__note">“{wear.note}”</span>}
      </span>
      <button
        type="button"
        className="wl-wear__open"
        aria-label={`Edit wear of ${names.join(" and ")}`}
        onClick={onEdit}
      />
    </li>
  );
}

type PostmarkedHistoryProps = Look & {
  log: WearLog;
  byId: Map<string, SavedStamp>;
};

export function PostmarkedHistory({
  log,
  byId,
  hasBackgroundMarks,
  ink,
  centre,
  spread,
  waveLength,
}: PostmarkedHistoryProps) {
  return (
    <section className="wl-history wl-history--pm" aria-labelledby="wl-history-title">
      <InkFilter />
      <h2 id="wl-history-title" className="wl-history__title">
        History
      </h2>
      {log.days.map((day) => (
        <section key={day.date} className="wl-pm__day" aria-label={formatDay(day.date)}>
          <h3 className="wl-pm__day-title">{formatDay(day.date)}</h3>
          <ul className="wl-pm__wears">
            {day.wears.map((wear) => (
              <PostmarkedWear
                key={wear.id}
                wear={wear}
                byId={byId}
                ink={ink}
                centre={centre}
                spread={spread}
                waveLength={waveLength}
                hasBackgroundMarks={hasBackgroundMarks}
                onEdit={() => log.startEditing(wear)}
              />
            ))}
          </ul>
        </section>
      ))}
      <LoadMore hasMore={log.hasMore} isLoading={log.isLoadingMore} onLoadMore={log.loadMore} />
    </section>
  );
}
