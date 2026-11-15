import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/api-error";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { draftFromWear, emptyDraft, toWriteRequest, useRecentStampIds, type Draft } from "./draft";
import { PanelLoading, PanelNotFound } from "./panel-states";
import { WEARS_QUERY_KEY, useStampsById } from "./shared";
import { TicketPanel } from "./ticket-panel";
import type { Wear } from "./wear";
import "./pickers.css";
import "./wear-form.css";

const NOT_FOUND = 404;

type FormContext = {
  wears: Wear[];
  onClose: () => void;
};

type WearPanelProps = FormContext & {
  editedId: Wear["id"] | null;
  pickedStampIds?: string[];
};

// The caller decides where closing leads: History closes to its own page, the fragrance card back to its log.
export function WearPanel({ editedId, pickedStampIds, ...context }: WearPanelProps) {
  return (
    <section className="wl-form-panel wf-panel" aria-label={editedId ? "Edit wear" : "New wear"}>
      {editedId ? (
        <EditWearPanel key={editedId} id={editedId} {...context} />
      ) : (
        <NewWearPanel pickedStampIds={pickedStampIds} {...context} />
      )}
    </section>
  );
}

function useWearForm({ wears, onClose }: FormContext) {
  const queryClient = useQueryClient();
  const { stamps, byId } = useStampsById();
  const recentIds = useRecentStampIds(wears, stamps);

  // Only the wears list refreshes: refreshing the edited wear too would flash "not found" after a delete.
  async function finish() {
    await queryClient.invalidateQueries({ queryKey: WEARS_QUERY_KEY, exact: true });
    onClose();
  }

  return { collection: stamps, byId, recentIds, finish };
}

type NewWearPanelProps = FormContext & Pick<WearPanelProps, "pickedStampIds">;

function NewWearPanel({ pickedStampIds = [], ...context }: NewWearPanelProps) {
  const form = useWearForm(context);

  async function handleSave(draft: Draft) {
    await requestFromBrowser("/wears", { method: "POST", json: toWriteRequest(draft) });
    await form.finish();
  }

  return (
    <TicketPanel
      isEditing={false}
      initialDraft={{ ...emptyDraft(), stampIds: pickedStampIds }}
      collection={form.collection}
      byId={form.byId}
      recentIds={form.recentIds}
      onSave={handleSave}
      onLeave={context.onClose}
    />
  );
}

type EditWearPanelProps = FormContext & {
  id: Wear["id"];
};

function EditWearPanel({ id, ...context }: EditWearPanelProps) {
  const form = useWearForm(context);
  const path = `/wears/${encodeURIComponent(id)}` as const;
  const query = useQuery({
    queryKey: [...WEARS_QUERY_KEY, id],
    queryFn: () => requestFromBrowser<Wear>(path),
    gcTime: 0,
    retry: false,
    throwOnError: (error) => !(error instanceof ApiError && error.status === NOT_FOUND),
  });

  async function handleSave(draft: Draft) {
    await requestFromBrowser(path, { method: "PUT", json: toWriteRequest(draft) });
    await form.finish();
  }

  async function handleDelete() {
    await requestFromBrowser(path, { method: "DELETE" });
    await form.finish();
  }

  if (query.status === "pending") {
    return <PanelLoading onLeave={context.onClose} />;
  }

  if (query.status === "error") {
    return <PanelNotFound onLeave={context.onClose} />;
  }

  return (
    <TicketPanel
      isEditing
      initialDraft={draftFromWear(query.data)}
      collection={form.collection}
      byId={form.byId}
      recentIds={form.recentIds}
      onSave={handleSave}
      onDelete={handleDelete}
      onLeave={context.onClose}
    />
  );
}
