import { EditorContentTransition } from "../editor-content-transition/editor-content-transition";
import { NewStamp } from "../../new-stamp/components/new-stamp/new-stamp";

export function NewStampPage() {
  return (
    <EditorContentTransition>
      <NewStamp />
    </EditorContentTransition>
  );
}
