import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/api-error";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { draftFromWear, emptyDraft, toWriteRequest, useRecentStampIds, type Draft } from "./draft";
import { PanelLoading, PanelNotFound } from "./panel-states";
import { WEARS_QUERY_KEY, useStampsById, type WearLog } from "./shared";
import { TicketPanel } from "./ticket-panel";
import type { Wear } from "./wear";
import "@/lab/wear-log-pickers/pickers.css";
import "./wear-form.css";

const NOT_FOUND = 404;

type WearPanelProps = {
  log: WearLog;
};

export function WearPanel({ log }: WearPanelProps) {
  const editedId = log.drafting.kind === "edit" ? log.drafting.id : null;

  return (
    <section className="wl-form-panel wf-panel" aria-label={editedId ? "Edit wear" : "New wear"}>
      {editedId ? <EditWearPanel key={editedId} id={editedId} log={log} /> : <NewWearPanel log={log} />}
    </section>
  );
}

function useWearForm(log: WearLog) {
  const queryClient = useQueryClient();
  const { stamps, byId } = useStampsById();
  const recentIds = useRecentStampIds(log.wears, stamps);

  // Only the History list refreshes: refreshing the edited wear too would flash "not found" after a delete.
  async function finish() {
    await queryClient.invalidateQueries({ queryKey: WEARS_QUERY_KEY, exact: true });
    log.close();
  }

  return { collection: stamps, byId, recentIds, finish };
}

function NewWearPanel({ log }: WearPanelProps) {
  const form = useWearForm(log);

  async function handleSave(draft: Draft) {
    await requestFromBrowser("/wears", { method: "POST", json: toWriteRequest(draft) });
    await form.finish();
  }

  return (
    <TicketPanel
      isEditing={false}
      initialDraft={emptyDraft()}
      collection={form.collection}
      byId={form.byId}
      recentIds={form.recentIds}
      onSave={handleSave}
      onLeave={log.close}
    />
  );
}

type EditWearPanelProps = WearPanelProps & {
  id: Wear["id"];
};

function EditWearPanel({ id, log }: EditWearPanelProps) {
  const form = useWearForm(log);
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
    return <PanelLoading onLeave={log.close} />;
  }

  if (query.status === "error") {
    return <PanelNotFound onLeave={log.close} />;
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
      onLeave={log.close}
    />
  );
}
