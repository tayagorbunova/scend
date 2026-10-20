import { redirect } from "next/navigation";
import { COLLECTION_ROUTE } from "@/lib/routes";

export default function Home() {
  redirect(COLLECTION_ROUTE);
}
