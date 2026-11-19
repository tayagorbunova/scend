import { LoginPage } from "@/features/auth/server";
import { DocumentTitle } from "@/components/document-title/document-title";

export default function Login() {
  return (
    <>
      <DocumentTitle>Sign in</DocumentTitle>
      <LoginPage />
    </>
  );
}
