import { Suspense } from "react";
import { Outlet } from "react-router";
import { Switcher } from "@/experiments";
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
      <Switcher />
    </QueryProvider>
  );
}
