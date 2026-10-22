import { Outlet } from "react-router";
import { CollectionLayout } from "@/features/collection";

export function CollectionRoute() {
  return (
    <CollectionLayout>
      <Outlet />
    </CollectionLayout>
  );
}
