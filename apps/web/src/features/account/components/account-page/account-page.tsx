import { SignOutButton } from "@/features/auth";
import styles from "./account-page.module.css";

export function AccountPage() {
  return (
    <div className={styles.page}>
      <div className={styles.headerSpace} aria-hidden="true" />
      <main className={styles.main}>
        <h1 className={styles.title}>Account</h1>
        <SignOutButton />
      </main>
    </div>
  );
}
