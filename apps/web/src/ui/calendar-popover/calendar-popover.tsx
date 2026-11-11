"use client";

import { getLocalTimeZone, today, type CalendarDate } from "@internationalized/date";
import { useState, type RefObject } from "react";
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  Dialog,
  I18nProvider,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
  ToggleButton,
  type Key,
} from "react-aria-components";
import popoverStyles from "../field/field-popover.module.css";
import { ChevronDownIcon } from "../icons";
import { OVERLAY_OFFSET } from "../popover/overlay-offset";
import surfaceStyles from "../popover/overlay-surface.module.css";
import type { PopoverPlacement } from "../popover/popover-trigger";
import styles from "./calendar-popover.module.css";

const LOCALE = "en-GB";

const YEARS_BACK = 20;

const YEARS_AHEAD = 5;

const MONTH = new Intl.DateTimeFormat(LOCALE, { month: "long" });

type CalendarPopoverProps = {
  triggerRef: RefObject<Element | null>;
  isOpen: boolean;
  placement: PopoverPlacement;
  value: CalendarDate;
  onChange: (value: CalendarDate) => void;
  onOpenChange: (isOpen: boolean) => void;
};

type DateCalendarProps = Pick<CalendarPopoverProps, "value" | "onChange">;

function listYears(shownYear: number) {
  const thisYear = today(getLocalTimeZone()).year;
  const years = Array.from(
    { length: YEARS_BACK + YEARS_AHEAD + 1 },
    (_, index) => thisYear - YEARS_BACK + index,
  );

  if (!years.includes(shownYear)) {
    years.push(shownYear);
    years.sort((a, b) => a - b);
  }

  return years.map((year) => ({ id: String(year), label: String(year) }));
}

function YearSelect({ year, onSelect }: { year: number; onSelect: (year: number) => void }) {
  function handleChange(key: Key | null) {
    if (key !== null) {
      onSelect(Number(key));
    }
  }

  return (
    <Select aria-label="Year" value={String(year)} onChange={handleChange}>
      <Button className={styles.year}>
        <SelectValue />
        <span className={styles.yearChevron}>
          <ChevronDownIcon />
        </span>
      </Button>
      <Popover
        className={`${surfaceStyles.surface} ${popoverStyles.popover} ${styles.yearPopover}`}
        placement="bottom"
        offset={OVERLAY_OFFSET}
      >
        <ListBox className={popoverStyles.listBox} items={listYears(year)}>
          {(item) => <ListBoxItem className={popoverStyles.option}>{item.label}</ListBoxItem>}
        </ListBox>
      </Popover>
    </Select>
  );
}

function DateCalendar({ value, onChange }: DateCalendarProps) {
  const [focusedDate, setFocusedDate] = useState(value);
  const todayDate = today(getLocalTimeZone());
  const shortcuts = [
    { label: "Today", date: todayDate },
    { label: "Yesterday", date: todayDate.subtract({ days: 1 }) },
  ];

  return (
    <div className={styles.calendar}>
      <div className={styles.shortcuts}>
        {shortcuts.map((shortcut) => (
          <ToggleButton
            key={shortcut.label}
            className={styles.shortcut}
            isSelected={value.compare(shortcut.date) === 0}
            onChange={() => onChange(shortcut.date)}
          >
            {shortcut.label}
          </ToggleButton>
        ))}
      </div>
      <Calendar
        aria-label="Date"
        value={value}
        focusedValue={focusedDate}
        autoFocus
        onFocusChange={setFocusedDate}
        onChange={onChange}
      >
        <header className={styles.header}>
          <Button slot="previous" className={styles.arrow} aria-label="Previous month">
            <span className={styles.previousIcon}>
              <ChevronDownIcon />
            </span>
          </Button>
          <span className={styles.title}>
            {MONTH.format(focusedDate.toDate(getLocalTimeZone()))}
            <YearSelect
              year={focusedDate.year}
              onSelect={(year) => setFocusedDate(focusedDate.set({ year }))}
            />
          </span>
          <Button slot="next" className={styles.arrow} aria-label="Next month">
            <span className={styles.nextIcon}>
              <ChevronDownIcon />
            </span>
          </Button>
        </header>
        <CalendarGrid className={styles.grid} weekdayStyle="short">
          <CalendarGridHeader>
            {(day) => (
              <CalendarHeaderCell className={styles.weekday}>{day.slice(0, 2)}</CalendarHeaderCell>
            )}
          </CalendarGridHeader>
          <CalendarGridBody>
            {(date) => <CalendarCell date={date} className={styles.day} />}
          </CalendarGridBody>
        </CalendarGrid>
      </Calendar>
    </div>
  );
}

export function CalendarPopover({
  triggerRef,
  isOpen,
  placement,
  value,
  onChange,
  onOpenChange,
}: CalendarPopoverProps) {
  return (
    <Popover
      triggerRef={triggerRef}
      isOpen={isOpen}
      placement={placement}
      offset={OVERLAY_OFFSET}
      className={`${surfaceStyles.surface} ${styles.popover}`}
      shouldCloseOnInteractOutside={(element) => !triggerRef.current?.contains(element)}
      onOpenChange={onOpenChange}
    >
      <Dialog aria-label="Choose a date" className={styles.dialog}>
        <I18nProvider locale={LOCALE}>
          <DateCalendar value={value} onChange={onChange} />
        </I18nProvider>
      </Dialog>
    </Popover>
  );
}
