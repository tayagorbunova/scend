"use client";

import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { LoginLayout } from "./login-layout";
import { SignInFields } from "./sign-in-fields";
import { SignUpFields } from "./sign-up-fields";
import { useAuthForm } from "./use-auth-form";
import styles from "./auth-form.module.css";

const MODE_TEXT = {
  "sign-in": { title: "Sign in", submit: "Sign in", switchMode: "Create an account" },
  "sign-up": {
    title: "Create an account",
    submit: "Create account",
    switchMode: "Sign in instead",
  },
};

export function AuthForm() {
  const { mode, submission, handleSubmit, handleModeChange } = useAuthForm();

  const isSubmitting = submission.status === "pending";
  const text = MODE_TEXT[mode];

  let fields = <SignInFields isReadOnly={isSubmitting} />;

  if (mode === "sign-up") {
    fields = <SignUpFields isReadOnly={isSubmitting} />;
  }

  const submitButton = (
    <Button type="submit" isPending={isSubmitting}>
      {text.submit}
    </Button>
  );

  const modeSwitch = (
    <Button variant="secondary" isDisabled={isSubmitting} onPress={handleModeChange}>
      {text.switchMode}
    </Button>
  );

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <LoginLayout action={submitButton} secondaryAction={modeSwitch}>
        {submission.status === "error" && <Message kind="alert">{submission.message}</Message>}
        <fieldset className={styles.fieldset}>
          <legend>
            <VisuallyHidden>{text.title}</VisuallyHidden>
          </legend>
          {fields}
        </fieldset>
      </LoginLayout>
    </form>
  );
}
