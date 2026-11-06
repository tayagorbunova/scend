import { SignOutButton } from "@/features/auth";
import { ColourSettings } from "@/lab/themes/colour-settings";
import styles from "./account-page.module.css";

export function AccountPage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Account</h1>
      <ColourSettings />
      <SignOutButton />
    </main>
  );
}
