import { ViewTransition } from "react";
import { AddStampLink } from "./_components";

export default function CollectionPage() {
  return (
    <ViewTransition enter="collection-create-in" exit="collection-create-out" default="none">
      <AddStampLink />
    </ViewTransition>
  );
}
