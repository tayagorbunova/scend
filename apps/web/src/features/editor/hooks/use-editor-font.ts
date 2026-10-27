import { useEffect, useState } from "react";
import { fraunces } from "@/styles/fonts";
import type { LoadStatus } from "../helpers/load-status";

export function useEditorFont() {
  const [status, setStatus] = useState<LoadStatus>("loading");

  // Canvas text doesn't redraw when a font arrives: https://konvajs.org/docs/sandbox/Custom_Font.html
  useEffect(() => {
    let isCancelled = false;

    document.fonts
      .load(`400 24px ${fraunces.style.fontFamily}`)
      .then((faces) => {
        if (!isCancelled) {
          setStatus(faces.length > 0 ? "ready" : "error");
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setStatus("error");
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  return status;
}
