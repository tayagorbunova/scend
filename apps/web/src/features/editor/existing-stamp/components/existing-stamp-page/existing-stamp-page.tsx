import type { Stamp } from "@scend/contracts";
import { EditorContentTransition } from "../../../components/editor-content-transition/editor-content-transition";
import { ExistingStampEditor } from "../existing-stamp-editor/existing-stamp-editor";
import { getStamp } from "../../../helpers/get-stamp";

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
