import { addTransitionType, startTransition, useMemo } from "react";
import { SERVER_QUERY_KEY } from "@/fake-server/use-server-data";
import { NotFoundSignal, RedirectSignal } from "@/fake-server/signals";
import { getQueryClient } from "@/lib/query/get-query-client";
import { useBrowserLocation } from "./browser-location";

type NavigateOptions = {
  scroll?: boolean;
  transitionTypes?: string[];
};

function navigate(href: string, history: "push" | "replace", options: NavigateOptions = {}) {
  startTransition(() => {
    options.transitionTypes?.forEach(addTransitionType);

    if (history === "replace") {
      window.history.replaceState(null, "", href);
    } else {
      window.history.pushState(null, "", href);
    }
  });
}

const ROUTER = {
  push(href: string, options?: NavigateOptions) {
    navigate(href, "push", options);
  },
  replace(href: string, options?: NavigateOptions) {
    navigate(href, "replace", options);
  },
  back() {
    window.history.back();
  },
  forward() {
    window.history.forward();
  },
  refresh() {
    startTransition(() => {
      void getQueryClient().invalidateQueries({ queryKey: SERVER_QUERY_KEY });
    });
  },
  prefetch() {},
};

export function useRouter() {
  return ROUTER;
}

export function usePathname() {
  return useBrowserLocation().pathname;
}

export function useSearchParams() {
  const { search } = useBrowserLocation();

  return useMemo(() => new URLSearchParams(search), [search]);
}

export function useSelectedLayoutSegments() {
  return usePathname().split("/").filter(Boolean).slice(1);
}

export function redirect(href: string): never {
  throw new RedirectSignal(href);
}

export function notFound(): never {
  throw new NotFoundSignal();
}
