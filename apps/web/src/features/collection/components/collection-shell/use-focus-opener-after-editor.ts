import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { EDITOR_ROUTE } from "@/lib/routes";

function isFocusLost() {
  return document.activeElement === null || document.activeElement === document.body;
}

export function useFocusOpenerAfterEditor(isEditorOpen: boolean) {
  const pathname = usePathname();
  const editorPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (isEditorOpen) {
      editorPathRef.current = pathname;
      return;
    }

    const editorPath = editorPathRef.current;

    editorPathRef.current = null;

    if (!editorPath || !isFocusLost()) {
      return;
    }

    const opener =
      document.querySelector<HTMLElement>(`a[href="${CSS.escape(editorPath)}"]`) ??
      document.querySelector<HTMLElement>(`a[href="${EDITOR_ROUTE}"]`);

    opener?.focus();
  }, [isEditorOpen, pathname]);
}
