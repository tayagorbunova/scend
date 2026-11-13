import type { Stamp, StampList } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { StampGrid } from "@/features/collection/stamp-grid";
import { requestFromBrowser } from "@/lib/api/request-from-browser";
import { Button } from "@/ui/button";
import { DraftGrid } from "../drafts-folder/parts";
import { Envelope, getEnvelopeStyle } from "../drafts-folder/versions";
import { useExploration } from "../use-exploration";
import type { Values } from "../types";
import { DraftsHeader, FolderHeader, MakingHeader } from "./folder-controls";
import { MakingSearch, MakingTile, PickGrid, getMakingStyle, matchesQuery, type Making } from "./making";
import { getFolderTint, toPastel, type TintVersion } from "./folder-tints";
import { getMockFolders, type Folder } from "./mock-folders";
import { NewFolder } from "./shelf-items";
import "../drafts-folder/drafts-folder.css";
import "./custom-folders.css";

const FOLDER_TRANSITION = "folder";
const MAKING_TRANSITION = "making";
const DRAFTS_ID = "drafts";
const DRAFTS_ENVELOPE = { whiteness: 0.3, blur: 1, openTime: 400 };
const NEW_FOLDER_COLOUR = "#ffffff";

type TransitionType = typeof FOLDER_TRANSITION | typeof MAKING_TRANSITION;

function useStamps() {
  const { data } = useSuspenseQuery({
    queryKey: ["stamps"],
    queryFn: ({ signal }) => requestFromBrowser<StampList>("/stamps", { signal }),
    staleTime: Infinity,
  });

  return data.items;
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

type ShelfProps = {
  values: Values;
  makingValues: Values;
  controlsValues: Values;
  tintVersion: TintVersion;
  tintValues: Values;
  saved: Stamp[];
};

function Shelf({ values, makingValues, controlsValues, tintVersion, tintValues, saved }: ShelfProps) {
  const stamps = useStamps();
  const drafts = stamps
    .filter((stamp) => stamp.status === "draft")
    .toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const [folders, setFolders] = useState(() => getMockFolders(saved, Number(values.folders)));
  const [openId, setOpenId] = useState<string | null>(null);
  const [making, setMaking] = useState<Making | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  // Where the person tried to go while making or editing a folder with unsaved changes.
  const [leaving, setLeaving] = useState<{ kind: "open"; id: string } | { kind: "new" } | null>(null);
  const openFolder = folders.find((folder) => folder.id === openId);
  const envelopeValues = { ...DRAFTS_ENVELOPE, ...values };
  const pastel = { lightness: Number(tintValues.lightness), chroma: Number(tintValues.chroma) };

  // A name typed, a stamp picked or a colour chosen; for an edit, anything different from the saved folder.
  function hasChanges(current: Making) {
    if (current.editing === null) {
      return current.name.trim() !== "" || current.picked.length > 0 || current.colour !== NEW_FOLDER_COLOUR;
    }

    const saved = folders.find((folder) => folder.id === current.editing);

    return (
      !saved ||
      current.name !== saved.name ||
      current.colour !== saved.colour ||
      current.picked.length !== saved.stamps.length ||
      current.picked.some((id) => !saved.stamps.some((stamp) => stamp.id === id))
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
        colour: folder.colour,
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

  function finishMaking() {
    if (!making) {
      return;
    }

    const changed = {
      id: making.editing ?? `new-${Date.now()}`,
      name: making.name.trim(),
      stamps: saved.filter((stamp) => making.picked.includes(stamp.id)),
      colour: making.colour,
    };

    withTransition(making.editing ? MAKING_TRANSITION : FOLDER_TRANSITION, () => {
      setFolders((current) =>
        making.editing
          ? current.map((folder) => (folder.id === changed.id ? changed : folder))
          : [...current, changed],
      );
      setMaking(null);
      setOpenId(changed.id);
    });
  }

  function deleteFolder(id: string) {
    withTransition(FOLDER_TRANSITION, () => {
      setFolders((current) => current.filter((folder) => folder.id !== id));
      setConfirmingId(null);
      setOpenId(null);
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
        envelopeStyle={getEnvelopeStyle(envelopeValues)}
        tint={tintVersion === "picked" ? toPastel(making.colour, pastel) : undefined}
      />
    );
  }

  function renderFolder(folder: Folder, index: number) {
    if (making?.editing === folder.id) {
      return <div key={folder.id}>{renderTile()}</div>;
    }

    return (
      <Envelope
        key={folder.id}
        stamps={folder.stamps}
        label={<Label name={folder.name} count={folder.stamps.length} />}
        values={envelopeValues}
        name={folder.id}
        tint={getFolderTint(tintVersion, folder, index, pastel)}
        isOpen={openId === folder.id}
        onToggle={() => toggle(folder.id)}
      />
    );
  }

  function renderHeader(folder: Folder | undefined) {
    if (making) {
      return null;
    }

    if (openId === DRAFTS_ID) {
      return <DraftsHeader count={drafts.length} values={controlsValues} />;
    }

    if (!folder) {
      return null;
    }

    return (
      <FolderHeader
        folder={folder}
        values={controlsValues}
        isConfirming={confirmingId === folder.id}
        onEdit={() => startEditing(folder)}
        onAskDelete={() => setConfirmingId(folder.id)}
        onDelete={() => deleteFolder(folder.id)}
        onKeep={() => setConfirmingId(null)}
      />
    );
  }

  function renderGrid(folder: Folder | undefined) {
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

    if (!folder) {
      return <StampGrid stamps={saved} />;
    }

    return folder.stamps.length === 0 ? (
      <EmptyFolder name={folder.name} onAddStamps={() => startEditing(folder)} />
    ) : (
      <StampGrid stamps={folder.stamps} />
    );
  }

  return (
    <div
      style={
        {
          ...getMakingStyle(makingValues),
          "--ge-tint-amount": `${tintValues.amount ?? 0}%`,
        } as CSSProperties
      }
    >
      <div className="cf-shelf" data-row={values.row}>
        {drafts.length > 0 ? (
          <Envelope
            stamps={drafts}
            label={<Label name="Drafts" count={drafts.length} />}
            values={envelopeValues}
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
            values={controlsValues}
            colour={tintVersion === "picked" ? { pastel } : null}
            otherNames={folders.filter((folder) => folder.id !== making.editing).map((folder) => folder.name)}
            leaveQuestion={
              leaving
                ? making.editing
                  ? `Discard your changes to “${folders.find((folder) => folder.id === making.editing)?.name}”?`
                  : "Discard this new folder?"
                : null
            }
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
        renderHeader(openFolder)
      )}
      {renderGrid(openFolder)}
    </div>
  );
}

export function CustomFolders({ saved }: { saved: Stamp[] }) {
  const shelf = useExploration("custom-folders");
  const making = useExploration("make-folder");
  const controls = useExploration("folder-controls");
  const colours = useExploration("folder-colours");

  return (
    <Shelf
      key={`${shelf.key}/${shelf.values.folders}/${making.key}/${controls.key}`}
      values={shelf.values}
      makingValues={making.values}
      controlsValues={controls.values}
      tintVersion={colours.current as TintVersion}
      tintValues={colours.values}
      saved={saved}
    />
  );
}
