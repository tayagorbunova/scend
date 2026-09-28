import { TextField } from "@/ui/text-field";
import { MAX_PASSWORD_LENGTH } from "../../constants";
import styles from "./sign-in-fields.module.css";

type SignInFieldsProps = {
  isReadOnly: boolean;
};

export default function SignInFields({ isReadOnly }: SignInFieldsProps) {
  return (
    <div className={styles.fields}>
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
        autoComplete="current-password"
        maxLength={MAX_PASSWORD_LENGTH}
        isRequired
        isReadOnly={isReadOnly}
      />
    </div>
  );
}
