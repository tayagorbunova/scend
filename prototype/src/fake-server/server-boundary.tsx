import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Component, type PropsWithChildren, type ReactNode } from "react";
import { Navigate } from "react-router";
import { useBrowserLocation } from "@/shims/browser-location";
import { NotFoundSignal, RedirectSignal } from "./signals";

type ServerBoundaryProps = PropsWithChildren<{
  notFound?: ReactNode;
}>;

type SignalBoundaryProps = ServerBoundaryProps & {
  resetKey: string;
  onReset: () => void;
};

type SignalBoundaryState = {
  error: unknown;
  resetKey: string;
};

class SignalBoundary extends Component<SignalBoundaryProps, SignalBoundaryState> {
  state: SignalBoundaryState = { error: null, resetKey: this.props.resetKey };

  static getDerivedStateFromError(error: unknown): Partial<SignalBoundaryState> {
    return { error };
  }

  static getDerivedStateFromProps(
    props: SignalBoundaryProps,
    state: SignalBoundaryState,
  ): Partial<SignalBoundaryState> | null {
    if (props.resetKey === state.resetKey) {
      return null;
    }

    return { error: null, resetKey: props.resetKey };
  }

  componentDidUpdate(previous: SignalBoundaryProps) {
    if (previous.resetKey !== this.props.resetKey) {
      this.props.onReset();
    }
  }

  render() {
    const { error } = this.state;

    if (error instanceof RedirectSignal) {
      return <Navigate to={error.href} replace />;
    }

    if (error instanceof NotFoundSignal) {
      return this.props.notFound ?? null;
    }

    if (error) {
      throw error;
    }

    return this.props.children;
  }
}

export function ServerBoundary({ notFound, children }: ServerBoundaryProps) {
  const { pathname, search } = useBrowserLocation();

  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <SignalBoundary resetKey={pathname + search} onReset={reset} notFound={notFound}>
          {children}
        </SignalBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
