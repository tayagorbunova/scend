import type { Metadata } from "next";
import { LoginPage } from "@/features/auth";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function Login() {
  return <LoginPage />;
}
