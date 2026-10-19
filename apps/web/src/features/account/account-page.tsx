import { SignOutButton } from "@/features/auth";
import styles from "./account-page.module.css";

export function AccountPage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Account</h1>
      <SignOutButton />
    </main>
  );
}
