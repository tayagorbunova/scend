"use client";

import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { Component, startTransition, type PropsWithChildren, type ReactNode } from "react";
import { StampNotFound } from "@/features/editor";
import { isNotFoundError } from "@/lib/api/api-error";
import { PanelError } from "../panel-error/panel-error";

type PanelBoundaryProps = PropsWithChildren<{
  panelValue: string;
}>;

type CatchingBoundaryProps = PanelBoundaryProps & {
  resetQueries: () => void;
};

type CatchingBoundaryState = {
  error: Error | null;
  panelValue: string;
};

class CatchingBoundary extends Component<CatchingBoundaryProps, CatchingBoundaryState> {
  state: CatchingBoundaryState = { error: null, panelValue: this.props.panelValue };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  static getDerivedStateFromProps(props: CatchingBoundaryProps, state: CatchingBoundaryState) {
    if (props.panelValue === state.panelValue) {
      return null;
    }

    return { error: null, panelValue: props.panelValue };
  }

  componentDidMount() {
    if (this.state.error && !isNotFoundError(this.state.error)) {
      this.retry();
    }
  }

  retry = () => {
    this.props.resetQueries();
    startTransition(() => this.setState({ error: null }));
  };

  render(): ReactNode {
    if (!this.state.error) {
      return this.props.children;
    }

    if (isNotFoundError(this.state.error)) {
      return <StampNotFound />;
    }

    return <PanelError onRetry={this.retry} />;
  }
}

export function PanelBoundary({ panelValue, children }: PanelBoundaryProps) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <CatchingBoundary panelValue={panelValue} resetQueries={reset}>
          {children}
        </CatchingBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
