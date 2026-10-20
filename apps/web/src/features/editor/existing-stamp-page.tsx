import type { Stamp } from "@scend/contracts";
import { EditorContentTransition } from "./editor-content-transition";
import { ExistingStampEditor } from "./existing-stamp-editor";
import { getStamp } from "./get-stamp";

type ExistingStampPageProps = {
  id: Stamp["id"];
};

export async function ExistingStampPage({ id }: ExistingStampPageProps) {
  const stamp = await getStamp(id);

  return (
    <EditorContentTransition>
      <ExistingStampEditor stamp={stamp} />
    </EditorContentTransition>
  );
}
