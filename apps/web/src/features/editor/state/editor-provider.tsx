"use client";

import type { Stamp } from "@scend/contracts";
import { createContext, use, useReducer, type Dispatch, type PropsWithChildren } from "react";
import { editorReducer, type EditorAction } from "./editor-reducer";
import { createEditorState, type EditorState } from "./editor-state";

const EditorStateContext = createContext<EditorState | null>(null);

const EditorDispatchContext = createContext<Dispatch<EditorAction> | null>(null);

type EditorProviderProps = PropsWithChildren<{
  stamp: Pick<Stamp, "design" | "photo">;
}>;

export function EditorProvider({ stamp, children }: EditorProviderProps) {
  const [state, dispatch] = useReducer(editorReducer, stamp, createEditorState);

  return (
    <EditorStateContext value={state}>
      <EditorDispatchContext value={dispatch}>{children}</EditorDispatchContext>
    </EditorStateContext>
  );
}

export function useEditorState() {
  const state = use(EditorStateContext);

  if (!state) {
    throw new Error("useEditorState must be used inside EditorProvider");
  }

  return state;
}

export function useEditorDispatch() {
  const dispatch = use(EditorDispatchContext);

  if (!dispatch) {
    throw new Error("useEditorDispatch must be used inside EditorProvider");
  }

  return dispatch;
}
