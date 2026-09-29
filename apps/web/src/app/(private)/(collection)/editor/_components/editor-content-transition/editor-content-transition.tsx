import { ViewTransition, type PropsWithChildren } from "react";

export default function EditorContentTransition({ children }: PropsWithChildren) {
  return (
    <ViewTransition
      name="collection-editor-content"
      share="collection-content-crossfade"
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
