import { Suspense, type PropsWithChildren } from "react";
import { ServerBoundary } from "@/fake-server/server-boundary";
import { FlipBar } from "@/lab/flip-bar";
import { ProtoPanel } from "@/lab/proto-panel";
import { QueryProvider } from "@/lib/query/query-provider";
import { fraunces, geistMono, googleSansFlex } from "@/styles/fonts";
import "@/styles/globals.css";
import { ErrorBoundary } from "./error-boundary";
import ErrorPage from "./error";

document.documentElement.classList.add(
  googleSansFlex.variable,
  geistMono.variable,
  fraunces.variable,
);

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <QueryProvider>
      <ErrorBoundary fallback={(_error, retry) => <ErrorPage retry={retry} />}>
        <ServerBoundary>
          <Suspense fallback={null}>{children}</Suspense>
        </ServerBoundary>
      </ErrorBoundary>
      <ProtoPanel />
      <FlipBar />
    </QueryProvider>
  );
}
