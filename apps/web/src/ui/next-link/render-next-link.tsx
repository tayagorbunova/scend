import NextLink from "next/link";
import type { LinkProps } from "react-aria-components";

type LinkElementProps = Parameters<NonNullable<LinkProps["render"]>>[0];

export function renderNextLink(props: LinkElementProps) {
  if (!("href" in props)) {
    return <span {...props} />;
  }

  return <NextLink {...props} />;
}
