import { Navigate } from "react-router";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { useSessionUser } from "../use-session-user";
import { AuthForm } from "./auth-form";
import styles from "./login-page.module.css";

export function LoginPage() {
  const user = useSessionUser();

  if (user) {
    return <Navigate to={COLLECTION_ROUTE} replace />;
  }

  return (
    <main className={styles.page}>
      <AuthForm />
    </main>
  );
}
