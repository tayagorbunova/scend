import { requireSession } from "@/lib/require-session";
import { NewStamp } from "./_components";

export default async function EditorPage() {
  await requireSession();

  return <NewStamp />;
}
