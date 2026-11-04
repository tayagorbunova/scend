"use client";

import { Link } from "react-aria-components";
import { Logo } from "../logo";
import { renderNextLink } from "../next-link";
import styles from "./logo-link.module.css";

type LogoLinkProps = {
  href: string;
};

export function LogoLink({ href }: LogoLinkProps) {
  return (
    <Link href={href} className={styles.logoLink} render={renderNextLink}>
      <Logo />
    </Link>
  );
}
