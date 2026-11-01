import { ViewTransition, type PropsWithChildren } from "react";

export function PanelContentTransition({ children }: PropsWithChildren) {
  return (
    <ViewTransition
      name="collection-panel-content"
      share="collection-panel-crossfade"
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
