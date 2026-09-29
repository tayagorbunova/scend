import { SignOutButton } from "./_components";
import styles from "./account.module.css";

export default function AccountPage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Account</h1>
      <SignOutButton />
    </main>
  );
}
