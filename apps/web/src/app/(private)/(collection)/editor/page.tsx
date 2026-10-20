import type { Metadata } from "next";
import { NewStampPage } from "@/features/editor";

export const metadata: Metadata = {
  title: "Create a Scend",
};

export default function Page() {
  return <NewStampPage />;
}
