import { NAME_MAX_LENGTH, PASSWORD_LENGTH } from "@scend/contracts";
import { useState } from "react";
import { TextField } from "@/ui/text-field";
import styles from "./sign-up-fields.module.css";

type SignUpFieldsProps = {
  isReadOnly: boolean;
};

export function SignUpFields({ isReadOnly }: SignUpFieldsProps) {
  const [password, setPassword] = useState("");

  function validateConfirmation(confirmation: string) {
    if (confirmation !== password) {
      return "Passwords don't match.";
    }

    return null;
  }

  return (
    <div className={styles.fields}>
      <TextField
        label="Name"
        name="name"
        autoComplete="name"
        maxLength={NAME_MAX_LENGTH}
        isRequired
        isReadOnly={isReadOnly}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        isRequired
        isReadOnly={isReadOnly}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={PASSWORD_LENGTH.min}
        maxLength={PASSWORD_LENGTH.max}
        description={`At least ${PASSWORD_LENGTH.min} characters.`}
        onChange={setPassword}
        isRequired
        isReadOnly={isReadOnly}
      />
      <TextField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        maxLength={PASSWORD_LENGTH.max}
        validate={validateConfirmation}
        isRequired
        isReadOnly={isReadOnly}
      />
    </div>
  );
}
