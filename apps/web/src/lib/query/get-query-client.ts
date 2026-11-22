import { environmentManager, QueryClient } from "@tanstack/react-query";
import { dropEditedStampsWhenClosed } from "@/lib/stamps/stamp-queries";

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (environmentManager.isServer()) {
    return new QueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = new QueryClient();
    dropEditedStampsWhenClosed(browserQueryClient);
  }

  return browserQueryClient;
}
