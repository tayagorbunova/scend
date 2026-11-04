import type { Metadata } from "next";
import { EmptyWearPanel } from "@/features/wear-log";

export const metadata: Metadata = {
  title: "New wear",
};

export default function Page() {
  return <EmptyWearPanel kind="new" />;
}
