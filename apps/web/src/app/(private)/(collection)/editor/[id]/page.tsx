import { EditorContentTransition, ExistingStampEditor } from "../_components";

export default async function ExistingStampEditorPage({ params }: PageProps<"/editor/[id]">) {
  const { id } = await params;

  return (
    <EditorContentTransition>
      <ExistingStampEditor id={id} />
    </EditorContentTransition>
  );
}
