"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { getHrefPathname } from "@/lib/navigation/get-href-pathname";
import { isPlainClick } from "@/lib/navigation/is-plain-click";
import { useNavigate } from "@/lib/navigation/use-navigate";

type AppLinkProps = Omit<ComponentProps<"a">, "href"> & {
  href: string;
  prefetch?: boolean;
  transitionTypes?: string[];
};

export function AppLink({ href, prefetch, transitionTypes, onClick, ...props }: AppLinkProps) {
  const pathname = usePathname();
  const navigate = useNavigate();
  const isSamePage = getHrefPathname(href) === pathname;
  let linkPrefetch = prefetch;

  if (isSamePage) {
    linkPrefetch = false;
  }

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (!isSamePage || event.defaultPrevented || !isPlainClick(event)) {
      return;
    }

    event.preventDefault();
    navigate(href, { transitionTypes });
  }

  return (
    <NextLink
      href={href}
      prefetch={linkPrefetch}
      transitionTypes={transitionTypes}
      onClick={handleClick}
      {...props}
    />
  );
}
