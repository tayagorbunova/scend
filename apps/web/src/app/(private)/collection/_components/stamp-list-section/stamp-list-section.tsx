import Image from "next/image";
import { STAMP_THUMBNAIL_HEIGHT, STAMP_THUMBNAIL_WIDTH, type Stamp } from "@scend/contracts";
import { ButtonLink } from "@/ui/button-link";
import { Message } from "@/ui/message";
import DeleteStampButton from "../delete-stamp-button/delete-stamp-button";
import { getStampLabel } from "./get-stamp-label";
import styles from "./stamp-list-section.module.css";

type StampListSectionProps = {
  title: string;
  stamps: Stamp[];
  emptyMessage: string;
};

export default function StampListSection({ title, stamps, emptyMessage }: StampListSectionProps) {
  let content;

  if (stamps.length === 0) {
    content = <Message kind="status">{emptyMessage}</Message>;
  } else {
    content = (
      <ul className={styles.list}>
        {stamps.map((stamp) => {
          const label = getStampLabel(stamp.design);

          return (
            <li key={stamp.id} className={styles.item}>
              <Image
                className={styles.picture}
                src={stamp.thumbnailUrl}
                alt={label}
                width={STAMP_THUMBNAIL_WIDTH}
                height={STAMP_THUMBNAIL_HEIGHT}
                unoptimized
              />
              <div className={styles.actions}>
                <ButtonLink
                  variant="secondary"
                  href={`/editor/${stamp.id}`}
                  aria-label={`Edit ${label}`}
                >
                  Edit
                </ButtonLink>
                <DeleteStampButton stampId={stamp.id} label={label} />
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <section className={styles.section}>
      <h2>{title}</h2>
      {content}
    </section>
  );
}
