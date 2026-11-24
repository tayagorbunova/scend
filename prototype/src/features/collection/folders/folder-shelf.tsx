import type { Folder, FolderSummary, FolderSummaryList, Stamp, StampList, WriteFolderRequest } from "@scend/contracts";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { OrderGrid } from "@/lab/stamp-order/order-grid";
import { useExploration } from "@/lab/use-exploration";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { Button } from "@/ui/button";
import { DraftGrid } from "./draft-grid";
import { ENVELOPE_STYLE, Envelope } from "./envelope";
import { DraftsHeader, FolderHeader, MakingHeader } from "./folder-controls";
import { toPastel } from "./folder-tints";
import { MakingSearch, MakingTile, NEW_FOLDER_COLOUR, PickGrid, matchesQuery, type Making } from "./making";
import { NewFolder } from "./shelf-items";
import "./folder-shelf.css";

const FOLDER_TRANSITION = "folder";
const MAKING_TRANSITION = "making";
const DRAFTS_ID = "drafts";
const FOLDERS_QUERY_KEY = ["folders"];

type TransitionType = typeof FOLDER_TRANSITION | typeof MAKING_TRANSITION;

function useStamps() {
  const { data } = useSuspenseQuery({
    queryKey: ["stamps"],
    queryFn: ({ signal }) => requestFromBrowser<StampList>("/stamps", { signal }),
    staleTime: Infinity,
  });

  return data.items;
}

function useFolders() {
  const { data } = useSuspenseQuery({
    queryKey: FOLDERS_QUERY_KEY,
    queryFn: ({ signal }) => requestFromBrowser<FolderSummaryList>("/folders", { signal }),
  });

  return data.items;
}

// The open folder's stamps come from its own route, like its page in the app.
function useOpenFolder(id: string | null) {
  const { data } = useQuery({
    queryKey: [...FOLDERS_QUERY_KEY, id],
    queryFn: ({ signal }) => requestFromBrowser<Folder>(`/folders/${encodeURIComponent(id ?? "")}`, { signal }),
    enabled: id !== null && id !== DRAFTS_ID,
  });

  return data;
}

function withTransition(type: TransitionType, update: () => void) {
  const run = () => flushSync(update);

  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    run();
    return;
  }

  document.startViewTransition({ update: run, types: [type] });
}

function Label({ name, count }: { name: string; count: number }) {
  return (
    <>
      <span className="cf-name">{name}</span>
      <span>{count}</span>
    </>
  );
}

function EmptyFolder({ name, onAddStamps }: { name: string; onAddStamps: () => void }) {
  return (
    <div className="cf-empty">
      <p>Nothing in {name} yet.</p>
      <Button variant="secondary" onPress={onAddStamps}>
        Add stamps
      </Button>
    </div>
  );
}

function toWriteRequest(making: Making): WriteFolderRequest {
  return { name: making.name.trim(), color: making.colour, stampIds: making.picked };
}

// The collection shelf: Drafts and your folders as envelopes, each opening its stamps in place, and making or editing
// a folder in its header.
export function FolderShelf({ saved }: { saved: Stamp[] }) {
  const queryClient = useQueryClient();
  const stamps = useStamps();
  const folders = useFolders();
  const drafts = stamps
    .filter((stamp) => stamp.status === "draft")
    .toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const [openId, setOpenId] = useState<string | null>(null);
  const orderState = useExploration("stamp-order").current;
  const firstFilledFolderId = folders.find((folder) => folder.total > 0)?.id ?? null;
  const [making, setMaking] = useState<Making | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  // Where the person tried to go while making or editing a folder with unsaved changes.
  const [leaving, setLeaving] = useState<{ kind: "open"; id: string } | { kind: "new" } | null>(null);
  const openFolder = useOpenFolder(openId);

  // The stamp order's "In a folder" state opens the first folder with stamps.
  useEffect(() => {
    setOpenId(orderState === "folder" ? firstFilledFolderId : null);
  }, [orderState, firstFilledFolderId]);

  // A name typed, a stamp picked or a colour chosen; for an edit, anything different from the saved folder.
  function hasChanges(current: Making) {
    if (current.editing === null) {
      return current.name.trim() !== "" || current.picked.length > 0 || current.colour !== NEW_FOLDER_COLOUR;
    }

    return (
      !openFolder ||
      current.name !== openFolder.name ||
      current.colour !== openFolder.color ||
      current.picked.length !== openFolder.stamps.length ||
      current.picked.some((id) => !openFolder.stamps.some((stamp) => stamp.id === id))
    );
  }

  // Opening another folder while making or editing one leaves that mode, asking first if there are unsaved changes.
  function toggle(id: string) {
    if (making && hasChanges(making)) {
      setLeaving({ kind: "open", id });
      return;
    }

    openNow(id);
  }

  function openNow(id: string) {
    withTransition(FOLDER_TRANSITION, () => {
      setMaking(null);
      setLeaving(null);
      setConfirmingId(null);
      setOpenId((current) => (current === id ? null : id));
    });
  }

  function startMaking() {
    if (making && hasChanges(making)) {
      setLeaving({ kind: "new" });
      return;
    }

    startMakingNow();
  }

  function startMakingNow() {
    withTransition(openId === null ? MAKING_TRANSITION : FOLDER_TRANSITION, () => {
      setOpenId(null);
      setLeaving(null);
      setConfirmingId(null);
      setMaking({ editing: null, name: "", colour: NEW_FOLDER_COLOUR, picked: [], query: "" });
    });
  }

  function discardAndLeave() {
    if (leaving?.kind === "open") {
      openNow(leaving.id);
    }

    if (leaving?.kind === "new") {
      startMakingNow();
    }
  }

  function startEditing(folder: Folder) {
    withTransition(MAKING_TRANSITION, () => {
      setConfirmingId(null);
      setMaking({
        editing: folder.id,
        name: folder.name,
        colour: folder.color,
        picked: folder.stamps.map((stamp) => stamp.id),
        query: "",
      });
    });
  }

  function cancelMaking() {
    withTransition(MAKING_TRANSITION, () => {
      setMaking(null);
      setLeaving(null);
    });
  }

  // A write ignores repeat presses while it runs; a failure leaves the header as it was, so nothing typed is lost.
  async function write(run: () => Promise<void>) {
    if (isWriting) {
      return;
    }

    setIsWriting(true);

    try {
      await run();
    } finally {
      setIsWriting(false);
    }
  }

  function finishMaking() {
    if (!making) {
      return;
    }

    const { editing } = making;

    void write(async () => {
      const folder = editing
        ? await requestFromBrowser<Folder>(`/folders/${encodeURIComponent(editing)}`, {
            method: "PUT",
            json: toWriteRequest(making),
          })
        : await requestFromBrowser<Folder>("/folders", { method: "POST", json: toWriteRequest(making) });

      await queryClient.invalidateQueries({ queryKey: FOLDERS_QUERY_KEY });
      withTransition(editing ? MAKING_TRANSITION : FOLDER_TRANSITION, () => {
        setMaking(null);
        setOpenId(folder.id);
      });
    });
  }

  function deleteFolder(id: string) {
    void write(async () => {
      await requestFromBrowser(`/folders/${encodeURIComponent(id)}`, { method: "DELETE" });
      // Only the shelf refreshes: refetching the deleted folder would fail before it closes.
      await queryClient.invalidateQueries({ queryKey: FOLDERS_QUERY_KEY, exact: true });
      withTransition(FOLDER_TRANSITION, () => {
        setConfirmingId(null);
        setOpenId(null);
      });
      queryClient.removeQueries({ queryKey: [...FOLDERS_QUERY_KEY, id] });
    });
  }

  function togglePick(id: Stamp["id"]) {
    setMaking((current) =>
      current && {
        ...current,
        picked: current.picked.includes(id) ? current.picked.filter((picked) => picked !== id) : [...current.picked, id],
      },
    );
  }

  function renderTile() {
    if (!making) {
      return null;
    }

    return (
      <MakingTile
        making={making}
        pickedStamps={saved.filter((stamp) => making.picked.includes(stamp.id)).toReversed()}
        envelopeStyle={ENVELOPE_STYLE}
        tint={toPastel(making.colour)}
      />
    );
  }

  function renderFolder(folder: FolderSummary) {
    if (making?.editing === folder.id) {
      return <div key={folder.id}>{renderTile()}</div>;
    }

    return (
      <Envelope
        key={folder.id}
        stamps={folder.latestStamps}
        label={<Label name={folder.name} count={folder.total} />}
        name={folder.id}
        tint={toPastel(folder.color)}
        isOpen={openId === folder.id}
        onToggle={() => toggle(folder.id)}
      />
    );
  }

  function renderHeader() {
    if (openId === DRAFTS_ID) {
      return <DraftsHeader count={drafts.length} />;
    }

    if (!openFolder) {
      return null;
    }

    return (
      <FolderHeader
        folder={openFolder}
        isConfirming={confirmingId === openFolder.id}
        onEdit={() => startEditing(openFolder)}
        onAskDelete={() => setConfirmingId(openFolder.id)}
        onDelete={() => deleteFolder(openFolder.id)}
        onKeep={() => setConfirmingId(null)}
      />
    );
  }

  function renderGrid() {
    if (making) {
      return (
        <PickGrid
          stamps={saved.filter((stamp) => matchesQuery(stamp, making.query))}
          picked={making.picked}
          query={making.query}
          onToggle={togglePick}
        />
      );
    }

    if (openId === DRAFTS_ID) {
      return <DraftGrid drafts={drafts} />;
    }

    if (openId === null) {
      return <OrderGrid stamps={saved} folderId={null} />;
    }

    if (!openFolder) {
      return null;
    }

    return openFolder.stamps.length === 0 ? (
      <EmptyFolder name={openFolder.name} onAddStamps={() => startEditing(openFolder)} />
    ) : (
      <OrderGrid stamps={openFolder.stamps} folderId={openFolder.id} />
    );
  }

  function getLeaveQuestion() {
    if (!making || !leaving) {
      return null;
    }

    return making.editing ? `Discard your changes to “${openFolder?.name}”?` : "Discard this new folder?";
  }

  return (
    <div className="cf-root">
      <div className="cf-shelf">
        {drafts.length > 0 ? (
          <Envelope
            stamps={drafts}
            label={<Label name="Drafts" count={drafts.length} />}
            isOpen={openId === DRAFTS_ID}
            onToggle={() => toggle(DRAFTS_ID)}
          />
        ) : null}
        {folders.map(renderFolder)}
        {making && !making.editing ? renderTile() : <NewFolder onAdd={startMaking} />}
      </div>
      {making ? (
        <>
          <MakingHeader
            making={making}
            otherNames={folders.filter((folder) => folder.id !== making.editing).map((folder) => folder.name)}
            leaveQuestion={getLeaveQuestion()}
            onDiscard={discardAndLeave}
            onKeep={() => setLeaving(null)}
            onName={(name) => setMaking({ ...making, name })}
            onColour={(colour) => setMaking({ ...making, colour })}
            onCancel={cancelMaking}
            onFinish={finishMaking}
          />
          <MakingSearch query={making.query} onQuery={(query) => setMaking({ ...making, query })} />
        </>
      ) : (
        renderHeader()
      )}
      {renderGrid()}
    </div>
  );
}
