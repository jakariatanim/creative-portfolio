"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6 text-fg">
      <div className="bento-card w-full max-w-md p-8 text-center">
        <span className="inline-flex rounded-full bg-badge-bg px-3 py-1 text-xs font-bold text-badge-fg">
          Error
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-fg">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-muted">
          An unexpected error occurred while loading this page. Please try again.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bento-btn-primary px-5 py-2.5 text-sm cursor-pointer"
          >
            Try again
          </button>
          <Link href="/" className="bento-btn-secondary px-4 py-2.5 text-sm">
            Go Home
          </Link>
        </div>
      </div>
    </main>
  );
}
