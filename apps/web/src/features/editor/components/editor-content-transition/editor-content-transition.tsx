import { ViewTransition, type PropsWithChildren } from "react";

export function EditorContentTransition({ children }: PropsWithChildren) {
  return (
    <ViewTransition name="editor-content" share="editor-content-crossfade" default="none">
      {children}
    </ViewTransition>
  );
}
