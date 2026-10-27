import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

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

    if (editorPath && isFocusLost()) {
      document.querySelector<HTMLElement>(`a[href="${CSS.escape(editorPath)}"]`)?.focus();
    }
  }, [isEditorOpen, pathname]);
}
