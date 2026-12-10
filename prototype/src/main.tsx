import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { isSignal } from "./fake-server/signals";
import { BrowserLocationRouter } from "./shims/browser-location";
import { AppRoutes } from "./app/app-routes";
import iconUrl from "./app/icon.svg?url";

document.head.append(
  Object.assign(document.createElement("link"), { rel: "icon", type: "image/svg+xml", href: iconUrl }),
);

const root = document.getElementById("root");

if (!root) {
  throw new Error("index.html needs a #root element");
}

// Next doesn't log redirect() and notFound() as errors, so the prototype doesn't either.
function reportCaughtError(error: unknown, { componentStack }: { componentStack?: string }) {
  if (!isSignal(error)) {
    console.error(error, componentStack);
  }
}

createRoot(root, { onCaughtError: reportCaughtError }).render(
  <StrictMode>
    <BrowserLocationRouter>
      <AppRoutes />
    </BrowserLocationRouter>
  </StrictMode>,
);
