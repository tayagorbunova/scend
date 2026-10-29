import { Suspense } from "react";
import { Outlet } from "react-router";
import { FlipBar } from "@/lab/flip-bar";
import { ProtoPanel } from "@/lab/proto-panel";
import { QueryProvider } from "@/lib/query/query-provider";
import { ErrorBoundary } from "./error-boundary";
import { RootError } from "./root-error";

export function RootLayout() {
  return (
    <QueryProvider>
      <ErrorBoundary fallback={(_error, retry) => <RootError retry={retry} />}>
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
      <ProtoPanel />
      <FlipBar />
    </QueryProvider>
  );
}
