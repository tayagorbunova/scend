import Link from "next/link";
import type { Stamp } from "@scend/contracts";
import DeleteStampButton from "../delete-stamp-button/delete-stamp-button";
import { getStampLabel } from "./get-stamp-label";

type StampListSectionProps = {
  title: string;
  stamps: Stamp[];
  emptyMessage: string;
};

export default function StampListSection({ title, stamps, emptyMessage }: StampListSectionProps) {
  let content;

  if (stamps.length === 0) {
    content = <p>{emptyMessage}</p>;
  } else {
    content = (
      <ul>
        {stamps.map((stamp) => {
          const label = getStampLabel(stamp.design);

          return (
            <li key={stamp.id}>
              <span>{label}</span>{" "}
              <Link href={`/editor/${stamp.id}`} aria-label={`Edit ${label}`}>
                Edit
              </Link>{" "}
              <DeleteStampButton stampId={stamp.id} label={label} />
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <section>
      <h2>{title}</h2>
      {content}
    </section>
  );
}
