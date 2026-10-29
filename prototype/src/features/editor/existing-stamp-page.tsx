import type { Stamp } from "@scend/contracts";
import { useDocumentTitle } from "@/lib/use-document-title";
import { EditorContentTransition } from "./editor-content-transition";
import { ExistingStampEditor } from "./existing-stamp-editor";
import { useStamp } from "./use-stamp";

type ExistingStampPageProps = {
  id: Stamp["id"];
};

export function ExistingStampPage({ id }: ExistingStampPageProps) {
  const stamp = useStamp(id);

  useDocumentTitle(stamp.fragrance.name);

  return (
    <EditorContentTransition>
      <ExistingStampEditor stamp={stamp} />
    </EditorContentTransition>
  );
}
