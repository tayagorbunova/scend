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
      const queryClient = getQueryClient();
      const isStampDetail = (key: readonly unknown[]) => key[0] === "stamps" && key.length === 2;

      void queryClient.invalidateQueries({ predicate: (query) => !isStampDetail(query.queryKey) });
      void queryClient.invalidateQueries({
        predicate: (query) => isStampDetail(query.queryKey),
        refetchType: "none",
      });
    },
  };
}

export function usePathname() {
  return useLocation().pathname;
}

export function useSelectedLayoutSegment() {
  return usePathname().split("/")[1] || null;
}
