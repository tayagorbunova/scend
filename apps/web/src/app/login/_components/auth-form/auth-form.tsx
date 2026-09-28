"use client";

import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import LoginLayout from "../login-layout/login-layout";
import { SignInFields, SignUpFields } from "./components";
import { useAuthForm } from "./hooks";
import styles from "./auth-form.module.css";

export default function AuthForm() {
  const { mode, submissionState, handleSubmit, handleModeChange } = useAuthForm();

  const isSubmitting = submissionState.status === "pending";

  let legend = "Sign in";
  let submitLabel = "Sign in";
  let pendingMessage = "Signing you in…";
  let modeSwitchLabel = "Create an account";
  let fields = <SignInFields isReadOnly={isSubmitting} />;

  if (mode === "sign-up") {
    legend = "Create an account";
    submitLabel = "Create account";
    pendingMessage = "Creating your account…";
    modeSwitchLabel = "Sign in instead";
    fields = <SignUpFields isReadOnly={isSubmitting} />;
  }

  const submitButton = (
    <Button type="submit" isPending={isSubmitting}>
      {submitLabel}
    </Button>
  );

  const modeSwitch = (
    <Button variant="secondary" isDisabled={isSubmitting} onPress={handleModeChange}>
      {modeSwitchLabel}
    </Button>
  );

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <LoginLayout action={submitButton} secondaryAction={modeSwitch}>
        <Message kind="status">{isSubmitting && pendingMessage}</Message>
        {submissionState.status === "error" && (
          <Message kind="alert">{submissionState.message}</Message>
        )}
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>{legend}</legend>
          {fields}
        </fieldset>
      </LoginLayout>
    </form>
  );
}
