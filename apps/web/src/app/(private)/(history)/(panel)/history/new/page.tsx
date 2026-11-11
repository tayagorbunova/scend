import type { Metadata } from "next";
import { getSavedStamps } from "@/features/collection";
import { NewWearPanel } from "@/features/wear-log";

export const metadata: Metadata = {
  title: "New wear",
};

export default async function Page() {
  return <NewWearPanel stamps={await getSavedStamps()} />;
}
