"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const TOO_MANY_REQUESTS_STATUS = 429;

type AuthMode = "sign-in" | "sign-up";

type SubmissionState =
  { status: "idle" } | { status: "pending" } | { status: "error"; message: string };

export function useAuthForm() {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [submissionState, setSubmissionState] = useState<SubmissionState>({ status: "idle" });

  const router = useRouter();

  const isSubmitting = submissionState.status === "pending";
  const isSignUp = mode === "sign-up";

  function handleModeChange() {
    setMode(mode === "sign-in" ? "sign-up" : "sign-in");
    setSubmissionState({ status: "idle" });
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    setSubmissionState({ status: "pending" });

    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            name: String(formData.get("name") ?? "").trim(),
            email,
            password,
          })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        if (result.error.status === TOO_MANY_REQUESTS_STATUS) {
          setSubmissionState({
            status: "error",
            message: "Too many attempts. Wait a moment and try again.",
          });
        } else if (isSignUp) {
          setSubmissionState({
            status: "error",
            message:
              "Could not create your account. Check your details, or try signing in if you already have an account.",
          });
        } else {
          setSubmissionState({
            status: "error",
            message: "Could not sign in. Check your email and password and try again.",
          });
        }

        return;
      }

      router.replace("/collection");
    } catch {
      setSubmissionState({
        status: "error",
        message: "Could not reach the server. Check your connection and try again.",
      });
    }
  }

  return { mode, submissionState, handleSubmit, handleModeChange };
}
