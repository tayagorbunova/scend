import { useState } from "react";
import { TextField } from "@/ui/text-field";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../../constants";
import styles from "./sign-up-fields.module.css";

type SignUpFieldsProps = {
  isReadOnly: boolean;
};

export default function SignUpFields({ isReadOnly }: SignUpFieldsProps) {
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
        variant="underlined"
        label="Name"
        name="name"
        autoComplete="name"
        isRequired
        isReadOnly={isReadOnly}
      />
      <TextField
        variant="underlined"
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        isRequired
        isReadOnly={isReadOnly}
      />
      <TextField
        variant="underlined"
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD_LENGTH}
        maxLength={MAX_PASSWORD_LENGTH}
        description={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        onChange={setPassword}
        isRequired
        isReadOnly={isReadOnly}
      />
      <TextField
        variant="underlined"
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        maxLength={MAX_PASSWORD_LENGTH}
        validate={validateConfirmation}
        isRequired
        isReadOnly={isReadOnly}
      />
    </div>
  );
}
