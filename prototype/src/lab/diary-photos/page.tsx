import { useState, type CSSProperties } from "react";
import { DiaryComposer } from "@/features/diary/diary-composer";
import { useExploration } from "../use-exploration";
import { STATE_COMPOSERS, type MockComposer } from "./mock-drafts";
import "@/features/diary/scend-diary.css";
import "@/features/diary/reply-composer.css";
import "./page.css";

function ComposerFrame({ mock, isLabelled }: { mock: MockComposer; isLabelled: boolean }) {
  const [draft, setDraft] = useState(mock.draft);

  return (
    <figure className="diary-photos-page__frame" style={{ "--frame-width": mock.width } as CSSProperties}>
      {isLabelled && <figcaption className="diary-photos-page__label">{mock.label}</figcaption>}
      <section className="diary diary-photos-page__panel">
        <div className="diary-reply">
          <DiaryComposer
            mode="new"
            label="New diary entry"
            placeholder="Write about Coco Mademoiselle…"
            draft={draft}
            status={mock.status}
            isLocked={false}
            setDraft={setDraft}
            onSubmit={() => setDraft(mock.draft)}
          />
        </div>
      </section>
    </figure>
  );
}

export default function DiaryPhotosPage() {
  const { current, key } = useExploration("diary-photos");
  const composers = STATE_COMPOSERS[current] ?? STATE_COMPOSERS.default!;

  return (
    <main key={key} className="diary-photos-page">
      {composers.map((mock) => (
        <ComposerFrame key={mock.label} mock={mock} isLabelled={composers.length > 1} />
      ))}
    </main>
  );
}
