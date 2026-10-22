import { startTransition } from "react";
import { useLocation, useNavigate } from "react-router";
import { getQueryClient } from "@/lib/query/get-query-client";

export function useRouter() {
  const navigate = useNavigate();

  return {
    push(href: string) {
      startTransition(() => {
        void navigate(href);
      });
    },
    replace(href: string) {
      startTransition(() => {
        void navigate(href, { replace: true });
      });
    },
    back() {
      startTransition(() => {
        void navigate(-1);
      });
    },
    refresh() {
      void getQueryClient().invalidateQueries();
    },
  };
}

export function usePathname() {
  return useLocation().pathname;
}

export function useSelectedLayoutSegment() {
  return usePathname().split("/")[1] || null;
}
