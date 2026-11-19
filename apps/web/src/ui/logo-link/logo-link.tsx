"use client";

import { Link } from "react-aria-components";
import { Logo } from "../logo";
import { renderAppLink } from "../app-link";
import styles from "./logo-link.module.css";

type LogoLinkProps = {
  href: string;
};

export function LogoLink({ href }: LogoLinkProps) {
  return (
    <Link href={href} className={styles.logoLink} render={renderAppLink}>
      <Logo />
    </Link>
  );
}
