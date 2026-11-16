import { startTransition, type AnchorHTMLAttributes, type MouseEvent, type Ref } from "react";
import { useNavigate } from "react-router";

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
  transitionTypes?: string[];
  ref?: Ref<HTMLAnchorElement>;
};

const PRIMARY_BUTTON = 0;

export default function Link({
  href,
  prefetch: _prefetch,
  replace = false,
  scroll: _scroll,
  transitionTypes: _transitionTypes,
  onClick,
  ref,
  ...props
}: LinkProps) {
  const navigate = useNavigate();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    const isPlainClick =
      event.button === PRIMARY_BUTTON &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.altKey;

    if (event.defaultPrevented || !isPlainClick || props.target === "_blank") {
      return;
    }

    event.preventDefault();
    startTransition(() => {
      void navigate(href, { replace });
    });
  }

  return <a {...props} ref={ref} href={href} onClick={handleClick} />;
}
