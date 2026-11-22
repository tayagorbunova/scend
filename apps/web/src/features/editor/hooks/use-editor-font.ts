import { useEffect, useState } from "react";
import { fraunces } from "@/styles/fonts";
import type { LoadStatus } from "../helpers/load-status";

export function useEditorFont() {
  const [status, setStatus] = useState<LoadStatus>("loading");

  useEffect(() => {
    let isCancelled = false;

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
