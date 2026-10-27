import { EditorContentTransition } from "../../../components/editor-content-transition/editor-content-transition";
import { NewStamp } from "../new-stamp/new-stamp";

export function NewStampPage() {
  return (
    <EditorContentTransition>
      <NewStamp />
    </EditorContentTransition>
  );
}
