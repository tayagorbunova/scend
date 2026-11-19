import { usePathname, useRouter } from "next/navigation";
import { addTransitionType, startTransition } from "react";
import { getHrefPathname } from "./get-href-pathname";

type NavigateOptions = {
  history?: "push" | "replace";
  transitionTypes?: string[];
};

function navigateWithinPage(
  href: string,
  { history = "push", transitionTypes = [] }: NavigateOptions,
) {
  if (href === `${window.location.pathname}${window.location.search}`) {
    return;
  }

  startTransition(() => {
    transitionTypes.forEach(addTransitionType);

    if (history === "replace") {
      window.history.replaceState(null, "", href);
    } else {
      window.history.pushState(null, "", href);
    }
  });
}

export function useNavigate() {
  const router = useRouter();
  const pathname = usePathname();

  return function navigate(href: string, options: NavigateOptions = {}) {
    if (getHrefPathname(href) === pathname) {
      navigateWithinPage(href, options);
      return;
    }

    if (options.history === "replace") {
      router.replace(href, { transitionTypes: options.transitionTypes });
    } else {
      router.push(href, { transitionTypes: options.transitionTypes });
    }
  };
}
