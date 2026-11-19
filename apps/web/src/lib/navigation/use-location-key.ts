import { usePathname, useSearchParams } from "next/navigation";

export function useLocationKey() {
  return `${usePathname()}?${useSearchParams().toString()}`;
}
