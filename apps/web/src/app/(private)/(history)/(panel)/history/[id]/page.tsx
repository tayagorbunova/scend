import type { Metadata } from "next";
import { EmptyWearPanel } from "@/features/wear-log";

export const metadata: Metadata = {
  title: "Edit wear",
};

export default function Page() {
  return <EmptyWearPanel kind="edit" />;
}
