import {
  addTransitionType,
  createContext,
  use,
  useTransition,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type Ref,
} from "react";

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  prefetch?: boolean | null;
  replace?: boolean;
  scroll?: boolean;
  transitionTypes?: string[];
  ref?: Ref<HTMLAnchorElement>;
};

const PRIMARY_BUTTON = 0;

const LinkStatusContext = createContext({ pending: false });

export function useLinkStatus() {
  return use(LinkStatusContext);
}

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    event.button === PRIMARY_BUTTON &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export default function Link({
  href,
  prefetch: _prefetch,
  replace = false,
  scroll: _scroll,
  transitionTypes,
  onClick,
  ref,
  ...props
}: LinkProps) {
  const [pending, startLinkTransition] = useTransition();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (event.defaultPrevented || !isPlainClick(event) || props.target === "_blank") {
      return;
    }

    event.preventDefault();
    startLinkTransition(() => {
      transitionTypes?.forEach(addTransitionType);

      if (replace) {
        window.history.replaceState(null, "", href);
      } else {
        window.history.pushState(null, "", href);
      }
    });
  }

  return (
    <LinkStatusContext value={{ pending }}>
      <a {...props} ref={ref} href={href} onClick={handleClick} />
    </LinkStatusContext>
  );
}
