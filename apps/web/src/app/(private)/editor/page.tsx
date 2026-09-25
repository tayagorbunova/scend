import { requireSession } from "@/lib/require-session";
import { StampEditorScreen } from "./_components";
import { INITIAL_STAMP } from "./_components/stamp-editor/constants";

export default async function EditorPage() {
  await requireSession();

  return <StampEditorScreen editedStamp={{ kind: "new" }} initialDesign={INITIAL_STAMP} />;
}
