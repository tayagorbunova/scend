"use client";

import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { LoginLayout } from "./login-layout";
import { SignInFields } from "./sign-in-fields";
import { useAuthForm } from "./use-auth-form";
import styles from "./auth-form.module.css";

export function AuthForm() {
  const { submission, handleSubmit } = useAuthForm();

  const isSubmitting = submission.status === "pending";

  const submitButton = (
    <Button type="submit" isPending={isSubmitting}>
      Sign in
    </Button>
  );

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <LoginLayout action={submitButton}>
        {submission.status === "error" && <Message kind="alert">{submission.message}</Message>}
        <fieldset className={styles.fieldset}>
          <legend>
            <VisuallyHidden>Sign in</VisuallyHidden>
          </legend>
          <SignInFields isReadOnly={isSubmitting} />
        </fieldset>
      </LoginLayout>
    </form>
  );
}
