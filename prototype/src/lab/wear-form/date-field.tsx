import { useState } from "react";
import { daysAgo, toDateKey } from "@/features/wear-log/mock-wears";
import { parseDate } from "@/features/wear-log/shared";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const YEARS_BACK = 20;
const YEARS_AHEAD = 5;

function monthDays(year: number, month: number) {
  const first = new Date(year, month, 1);
  const leading = (first.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();

  return [
    ...Array.from({ length: leading }, () => null),
    ...Array.from({ length: count }, (_, index) => toDateKey(new Date(year, month, index + 1))),
  ];
}

type CalendarProps = {
  value: string;
  onChange: (date: string) => void;
};

// Today and Yesterday cover most logs, so they sit at the top of the calendar as one-tap picks.
export function Calendar({ value, onChange }: CalendarProps) {
  const selected = parseDate(value);
  const [shown, setShown] = useState({ year: selected.getFullYear(), month: selected.getMonth() });
  const today = daysAgo(0);
  const shortcuts = [
    { label: "Today", date: today },
    { label: "Yesterday", date: daysAgo(1) },
  ];
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: YEARS_BACK + YEARS_AHEAD + 1 }, (_, index) => thisYear - YEARS_BACK + index);
  const monthName = new Date(shown.year, shown.month, 1).toLocaleDateString("en-GB", { month: "long" });

  function move(step: number) {
    const date = new Date(shown.year, shown.month + step, 1);

    setShown({ year: date.getFullYear(), month: date.getMonth() });
  }

  return (
    <div className="wf-calendar">
      <div className="wf-calendar__shortcuts">
        {shortcuts.map((shortcut) => (
          <button
            key={shortcut.label}
            type="button"
            className="wf-calendar__shortcut"
            aria-pressed={value === shortcut.date}
            onClick={() => onChange(shortcut.date)}
          >
            {shortcut.label}
          </button>
        ))}
      </div>
      <div className="wf-calendar__header">
        <button type="button" className="wf-calendar__arrow" aria-label="Previous month" onClick={() => move(-1)}>
          ‹
        </button>
        <span className="wf-calendar__title">
          {monthName}
          <select
            className="wf-calendar__year"
            aria-label="Year"
            value={shown.year}
            onChange={(event) => setShown({ ...shown, year: Number(event.target.value) })}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </span>
        <button type="button" className="wf-calendar__arrow" aria-label="Next month" onClick={() => move(1)}>
          ›
        </button>
      </div>
      <div className="wf-calendar__grid">
        {WEEKDAYS.map((day) => (
          <span key={day} className="wf-calendar__weekday">
            {day}
          </span>
        ))}
        {monthDays(shown.year, shown.month).map((date, index) =>
          date === null ? (
            <span key={`blank-${index}`} />
          ) : (
            <button
              key={date}
              type="button"
              className="wf-calendar__day"
              aria-pressed={date === value}
              data-today={date === today || undefined}
              data-future={date > today || undefined}
              onClick={() => onChange(date)}
            >
              {parseDate(date).getDate()}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
