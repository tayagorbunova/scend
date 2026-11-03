import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSearchParams } from "react-router";
import type { Stamp } from "@scend/contracts";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { useSavedStamps } from "@/features/collection/use-saved-stamps";
import { CheckIcon } from "@/ui/icons";
import { ChoiceButton } from "../wear-log-pickers/pickers";
import { MOCK_WEARS, daysAgo, type Wear } from "./mock-wears";
import { EMOJI, capitalise } from "./options";

const LOAD_MS = 700;
const DAYS_PER_PAGE = 14;

export type SavedStamp = Stamp;

export function useStampsById() {
  const stamps = useSavedStamps();

  return { stamps, byId: new Map(stamps.map((stamp) => [stamp.id, stamp])) };
}

export type Draft = Omit<Wear, "id" | "addedAt">;

export function emptyDraft(stampIds: string[] = []): Draft {
  return {
    date: daysAgo(0),
    stampIds,
    occasion: null,
    moods: [],
    weather: [],
    temperature: null,
    timeOfDay: null,
    note: "",
  };
}

type Drafting = { kind: "closed" } | { kind: "new" } | { kind: "edit"; id: string };

export function useWearLog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const preset = searchParams.get("fragrance");
  const [wears, setWears] = useState(MOCK_WEARS);
  const [shownDays, setShownDays] = useState(DAYS_PER_PAGE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [drafting, setDrafting] = useState<Drafting>(preset ? { kind: "new" } : { kind: "closed" });
  const [draft, setDraft] = useState(() => emptyDraft(preset ? [preset] : []));
  const oldest = daysAgo(shownDays);
  const visible = wears.filter((wear) => wear.date > oldest);
  const hasMore = visible.length < wears.length;

  function loadMore() {
    if (isLoadingMore || !hasMore) {
      return;
    }

    setIsLoadingMore(true);
    setTimeout(() => {
      setShownDays((days) => days + DAYS_PER_PAGE);
      setIsLoadingMore(false);
    }, LOAD_MS);
  }

  function startNew(stampIds: string[] = []) {
    setDraft(emptyDraft(stampIds));
    setDrafting({ kind: "new" });
  }

  function startEditing(wear: Wear) {
    const { id: _id, addedAt: _addedAt, ...rest } = wear;

    setDraft(rest);
    setDrafting({ kind: "edit", id: wear.id });
  }

  function close() {
    setDrafting({ kind: "closed" });
    setDraft(emptyDraft());

    if (preset) {
      setSearchParams({}, { replace: true });
    }
  }

  function save() {
    if (drafting.kind === "edit") {
      setWears((current) => current.map((wear) => (wear.id === drafting.id ? { ...wear, ...draft } : wear)));
    } else {
      setWears((current) => [{ ...draft, id: crypto.randomUUID(), addedAt: Date.now() }, ...current]);
    }

    close();
  }

  return {
    wears,
    days: groupByDay(visible),
    hasMore,
    isLoadingMore,
    loadMore,
    drafting,
    draft,
    setDraft,
    startNew,
    startEditing,
    close,
    save,
  };
}

export type WearLog = ReturnType<typeof useWearLog>;

export type Day = { date: string; wears: Wear[] };

export function groupByDay(wears: Wear[]): Day[] {
  const sorted = [...wears].sort((a, b) => (a.date === b.date ? b.addedAt - a.addedAt : a.date < b.date ? 1 : -1));
  const days: Day[] = [];

  for (const wear of sorted) {
    const last = days.at(-1);

    if (last?.date === wear.date) {
      last.wears.push(wear);
    } else {
      days.push({ date: wear.date, wears: [wear] });
    }
  }

  return days;
}

export function parseDate(date: string) {
  return new Date(`${date}T00:00:00`);
}

export function formatDay(date: string) {
  if (date === daysAgo(0)) {
    return "Today";
  }

  if (date === daysAgo(1)) {
    return "Yesterday";
  }

  const parsed = parseDate(date);
  const sameYear = parsed.getFullYear() === new Date().getFullYear();

  return parsed.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

export function answerParts(wear: Pick<Wear, "timeOfDay" | "occasion" | "moods" | "weather" | "temperature">, withEmoji = false) {
  const word = (value: string) => (withEmoji ? `${EMOJI[value]} ${value}` : value);
  const weather = [...wear.weather, ...(wear.temperature ? [wear.temperature] : [])];

  return [
    wear.timeOfDay && word(wear.timeOfDay),
    wear.occasion && word(wear.occasion),
    wear.moods.length > 0 && wear.moods.map(word).join(", "),
    weather.length > 0 && weather.map(word).join(", "),
  ]
    .filter((part): part is string => Boolean(part))
    .map(capitalise);
}

type ChipGroupProps<T extends string> = {
  label: string;
  options: readonly T[];
  selected: T[];
  isMultiple: boolean;
  onChange: (selected: T[]) => void;
};

export function ChipGroup<T extends string>({ label, options, selected, isMultiple, onChange }: ChipGroupProps<T>) {
  function toggle(option: T) {
    if (selected.includes(option)) {
      onChange(selected.filter((value) => value !== option));
    } else {
      onChange(isMultiple ? [...selected, option] : [option]);
    }
  }

  return (
    <fieldset className="wl-question">
      <legend className="wl-question__label">
        <span className="wl-question__text">{label}</span>
        {isMultiple && <span className="wl-question__hint"> · pick any</span>}
      </legend>
      <div className="wl-chips">
        {options.map((option) => (
          <ChoiceButton
            key={option}
            option={option}
            isSelected={selected.includes(option)}
            onPress={() => toggle(option)}
          />
        ))}
      </div>
    </fieldset>
  );
}

export function single<T>(value: T | null): T[] {
  return value === null ? [] : [value];
}

type StampPickerProps = {
  stamps: SavedStamp[];
  selected: string[];
  onChange: (selected: string[]) => void;
};

export function StampPicker({ stamps, selected, onChange }: StampPickerProps) {
  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((value) => value !== id) : [...selected, id]);
  }

  return (
    <div className="wl-picker">
      {stamps.map((stamp) => (
        <button
          key={stamp.id}
          type="button"
          className="wl-picker__stamp"
          aria-pressed={selected.includes(stamp.id)}
          onClick={() => toggle(stamp.id)}
        >
          <span className="wl-picker__thumb">
            <StampThumbnail stamp={stamp} />
            {selected.includes(stamp.id) && (
              <span className="wl-picker__check" aria-hidden="true">
                <CheckIcon />
              </span>
            )}
          </span>
          <span className="wl-picker__name">{stamp.fragrance.name}</span>
        </button>
      ))}
    </div>
  );
}

export function LayeringNote({ stampIds, byId }: { stampIds: string[]; byId: Map<string, SavedStamp> }) {
  if (stampIds.length < 2) {
    return null;
  }

  return (
    <p className="wl-layering">
      <span className="wl-layering__tag">Layering</span>{" "}
      {stampIds.map((id) => byId.get(id)?.fragrance.name).join(" + ")}
    </p>
  );
}

type StampStackProps = {
  stampIds: string[];
  byId: Map<string, SavedStamp>;
  style?: CSSProperties;
};

export function StampStack({ stampIds, byId, style }: StampStackProps) {
  return (
    <span className="wl-stack" style={style} data-count={stampIds.length}>
      {stampIds.map((id, index) => {
        const stamp = byId.get(id);

        return stamp ? (
          <span key={id} className="wl-stack__stamp" style={{ "--wl-index": index } as CSSProperties}>
            <StampThumbnail stamp={stamp} />
          </span>
        ) : null;
      })}
    </span>
  );
}

export function WearNames({ stampIds, byId }: { stampIds: string[]; byId: Map<string, SavedStamp> }) {
  const names = stampIds.map((id) => byId.get(id)?.fragrance.name ?? "Deleted stamp");

  return (
    <span className="wl-names">
      {names.map((name, index) => (
        <span key={name}>
          {index > 0 && <span className="wl-names__plus"> + </span>}
          {name}
        </span>
      ))}
      {names.length > 1 && <span className="wl-names__layered">layered</span>}
    </span>
  );
}

type LoadMoreProps = {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
};

export function LoadMore({ hasMore, isLoading, onLoadMore }: LoadMoreProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        onLoadMore();
      }
    });

    observer.observe(element);

    return () => observer.disconnect();
  });

  return (
    <p ref={ref} className="wl-more" role="status">
      {hasMore ? (isLoading ? "Loading earlier wears…" : "") : "That's every wear."}
    </p>
  );
}
