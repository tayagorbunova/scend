import type { LinkProps } from "react-aria-components";
import { AppLink } from "./app-link";

type LinkElementProps = Parameters<NonNullable<LinkProps["render"]>>[0];

export function renderAppLinkWith(transitionTypes: string[] | undefined) {
  return function renderLink(props: LinkElementProps) {
    if (!("href" in props) || props.href === undefined) {
      return <span {...props} />;
    }

    return <AppLink {...props} href={props.href} transitionTypes={transitionTypes} />;
  };
}

export const renderAppLink = renderAppLinkWith(undefined);
