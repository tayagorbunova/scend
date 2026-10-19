import { redirect } from "next/navigation";
import { COLLECTION_ROUTE } from "@/features/collection";
import { getSessionUser } from "../get-session-user";
import { AuthForm } from "./auth-form";
import styles from "./login-page.module.css";

async function isSignedIn() {
  try {
    return (await getSessionUser()) !== null;
  } catch {
    return false;
  }
}

export async function LoginPage() {
  if (await isSignedIn()) {
    redirect(COLLECTION_ROUTE);
  }

  return (
    <main className={styles.page}>
      <AuthForm />
    </main>
  );
}
