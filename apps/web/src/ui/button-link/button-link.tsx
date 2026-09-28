import Link from "next/link";
import type { ComponentProps } from "react";
import { AccentRing } from "../accent-ring";
import styles from "../button/button.module.css";

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className" | "style"> & {
  variant?: "primary" | "secondary";
};

export default function ButtonLink({ variant = "primary", children, ...props }: ButtonLinkProps) {
  return (
    <Link {...props} className={styles[variant]}>
      {children}
      <AccentRing />
    </Link>
  );
}
