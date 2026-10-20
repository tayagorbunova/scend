import type { Metadata } from "next";
import { CreateStampLink } from "@/features/collection";

export const metadata: Metadata = {
  title: "Your collection",
};

export default function Collection() {
  return <CreateStampLink />;
}
