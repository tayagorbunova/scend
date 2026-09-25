"use client";

import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { TextField } from "@/ui/text-field";
import { useAuthForm } from "./hooks";
import styles from "./auth-form.module.css";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export default function AuthForm() {
  const { mode, submissionState, isSubmitting, isSignUp, handleSubmit, handleModeChange } =
    useAuthForm();

  const submitLabel = isSignUp ? "Create account" : "Sign in";

  let passwordDescription;

  if (isSignUp) {
    passwordDescription = `Use ${MIN_PASSWORD_LENGTH}–${MAX_PASSWORD_LENGTH} characters.`;
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <fieldset key={mode} className={styles.fields} disabled={isSubmitting}>
        <legend>{isSignUp ? "Create an account" : "Sign in"}</legend>
        {isSignUp && <TextField label="Name" name="name" autoComplete="name" isRequired />}
        <TextField label="Email" name="email" type="email" autoComplete="email" isRequired />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete={isSignUp ? "new-password" : "current-password"}
          minLength={isSignUp ? MIN_PASSWORD_LENGTH : undefined}
          maxLength={MAX_PASSWORD_LENGTH}
          description={passwordDescription}
          isRequired
        />
        <Button type="submit">{isSubmitting ? "Please wait…" : submitLabel}</Button>
      </fieldset>
      {isSubmitting && <Message kind="status">Submitting your details…</Message>}
      {submissionState.status === "error" && (
        <Message kind="alert">{submissionState.message}</Message>
      )}
      <Button variant="link" isDisabled={isSubmitting} onPress={handleModeChange}>
        {isSignUp ? "Sign in instead" : "Create an account instead"}
      </Button>
    </form>
  );
}
