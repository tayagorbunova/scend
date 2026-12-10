import { redirect } from "next/navigation";
import { useServerData } from "@/fake-server/use-server-data";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { getSessionUser } from "../../helpers/server-session";
import { AuthForm } from "../auth-form/auth-form";
import styles from "./login-page.module.css";

async function isSignedIn() {
  try {
    return (await getSessionUser()) !== null;
  } catch {
    return false;
  }
}

export function LoginPage() {
  if (useServerData(["signed-in"], isSignedIn)) {
    redirect(COLLECTION_ROUTE);
  }

  return (
    <main className={styles.page}>
      <AuthForm />
    </main>
  );
}
