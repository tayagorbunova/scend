import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useLocation } from "react-router";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { useRouter } from "next/navigation";
import { WEAR_LOG_PATH } from "@/lab/app-nav/app-nav";
import type { Stamp } from "@scend/contracts";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { useSavedStamps } from "@/features/collection/use-saved-stamps";
import { Button } from "@/ui/button";
import { CheckIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { ChoiceButton } from "@/lab/wear-log-pickers/pickers";
import { daysAgo, type Wear } from "./mock-wears";
import { EMOJI, capitalise } from "./options";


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

export const NEW_WEAR_PATH = `${WEAR_LOG_PATH}/new`;
const EDIT_WEAR_PATH = `${WEAR_LOG_PATH}/`;

type Drafting = { kind: "closed" } | { kind: "new" } | { kind: "edit"; id: string };

type WearPage = { items: Wear[]; nextCursor: string | null };

// The open panel is a route, like the editor on the collection, so opening and closing it runs a view transition.
function draftingFromPath(pathname: string): Drafting {
  if (pathname === NEW_WEAR_PATH) {
    return { kind: "new" };
  }

  if (pathname.startsWith(EDIT_WEAR_PATH)) {
    return { kind: "edit", id: pathname.slice(EDIT_WEAR_PATH.length) };
  }

  return { kind: "closed" };
}

export function useWearLog() {
  const { pathname } = useLocation();
  const router = useRouter();
  const query = useInfiniteQuery({
    queryKey: ["wears"],
    queryFn: ({ pageParam }) =>
      requestFromBrowser<WearPage>(pageParam === null ? "/wears" : `/wears?cursor=${encodeURIComponent(pageParam)}`),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
  const wears = query.data?.pages.flatMap((page) => page.items) ?? [];
  let load: "ready" | "loading" | "failed" = "ready";
  let more: "idle" | "loading" | "failed" = "idle";

  if (query.status === "pending") {
    load = "loading";
  } else if (query.status === "error") {
    load = "failed";
  }

  if (query.isFetchingNextPage) {
    more = "loading";
  } else if (query.isFetchNextPageError) {
    more = "failed";
  }

  return {
    wears,
    days: groupByDay(wears),
    load,
    retryLoad: () => void query.refetch(),
    hasMore: query.hasNextPage,
    more,
    loadMore: () => void query.fetchNextPage(),
    retryMore: () => void query.fetchNextPage(),
    drafting: draftingFromPath(pathname),
    startNew: () => router.push(NEW_WEAR_PATH),
    startEditing: (wear: Wear) => router.push(`${EDIT_WEAR_PATH}${wear.id}`),
    close: () => router.push(WEAR_LOG_PATH),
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
  status: "idle" | "loading" | "failed";
  onLoadMore: () => void;
  onRetry: () => void;
};

export function LoadMore({ hasMore, status, onLoadMore, onRetry }: LoadMoreProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;

    if (!element || !hasMore || status !== "idle") {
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
    <div ref={ref} className="wl-more">
      <p role="status" className="wl-more__status">
        {status === "loading" && "Loading earlier wears…"}
        {!hasMore && status === "idle" && <VisuallyHidden>No earlier wears.</VisuallyHidden>}
      </p>
      {status === "failed" && (
        <div className="wl-more__failed">
          <Message kind="alert">Couldn't load earlier wears.</Message>
          <Button variant="secondary" onPress={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
