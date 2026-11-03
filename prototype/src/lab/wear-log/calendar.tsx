import { Fragment, useState, type CSSProperties } from "react";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { ArrowLeftIcon } from "@/ui/icons";
import { toDateKey, type Wear } from "./mock-wears";
import { WearItem } from "./parts";
import { formatDay, groupByDay, parseDate, type SavedStamp, type WearLog } from "./shared";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type CalendarDay = { date: string; isInMonth: boolean; isFuture: boolean };

function buildWeeks(month: Date): CalendarDay[][] {
  const today = toDateKey(new Date());
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);

  start.setDate(first.getDate() - ((first.getDay() + 6) % 7));

  const weeks: CalendarDay[][] = [];
  const cursor = new Date(start);

  while (weeks.length === 0 || cursor.getMonth() === month.getMonth()) {
    const week: CalendarDay[] = [];

    for (let index = 0; index < 7; index += 1) {
      const date = toDateKey(cursor);

      week.push({ date, isInMonth: cursor.getMonth() === month.getMonth(), isFuture: date > today });
      cursor.setDate(cursor.getDate() + 1);
    }

    weeks.push(week);
  }

  return weeks;
}

function startOfWeek(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));

  return start;
}

function buildWeek(start: Date): CalendarDay[] {
  const today = toDateKey(new Date());

  return WEEKDAYS.map((_, index) => {
    const date = toDateKey(new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));

    return { date, isInMonth: true, isFuture: date > today };
  });
}

function weekLabel(start: Date) {
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const format = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

  return `${format(start)} – ${format(end)}`;
}

function WeekWears({ wears, byId }: MiniPileProps) {
  return (
    <span className="wl-week__wears">
      {wears.map((wear) => (
        <span key={wear.id} className="wl-week__wear">
          <span className="wl-week__stamps" data-count={Math.min(wear.stampIds.length, 3)}>
            {wear.stampIds.slice(0, 3).map((id) => {
              const stamp = byId.get(id);

              return stamp ? (
                <span key={id} className="wl-week__stamp">
                  <StampThumbnail stamp={stamp} />
                </span>
              ) : null;
            })}
          </span>
          <span className="wl-week__name">{wear.stampIds.map((id) => byId.get(id)?.fragrance.name).join(" + ")}</span>
        </span>
      ))}
    </span>
  );
}

function monthLabel(month: Date) {
  return month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

type MiniPileProps = {
  wears: Wear[];
  byId: Map<string, SavedStamp>;
};

function MiniPile({ wears, byId }: MiniPileProps) {
  return (
    <span className="wl-cal__pile" data-count={Math.min(wears.length, 4)}>
      {wears.slice(0, 4).map((wear, index) => {
        const stamp = byId.get(wear.stampIds[0]!);

        return stamp ? (
          <span
            key={wear.id}
            className="wl-cal__stamp"
            data-layered={wear.stampIds.length > 1}
            style={{ "--wl-pile-index": index } as CSSProperties}
          >
            <StampThumbnail stamp={stamp} />
          </span>
        ) : null;
      })}
      {wears.length > 4 && <span className="wl-cal__more">+{wears.length - 4}</span>}
    </span>
  );
}

type CalendarProps = {
  log: WearLog;
  byId: Map<string, SavedStamp>;
  version: "pile" | "postmarks" | "week";
  expand: number;
};

export function Calendar({ log, byId, version, expand }: CalendarProps) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date()));
  const [openDate, setOpenDate] = useState<string | null>(null);
  const isWeek = version === "week";
  const weeks = isWeek ? [buildWeek(weekStart)] : buildWeeks(month);
  const wearsByDate = new Map(groupByDay(log.wears).map((day) => [day.date, day.wears]));
  const today = toDateKey(new Date());
  const isCurrent = isWeek
    ? toDateKey(weekStart) === toDateKey(startOfWeek(new Date()))
    : month.getFullYear() === new Date().getFullYear() && month.getMonth() === new Date().getMonth();
  const openColumn = weeks.flat().findIndex((day) => day.date === openDate) % 7;
  const columns =
    version !== "postmarks"
      ? WEEKDAYS.map((_, index) => (openDate && index === openColumn ? `minmax(0, ${expand}fr)` : "minmax(0, 1fr)")).join(" ")
      : "repeat(7, minmax(0, 1fr))";

  function changePeriod(step: number) {
    setOpenDate(null);

    if (isWeek) {
      setWeekStart(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + step * 7));
    } else {
      setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
    }
  }

  function toggle(date: string) {
    setOpenDate((current) => (current === date ? null : date));
  }

  function renderDetails(date: string) {
    const wears = wearsByDate.get(date) ?? [];

    return (
      <ul className="wl-cal__details" aria-label={`Wears on ${formatDay(date)}`}>
        {wears.map((wear) => (
          <WearItem key={wear.id} wear={wear} byId={byId} answerStyle="line" onEdit={() => log.startEditing(wear)} />
        ))}
      </ul>
    );
  }

  function renderDay(day: CalendarDay) {
    const wears = wearsByDate.get(day.date) ?? [];
    const isOpen = openDate === day.date;
    const number = parseDate(day.date).getDate();

    if (!day.isInMonth) {
      return <div key={day.date} className="wl-cal__cell" data-outside="true" />;
    }

    return (
      <div
        key={day.date}
        className="wl-cal__cell"
        data-open={isOpen}
        data-today={day.date === today}
        data-future={day.isFuture}
        data-empty={wears.length === 0}
      >
        {wears.length > 0 ? (
          <button
            type="button"
            className="wl-cal__toggle"
            aria-expanded={isOpen}
            aria-label={`${formatDay(day.date)}, ${wears.length} ${wears.length === 1 ? "wear" : "wears"}`}
            onClick={() => toggle(day.date)}
          >
            <span className="wl-cal__number">{number}</span>
            {isWeek ? <WeekWears wears={wears} byId={byId} /> : <MiniPile wears={wears} byId={byId} />}
          </button>
        ) : (
          <span className="wl-cal__number">{number}</span>
        )}
        {version !== "postmarks" && isOpen && renderDetails(day.date)}
      </div>
    );
  }

  return (
    <section className="wl-history" aria-labelledby="wl-history-title">
      <div className="wl-cal__top">
        <h2 id="wl-history-title" className="wl-cal__month">
          {isWeek ? weekLabel(weekStart) : monthLabel(month)}
        </h2>
        <div className="wl-cal__nav">
          <button type="button" className="wl-cal__arrow" aria-label={isWeek ? "Previous week" : "Previous month"} onClick={() => changePeriod(-1)}>
            <ArrowLeftIcon />
          </button>
          <button
            type="button"
            className="wl-cal__arrow wl-cal__arrow--next"
            aria-label={isWeek ? "Next week" : "Next month"}
            disabled={isCurrent}
            onClick={() => changePeriod(1)}
          >
            <ArrowLeftIcon />
          </button>
        </div>
      </div>
      <div className="wl-cal" data-cal={version} style={{ gridTemplateColumns: columns }}>
        {WEEKDAYS.map((weekday) => (
          <span key={weekday} className="wl-cal__weekday">
            {weekday}
          </span>
        ))}
        {weeks.map((week) => {
          const openDay = week.find((day) => day.date === openDate);

          return (
            <Fragment key={week[0]!.date}>
              {week.map(renderDay)}
              {version === "postmarks" && (
                <div className="wl-cal__row" data-open={Boolean(openDay)}>
                  <div className="wl-cal__row-inner">
                    {openDay && (
                      <>
                        <p className="wl-cal__row-title">{formatDay(openDay.date)}</p>
                        {renderDetails(openDay.date)}
                      </>
                    )}
                  </div>
                </div>
              )}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}
