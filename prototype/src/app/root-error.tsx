import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import styles from "./root-error.module.css";

type RootErrorProps = {
  retry: () => void;
};

export function RootError({ retry }: RootErrorProps) {
  return (
    <main className={styles.page}>
      <Message kind="alert">Something went wrong. Please try again.</Message>
      <Button onPress={retry}>Try again</Button>
    </main>
  );
}
