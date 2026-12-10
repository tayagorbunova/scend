import {
  createContext,
  startTransition,
  use,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";
import { createPath, Router, type Navigator, type To } from "react-router";

type BrowserLocation = {
  pathname: string;
  search: string;
  hash: string;
};

const listeners = new Set<() => void>();

function readLocation(): BrowserLocation {
  const { pathname, search, hash } = window.location;

  return { pathname, search, hash };
}

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

for (const method of ["pushState", "replaceState"] as const) {
  const original = window.history[method].bind(window.history);

  window.history[method] = (...args: Parameters<History["pushState"]>) => {
    original(...args);
    notify();
  };
}

window.addEventListener("popstate", notify);

function toHref(to: To) {
  return typeof to === "string" ? to : createPath(to);
}

const navigator: Navigator = {
  createHref: toHref,
  go: (delta) => window.history.go(delta),
  push: (to) => window.history.pushState(null, "", toHref(to)),
  replace: (to) => window.history.replaceState(null, "", toHref(to)),
};

const LocationContext = createContext<BrowserLocation | null>(null);

export function BrowserLocationRouter({ children }: PropsWithChildren) {
  const [location, setLocation] = useState(readLocation);

  useEffect(() => {
    function handleChange() {
      startTransition(() => setLocation(readLocation()));
    }

    listeners.add(handleChange);
    handleChange();

    return () => {
      listeners.delete(handleChange);
    };
  }, []);

  return (
    <LocationContext value={location}>
      <Router location={location} navigator={navigator}>
        {children}
      </Router>
    </LocationContext>
  );
}

export function useBrowserLocation() {
  const location = use(LocationContext);

  if (!location) {
    throw new Error("useBrowserLocation needs BrowserLocationRouter above it");
  }

  return location;
}
