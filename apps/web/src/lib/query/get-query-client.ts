import { environmentManager, QueryClient } from "@tanstack/react-query";
import { dropEditedStampsWhenClosed } from "@/lib/stamps/stamp-queries";

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (environmentManager.isServer()) {
    return new QueryClient();
  }

  // One client per browser tab: a client kept in state would be thrown away if the first render suspends.
  if (!browserQueryClient) {
    browserQueryClient = new QueryClient();
    dropEditedStampsWhenClosed(browserQueryClient);
  }

  return browserQueryClient;
}
