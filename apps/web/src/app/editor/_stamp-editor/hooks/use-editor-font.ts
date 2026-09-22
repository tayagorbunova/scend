"use client";

import { useEffect, useState } from "react";
import { fraunces } from "@/styles/fonts";

export type FontStatus = "loading" | "ready" | "error";

/**
 * Canvas text doesn't automatically redraw when a font finishes loading.
 * Wait for Fraunces before rendering so Konva measures and draws text with
 * the intended font instead of a fallback.
 * https://konvajs.org/docs/sandbox/Custom_Font.html
 */

export function useEditorFont(): FontStatus {
  const [status, setStatus] = useState<FontStatus>("loading");

  useEffect(() => {
    let cancelled = false;

    async function loadFont() {
      try {
        const faces = await document.fonts.load(`400 24px ${fraunces.style.fontFamily}`);

        if (!faces.length) {
          throw new Error("Fraunces is unavailable");
        }

        if (!cancelled) {
          setStatus("ready");
        }
      } catch {
        if (!cancelled) {
          setStatus("error");
        }
      }
    }

    void loadFont();

    return () => {
      cancelled = true;
    };
  }, []);

  return status;
}
