import { redirect } from "next/navigation";
import { COLLECTION_ROUTE } from "@/features/collection";

export default function Home() {
  redirect(COLLECTION_ROUTE);
}
