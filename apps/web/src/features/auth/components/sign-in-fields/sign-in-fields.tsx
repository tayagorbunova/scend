import { PASSWORD_LENGTH } from "@scend/contracts";
import { TextField } from "@/ui/text-field";
import styles from "./sign-in-fields.module.css";

type SignInFieldsProps = {
  isReadOnly: boolean;
};

export function SignInFields({ isReadOnly }: SignInFieldsProps) {
  return (
    <div className={styles.fields}>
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
        autoComplete="current-password"
        maxLength={PASSWORD_LENGTH.max}
        isRequired
        isReadOnly={isReadOnly}
      />
    </div>
  );
}
