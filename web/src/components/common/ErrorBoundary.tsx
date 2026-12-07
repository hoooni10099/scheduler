import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * A blank white page (as happened when one malformed Firestore document
 * threw during render) gives the user no clue what went wrong. This catches
 * any render error below it and shows a recoverable message instead.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled error in app:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-gray-700">문제가 발생했어요. 새로고침해 주세요.</p>
          <p className="max-w-md break-words text-xs text-gray-400">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded bg-gray-900 px-3 py-1.5 text-sm text-white"
          >
            새로고침
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
