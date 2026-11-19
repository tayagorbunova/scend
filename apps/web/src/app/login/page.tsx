import { LoginPage } from "@/features/auth/server";
import { PageTitle } from "@/components/page-title/page-title";

export default function Login() {
  return (
    <>
      <PageTitle>Sign in</PageTitle>
      <LoginPage />
    </>
  );
}
