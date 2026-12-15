'use client';

import { Component, type ReactNode } from 'react';

export type ErrorBoundaryContainerProps = {
  /** Rendered instead of the children after a failure. `retry` tries the children again. */
  fallback: (retry: () => void) => ReactNode;
  /** When this changes after a failure (e.g. the user edited their data), try the children again. */
  resetKey?: unknown;
  children: ReactNode;
};

/**
 * Catches a render error in the children so the rest of the page keeps working. It deliberately
 * keeps no copy of the error and logs nothing: messages can contain what the user typed, and the
 * user cannot act on a stack trace.
 */
export class ErrorBoundaryContainer extends Component<
  ErrorBoundaryContainerProps,
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidUpdate(prev: ErrorBoundaryContainerProps) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.retry();
  }

  retry = () => this.setState({ failed: false });

  override render() {
    return this.state.failed ? this.props.fallback(this.retry) : this.props.children;
  }
}
