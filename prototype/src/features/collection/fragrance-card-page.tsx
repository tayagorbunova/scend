import type { Stamp } from "@scend/contracts";
import { useStamp } from "@/features/editor";
import { EditorContentTransition } from "@/features/editor/editor-content-transition";
import { useDocumentTitle } from "@/lib/use-document-title";
import { FragranceCard } from "./fragrance-card";

type FragranceCardPageProps = {
  id: Stamp["id"];
};

export function FragranceCardPage({ id }: FragranceCardPageProps) {
  const stamp = useStamp(id);

  useDocumentTitle(stamp.fragrance.name);

  return (
    <EditorContentTransition>
      <FragranceCard stamp={stamp} />
    </EditorContentTransition>
  );
}
