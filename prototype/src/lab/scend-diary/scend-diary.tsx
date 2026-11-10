import { useRef, useState, type CSSProperties, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import { useUnsavedChangesWarning } from "@/features/editor/saving/use-unsaved-changes-warning";
import { useLeaveGuard } from "@/lib/leave-guard/leave-guard";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { ConfirmPopover } from "@/ui/popover";
import { useExploration } from "../use-exploration";
import { DiaryComposer, hasContent } from "./diary-composer";
import { DiaryEntryTop, DiaryEntryView, formatEntryDate } from "./diary-entry";
import type { DiaryEntry } from "./mock-entries";
import { EMPTY_DRAFT, SCENARIOS, draftFromEntry, type Draft, type Scenario } from "./scenarios";
import { StressColumn } from "./stress-column";
import "./scend-diary.css";
import "./reply-composer.css";
import "./edit-composer.css";

const WRITE_MS = 400;
const CLOSE_MS = 300;
const LOAD_MS = 600;

const UNITS: Record<string, string> = {
  entryGap: "rem",
  photoHeight: "rem",
  photoGap: "px",
  photoRadius: "px",
};

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function today() {
  const now = new Date();

  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function toKebab(name: string) {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function isSameDraft(draft: Draft, entry: DiaryEntry) {
  return (
    draft.text === entry.text &&
    draft.photos.length === entry.photos.length &&
    draft.photos.every((photo, index) => photo.id === entry.photos[index]?.id)
  );
}

type ScendDiaryProps = {
  fragranceName: string;
};

export function ScendDiary({ fragranceName }: ScendDiaryProps) {
  const { current, values, key } = useExploration("scend-diary");
  const style = Object.fromEntries(
    Object.entries(values)
      .filter(([name]) => name in UNITS)
      .map(([name, value]) => [`--diary-${toKebab(name)}`, `${value}${UNITS[name]}`]),
  ) as CSSProperties;
  const attributes = { style, "data-date-style": values.dateStyle };

  if (current === "stress") {
    return <StressColumn key={key} attributes={attributes} fragranceName={fragranceName} />;
  }

  return (
    <Diary
      key={key}
      attributes={attributes}
      scenario={SCENARIOS[current] ?? SCENARIOS.default!}
      fragranceName={fragranceName}
    />
  );
}

export type DiaryAttributes = {
  style: CSSProperties;
  "data-date-style": string | number | undefined;
};

type DiaryProps = {
  attributes: DiaryAttributes;
  scenario: Scenario;
  fragranceName: string;
  headingId?: string;
};

export function Diary({ attributes, scenario, fragranceName, headingId = "scend-diary-title" }: DiaryProps) {
  const router = useRouter();

  const [load, setLoad] = useState(scenario.load);
  const [entries, setEntries] = useState(scenario.entries);
  const [draft, setDraft] = useState(scenario.draft);
  const [postStatus, setPostStatus] = useState(scenario.postStatus);
  const [editing, setEditing] = useState(scenario.editing);
  const [deleting, setDeleting] = useState(scenario.deleting);
  const [leaveHref, setLeaveHref] = useState<string | null>(scenario.isLeavePromptOpen ? COLLECTION_ROUTE : null);
  const [switchTarget, setSwitchTarget] = useState<DiaryEntry | null>(null);
  const [closingId, setClosingId] = useState<DiaryEntry["id"] | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const newComposerRef = useRef<HTMLDivElement>(null);
  const editComposerRef = useRef<HTMLDivElement>(null);
  const editButtonRefs = useRef(new Map<DiaryEntry["id"], HTMLButtonElement>());
  const editedEntry = editing && entries.find((entry) => entry.id === editing.id);
  const isEditDirty = Boolean(editing && editedEntry && !isSameDraft(editing.draft, editedEntry));
  const isDirty = hasContent(draft) || isEditDirty;
  const isWritePending =
    postStatus === "pending" || editing?.status === "pending" || deleting?.status === "pending";

  useUnsavedChangesWarning(isDirty);
  useLeaveGuard((href) => {
    if (!isDirty) {
      return false;
    }

    setLeaveHref(href);

    return true;
  });

  /* Two frames, so React Aria's own focus restore for closing overlays and pressed buttons runs first. */
  function focusLater(getElement: () => HTMLElement | null | undefined) {
    requestAnimationFrame(() => requestAnimationFrame(() => getElement()?.focus()));
  }

  async function handlePost() {
    setPostStatus("pending");
    await wait(WRITE_MS);

    const entry: DiaryEntry = {
      id: crypto.randomUUID(),
      addedAt: today(),
      text: draft.text.trim(),
      photos: draft.photos.map(({ id, url, ratio }) => ({ id, url, ratio })),
    };

    setEntries((current) => [entry, ...current]);
    setDraft(EMPTY_DRAFT);
    setPostStatus("idle");
    setAnnouncement("Entry posted");
  }

  function startEditing(entry: DiaryEntry) {
    setEditing({ id: entry.id, draft: draftFromEntry(entry), status: "idle" });
  }

  /* Closing mirrors opening: the toolbar slides shut and the line glides back first, then the entry returns to its view. */
  function closeEditing(after: () => void) {
    if (!editing) {
      after();

      return;
    }

    setClosingId(editing.id);
    setTimeout(
      () => {
        setClosingId(null);
        after();
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : CLOSE_MS,
    );
  }

  /* One edit at a time: another entry's pencil moves the edit there, asking first if the open one has changes. */
  function requestEditing(entry: DiaryEntry) {
    if (isEditDirty) {
      setSwitchTarget(entry);

      return;
    }

    closeEditing(() => startEditing(entry));
  }

  function discardAndSwitch() {
    const target = switchTarget;

    setSwitchTarget(null);

    if (target) {
      closeEditing(() => startEditing(target));
    }
  }

  function keepEditing() {
    setSwitchTarget(null);
    focusLater(() => editComposerRef.current?.querySelector("textarea"));
  }

  function stopEditing(id: DiaryEntry["id"]) {
    closeEditing(() => {
      setEditing(null);
      focusLater(() => editButtonRefs.current.get(id));
    });
  }

  function setEditDraft(update: SetStateAction<Draft>) {
    setEditing((current) =>
      current && { ...current, draft: typeof update === "function" ? update(current.draft) : update },
    );
  }

  async function handleSave() {
    if (!editing) {
      return;
    }

    const saved = editing;

    setEditing({ ...saved, status: "pending" });
    await wait(WRITE_MS);
    setEntries((current) =>
      current.map((entry) =>
        entry.id === saved.id
          ? {
              ...entry,
              text: saved.draft.text.trim(),
              photos: saved.draft.photos.map(({ id, url, ratio }) => ({ id, url, ratio })),
            }
          : entry,
      ),
    );
    setAnnouncement("Changes saved");
    stopEditing(saved.id);
  }

  async function handleConfirmDelete() {
    if (!deleting) {
      return;
    }

    const { id } = deleting;

    setDeleting({ id, status: "pending" });
    await wait(WRITE_MS);
    setEntries((current) => current.filter((entry) => entry.id !== id));
    setDeleting(null);
    setAnnouncement("Entry deleted");
    focusLater(() => headingRef.current);
  }

  async function retryLoad() {
    setLoad("loading");
    await wait(LOAD_MS);
    setLoad("ready");
  }

  function discardAndLeave() {
    const href = leaveHref ?? COLLECTION_ROUTE;

    setDraft(EMPTY_DRAFT);
    setEditing(null);
    setLeaveHref(null);
    router.push(href);
  }

  function keepWriting() {
    setLeaveHref(null);
    focusLater(() => (editing ? editComposerRef : newComposerRef).current?.querySelector("textarea"));
  }

  function renderEntries() {
    if (load === "loading") {
      return (
        <>
          <p role="status" className="diary-hidden">
            Loading your diary
          </p>
          <div className="diary-skeleton" aria-hidden="true">
            {[0, 1].map((index) => (
              <div key={index} className="diary-skeleton__entry">
                <span className="diary-skeleton__line diary-skeleton__line--date" />
                <span className="diary-skeleton__line" />
                <span className="diary-skeleton__line diary-skeleton__line--short" />
              </div>
            ))}
          </div>
        </>
      );
    }

    if (load === "error") {
      return (
        <div className="diary__problem">
          <Message kind="alert">Couldn&apos;t load your diary.</Message>
          <Button variant="text" onPress={retryLoad}>
            Try again
          </Button>
        </div>
      );
    }

    if (entries.length === 0) {
      return <p className="diary__empty">Nothing here yet. Write how it smells today, or add a photo.</p>;
    }

    return (
      <ol className="diary__entries">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="diary-entry"
            data-deleting={deleting?.id === entry.id && deleting.status === "pending" ? true : undefined}
          >
            {editing?.id === entry.id ? (
              <div className="diary-edit diary-reply">
                <DiaryEntryTop entry={entry} />
                <DiaryComposer
                  ref={editComposerRef}
                  mode="edit"
                  label={`Edit entry from ${formatEntryDate(entry.addedAt)}`}
                  placeholder="Write something, or keep a photo"
                  draft={editing.draft}
                  status={editing.status}
                  isLocked={isWritePending && editing.status !== "pending"}
                  autoFocus
                  isClosing={closingId === entry.id}
                  setDraft={setEditDraft}
                  onSubmit={handleSave}
                  onCancel={() => stopEditing(entry.id)}
                />
              </div>
            ) : (
              <DiaryEntryView
                entry={entry}
                deleteStatus={deleting?.id === entry.id ? deleting.status : null}
                isLocked={isWritePending}
                editButtonRef={(element) => {
                  if (element) {
                    editButtonRefs.current.set(entry.id, element);
                  } else {
                    editButtonRefs.current.delete(entry.id);
                  }
                }}
                onEdit={() => requestEditing(entry)}
                onAskDelete={() => setDeleting({ id: entry.id, status: "confirming" })}
                onCancelDelete={() => setDeleting(null)}
                onConfirmDelete={handleConfirmDelete}
              />
            )}
          </li>
        ))}
      </ol>
    );
  }

  return (
    <section className="diary" {...attributes} aria-labelledby={headingId}>
      <h2 ref={headingRef} id={headingId} className="diary__title" tabIndex={-1}>
        Scend diary
      </h2>
      <div className="diary-reply">
        <DiaryComposer
          ref={newComposerRef}
          mode="new"
          label="New diary entry"
          placeholder={`Write about ${fragranceName}…`}
          draft={draft}
          status={postStatus}
          isLocked={isWritePending && postStatus !== "pending"}
          setDraft={setDraft}
          onSubmit={handlePost}
        />
      </div>
      {renderEntries()}
      <p role="status" className="diary-hidden">
        {announcement}
      </p>
      <ConfirmPopover
        triggerRef={editing ? editComposerRef : newComposerRef}
        isOpen={leaveHref !== null}
        title={editing ? "Discard your changes?" : "Discard this entry?"}
        placement="bottom"
        actions={
          <>
            <Button variant="secondary" onPress={keepWriting}>
              {editing ? "Keep editing" : "Keep writing"}
            </Button>
            <Button onPress={discardAndLeave}>Discard</Button>
          </>
        }
        onOpenChange={(isOpen) => !isOpen && keepWriting()}
      >
        <p>{editing ? "Your changes to this entry aren't saved." : "You haven't posted it yet."}</p>
      </ConfirmPopover>
      <ConfirmPopover
        triggerRef={editComposerRef}
        isOpen={switchTarget !== null}
        title="Discard your changes?"
        placement="bottom"
        actions={
          <>
            <Button variant="secondary" onPress={keepEditing}>
              Keep editing
            </Button>
            <Button onPress={discardAndSwitch}>Discard</Button>
          </>
        }
        onOpenChange={(isOpen) => !isOpen && keepEditing()}
      >
        <p>Your changes to this entry aren&apos;t saved.</p>
      </ConfirmPopover>
    </section>
  );
}
