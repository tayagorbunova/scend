import { EditorContentTransition } from "./editor-content-transition";
import { NewStamp } from "./new-stamp/new-stamp";

export function NewStampPage() {
  return (
    <EditorContentTransition>
      <NewStamp />
    </EditorContentTransition>
  );
}
