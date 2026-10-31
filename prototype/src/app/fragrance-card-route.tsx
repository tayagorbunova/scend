import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { useParams } from "react-router";
import { StampNotFound } from "@/features/editor";
import { FragranceCardPage } from "@/features/fragrance-card";
import { ApiError } from "@/lib/api/api-error";
import { ErrorBoundary } from "./error-boundary";
import { StampError } from "./stamp-error";
import { Titled } from "./titled";

const NOT_A_STAMP_STATUSES = new Set([400, 404]);

export function FragranceCardRoute() {
  const id = useParams().id ?? "";
  const { reset } = useQueryErrorResetBoundary();

  function renderFallback(error: Error, retry: () => void) {
    if (error instanceof ApiError && NOT_A_STAMP_STATUSES.has(error.status)) {
      return (
        <Titled title="Stamp not found">
          <StampNotFound />
        </Titled>
      );
    }

    function handleRetry() {
      reset();
      retry();
    }

    return <StampError retry={handleRetry} />;
  }

  return (
    <ErrorBoundary key={id} fallback={renderFallback}>
      <FragranceCardPage id={id} />
    </ErrorBoundary>
  );
}
