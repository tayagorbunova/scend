import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { COLLECTION_ROUTE } from "@/features/collection";
import { authClient } from "../auth-client";
import {
  getAuthErrorMessage,
  NETWORK_ERROR_MESSAGE,
  type AuthFormMode,
} from "../auth-error-message";

type Submission = { status: "idle" } | { status: "pending" } | { status: "error"; message: string };

function readField(formData: FormData, name: string) {
  const value = formData.get(name);

  if (typeof value === "string") {
    return value;
  }

  return "";
}

function sendAuthRequest(mode: AuthFormMode, formData: FormData, signal: AbortSignal) {
  const email = readField(formData, "email").trim();
  const password = readField(formData, "password");

  if (mode === "sign-up") {
    const name = readField(formData, "name").trim();

    return authClient.signUp.email({ name, email, password }, { signal });
  }

  return authClient.signIn.email({ email, password }, { signal });
}

export function useAuthForm() {
  const [mode, setMode] = useState<AuthFormMode>("sign-in");
  const [submission, setSubmission] = useState<Submission>({ status: "idle" });
  const requestRef = useRef<AbortController | null>(null);
  const router = useRouter();

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
    };
  }, []);

  function showError(message: string) {
    requestRef.current = null;
    setSubmission({ status: "error", message });
  }

  async function submit(formData: FormData) {
    const request = new AbortController();

    requestRef.current = request;
    setSubmission({ status: "pending" });

    try {
      const result = await sendAuthRequest(mode, formData, request.signal);

      if (request.signal.aborted) {
        return;
      }

      if (result.error) {
        showError(getAuthErrorMessage(result.error.status, mode));
        return;
      }

      router.replace(COLLECTION_ROUTE);
    } catch {
      if (!request.signal.aborted) {
        showError(NETWORK_ERROR_MESSAGE);
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (requestRef.current) {
      return;
    }

    void submit(new FormData(event.currentTarget));
  }

  function handleModeChange() {
    setMode(mode === "sign-in" ? "sign-up" : "sign-in");
    setSubmission({ status: "idle" });
  }

  return { mode, submission, handleSubmit, handleModeChange };
}
