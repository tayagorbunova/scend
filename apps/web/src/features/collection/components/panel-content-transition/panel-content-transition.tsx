import { ViewTransition, type PropsWithChildren } from "react";
import "./panel-content-transitions.css";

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
