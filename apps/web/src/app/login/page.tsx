import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/get-session-user";
import { AuthForm } from "./_components";
import styles from "./login.module.css";

async function isSignedIn() {
  try {
    return (await getSessionUser()) !== null;
  } catch {
    return false;
  }
}

export default async function LoginPage() {
  if (await isSignedIn()) {
    redirect("/collection");
  }

  return (
    <main className={styles.page}>
      <AuthForm />
    </main>
  );
}
