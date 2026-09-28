import type { PropsWithChildren, ReactNode } from "react";
import { StampMark } from "@/ui/stamp-mark";
import { Wordmark } from "@/ui/wordmark";
import styles from "./login-layout.module.css";

type LoginLayoutProps = PropsWithChildren<{
  action: ReactNode;
  secondaryAction: ReactNode;
}>;

export default function LoginLayout({ action, secondaryAction, children }: LoginLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.main}>
        <div className={styles.envelope}>
          <div className={styles.flap}>
            <h1 className={styles.wordmark}>
              <Wordmark />
            </h1>
            <div className={styles.stamp}>
              <StampMark />
            </div>
          </div>
          <div className={styles.body}>{children}</div>
        </div>
        <div className={styles.actions}>
          <div className={styles.action}>{action}</div>
          <div className={styles.action}>{secondaryAction}</div>
        </div>
      </div>
    </div>
  );
}
