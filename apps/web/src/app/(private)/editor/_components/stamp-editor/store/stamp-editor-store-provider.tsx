"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { INITIAL_STAMP } from "../constants";
import type { StampDesign } from "@scend/contracts";
import { createStampEditorStore, type StampEditorStore } from "./stamp-editor-store";

type StampEditorStoreApi = ReturnType<typeof createStampEditorStore>;

const StampEditorStoreContext = createContext<StampEditorStoreApi | null>(null);

type StampEditorStoreProviderProps = {
  children: ReactNode;
  initialStamp?: StampDesign;
};

/**
 * Follows Zustand's Next.js guidance: create the store inside a provider so
 * server requests don't share a module-level store. Initialize it with the same
 * data on the server and client to avoid hydration mismatches, and use context
 * to share that instance with the editor's components.
 * https://zustand.docs.pmnd.rs/learn/guides/nextjs
 */

export function StampEditorStoreProvider({
  children,
  initialStamp = INITIAL_STAMP,
}: StampEditorStoreProviderProps) {
  const [store] = useState(() => createStampEditorStore(initialStamp));

  return (
    <StampEditorStoreContext.Provider value={store}>{children}</StampEditorStoreContext.Provider>
  );
}

export function useStampEditorStore<T>(selector: (state: StampEditorStore) => T): T {
  const store = useContext(StampEditorStoreContext);

  if (!store) {
    throw new Error("useStampEditorStore must be used within StampEditorStoreProvider");
  }

  return useStore(store, selector);
}
