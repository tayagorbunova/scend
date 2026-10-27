import { useEffect, useState } from "react";
import { fraunces } from "@/styles/fonts";
import type { LoadStatus } from "../helpers/load-status";

export function useEditorFont() {
  const [status, setStatus] = useState<LoadStatus>("loading");

  // Canvas text doesn't redraw when a font arrives: https://konvajs.org/docs/sandbox/Custom_Font.html
  useEffect(() => {
    let isCancelled = false;

    // The family list also names next/font's local(Arial) fallback, and load() rejects if any face fails.
    const [family] = fraunces.style.fontFamily.split(",");

    document.fonts
      .load(`400 24px ${family}`)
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
