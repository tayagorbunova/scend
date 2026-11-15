import { useParams } from "react-router";
import { useRouter } from "next/navigation";
import { EditorContentTransition } from "@/features/editor/editor-content-transition";
import { useWearLog } from "@/features/wear-log/shared";
import { WearPanel } from "@/features/wear-log/wear-panel";
import { fragranceLogPath } from "@/lib/routes";
import "@/features/wear-log/wear-log.css";

// The wear form in the collection's side panel, opened from a fragrance card's log; closing goes back to that log.
export function FragranceWearRoute() {
  const { id = "", wearId } = useParams();
  const router = useRouter();
  const log = useWearLog();

  return (
    <EditorContentTransition>
      <WearPanel
        editedId={wearId ?? null}
        pickedStampIds={[id]}
        wears={log.wears}
        onClose={() => router.push(fragranceLogPath(id))}
      />
    </EditorContentTransition>
  );
}
