"use client";

import { createContext, use, useState, type PropsWithChildren } from "react";
import { useStore } from "zustand";
import { resolveLayerOrder, type LayerKey } from "../../../lab/layers/layer-order";
import { applyLayerState } from "../../../lab/layers/layer-states";
import { useExploration } from "../../../lab/use-exploration";
import type { EditorState } from "../types/editor-state";
import { createEditorStore, type EditorStore, type EditorStoreApi } from "./editor-store";

const EditorStoreContext = createContext<EditorStoreApi | null>(null);

type LayerOrderContextValue = {
  order: LayerKey[] | null;
  setOrder: (order: LayerKey[]) => void;
};

const LayerOrderContext = createContext<LayerOrderContextValue | null>(null);

type EditorProviderProps = PropsWithChildren<{
  createInitialState: () => EditorState;
}>;

export function EditorProvider({ createInitialState, children }: EditorProviderProps) {
  const { current, key } = useExploration("layers");

  return (
    <LayerStateProvider key={key} createInitialState={() => applyLayerState(current, createInitialState())}>
      {children}
    </LayerStateProvider>
  );
}

function LayerStateProvider({ createInitialState, children }: EditorProviderProps) {
  const [store] = useState(() => createEditorStore(createInitialState()));
  const [order, setOrder] = useState<LayerKey[] | null>(null);

  return (
    <EditorStoreContext value={store}>
      <LayerOrderContext value={{ order, setOrder }}>{children}</LayerOrderContext>
    </EditorStoreContext>
  );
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

export function useLayerOrder() {
  const context = use(LayerOrderContext);
  const photos = useEditorStore((state) => state.photos);
  const texts = useEditorStore((state) => state.texts);
  const border = useEditorStore((state) => state.border);

  if (!context) {
    throw new Error("useLayerOrder must be used inside EditorProvider");
  }

  return {
    order: resolveLayerOrder(context.order, { photos, texts, border }),
    setOrder: context.setOrder,
  };
}
