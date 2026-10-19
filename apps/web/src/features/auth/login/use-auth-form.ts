import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { COLLECTION_ROUTE } from "@/features/collection";
import { authClient } from "../auth-client";
import { getAuthErrorMessage, NETWORK_ERROR_MESSAGE } from "../auth-error-message";

type Submission = { status: "idle" } | { status: "pending" } | { status: "error"; message: string };

function readField(formData: FormData, name: string) {
  const value = formData.get(name);

  if (typeof value === "string") {
    return value;
  }

  return "";
}

export function useAuthForm() {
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

  async function signIn(email: string, password: string) {
    const request = new AbortController();

    requestRef.current = request;
    setSubmission({ status: "pending" });

    try {
      const result = await authClient.signIn.email({ email, password }, { signal: request.signal });

      if (request.signal.aborted) {
        return;
      }

      if (result.error) {
        showError(getAuthErrorMessage(result.error.status, "sign-in"));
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

    const formData = new FormData(event.currentTarget);

    void signIn(readField(formData, "email").trim(), readField(formData, "password"));
  }

  return { submission, handleSubmit };
}
