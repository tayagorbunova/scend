import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "../button/button.module.css";

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className" | "style"> & {
  variant?: "primary" | "secondary";
};

export default function ButtonLink({ variant = "primary", ...props }: ButtonLinkProps) {
  return <Link {...props} className={styles[variant]} />;
}
