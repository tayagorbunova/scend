import { useSyncExternalStore } from "react";

function subscribeToNothing() {
  return () => {};
}

export function useIsHydrating() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => false,
    () => true,
  );
}
