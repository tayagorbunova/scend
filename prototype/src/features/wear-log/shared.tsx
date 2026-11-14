import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useLocation } from "react-router";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { useRouter } from "next/navigation";
import { WEAR_LOG_PATH } from "@/components/site-header/app-nav";
import type { Stamp } from "@scend/contracts";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { useSavedStamps } from "@/features/collection/use-saved-stamps";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { daysAgo, type Wear, type WearPage } from "./wear";
import { EMOJI, capitalise } from "./options";
export type SavedStamp = Stamp;

export function useStampsById() {
  const stamps = useSavedStamps();

  return { stamps, byId: new Map(stamps.map((stamp) => [stamp.id, stamp])) };
}

export const NEW_WEAR_PATH = `${WEAR_LOG_PATH}/new`;
const EDIT_WEAR_PATH = `${WEAR_LOG_PATH}/`;

type Drafting = { kind: "closed" } | { kind: "new" } | { kind: "edit"; id: string };

export const WEARS_QUERY_KEY = ["wears"];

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
    queryKey: WEARS_QUERY_KEY,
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
  const sorted = [...wears].sort((a, b) => {
    if (a.wornOn !== b.wornOn) {
      return a.wornOn < b.wornOn ? 1 : -1;
    }

    return a.createdAt < b.createdAt ? 1 : -1;
  });
  const days: Day[] = [];

  for (const wear of sorted) {
    const last = days.at(-1);

    if (last?.date === wear.wornOn) {
      last.wears.push(wear);
    } else {
      days.push({ date: wear.wornOn, wears: [wear] });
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

export function answerParts(wear: Pick<Wear, "timesOfDay" | "occasions" | "moods" | "weather" | "temperatures">, withEmoji = false) {
  const word = (value: string) => (withEmoji ? `${EMOJI[value]} ${value}` : value);
  const weather = [...wear.weather, ...wear.temperatures];

  return [
    wear.timesOfDay.length > 0 && wear.timesOfDay.map(word).join(", "),
    wear.occasions.length > 0 && wear.occasions.map(word).join(", "),
    wear.moods.length > 0 && wear.moods.map(word).join(", "),
    weather.length > 0 && weather.map(word).join(", "),
  ]
    .filter((part): part is string => Boolean(part))
    .map(capitalise);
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
