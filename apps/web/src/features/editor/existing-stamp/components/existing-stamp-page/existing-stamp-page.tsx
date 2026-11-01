import type { Stamp } from "@scend/contracts";
import { getStamp, PanelContentTransition } from "@/features/collection";
import { ExistingStampEditor } from "../existing-stamp-editor/existing-stamp-editor";

type ExistingStampPageProps = {
  id: Stamp["id"];
};

export async function ExistingStampPage({ id }: ExistingStampPageProps) {
  const stamp = await getStamp(id);

  return (
    <PanelContentTransition>
      <ExistingStampEditor stamp={stamp} />
    </PanelContentTransition>
  );
}
