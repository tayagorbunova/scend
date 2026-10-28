"use client";

import { createContext, use, useState, type PropsWithChildren } from "react";
import { useStore } from "zustand";
import type { EditorState } from "../types/editor-state";
import { createEditorStore, type EditorStore, type EditorStoreApi } from "./editor-store";

const EditorStoreContext = createContext<EditorStoreApi | null>(null);

type EditorProviderProps = PropsWithChildren<{
  createInitialState: () => EditorState;
}>;

export function EditorProvider({ createInitialState, children }: EditorProviderProps) {
  const [store] = useState(() => createEditorStore(createInitialState()));

  return <EditorStoreContext value={store}>{children}</EditorStoreContext>;
}

export function useEditorStore<T>(selector: (state: EditorStore) => T) {
  const store = use(EditorStoreContext);

  if (!store) {
    throw new Error("useEditorStore must be used inside EditorProvider");
  }

  return useStore(store, selector);
}

export function useEditorActions() {
  return useEditorStore((state) => state.actions);
}
