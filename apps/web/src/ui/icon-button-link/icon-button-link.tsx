import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import styles from "../icon-button/icon-button.module.css";

type IconButtonLinkProps = Omit<
  ComponentProps<typeof Link>,
  "className" | "style" | "children" | "aria-label"
> & {
  label: string;
  children: ReactNode;
};

export default function IconButtonLink({ label, children, ...props }: IconButtonLinkProps) {
  return (
    <Link {...props} aria-label={label} className={styles.tertiary}>
      {children}
    </Link>
  );
}
