"use client";

import NextLink from "next/link";
import { Link, type LinkProps } from "react-aria-components";
import { AccentRing, getAccentRingState } from "../accent-ring";
import { Avatar } from "../avatar";
import buttonStyles from "../button/button.module.css";
import styles from "./avatar-link.module.css";

type AvatarLinkProps = {
  href: string;
  name: string;
};

type LinkElementProps = Parameters<NonNullable<LinkProps["render"]>>[0];

function renderNextLink(props: LinkElementProps) {
  if (!("href" in props)) {
    return <span {...props} />;
  }

  return <NextLink {...props} />;
}

export function AvatarLink({ href, name }: AvatarLinkProps) {
  return (
    <Link
      href={href}
      className={`${buttonStyles.button} ${buttonStyles.secondary} ${styles.avatarLink}`}
      render={renderNextLink}
    >
      {({ isHovered, isFocusVisible }) => (
        <>
          <Avatar name={name} />
          <span className={styles.name}>{name}</span>
          <AccentRing state={getAccentRingState({ isHovered, isFocusVisible })} />
        </>
      )}
    </Link>
  );
}
