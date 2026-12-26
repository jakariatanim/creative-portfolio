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
        <p className="font-mono text-xs text-muted">Error</p>
        <h1 className="mt-3 font-display text-3xl text-fg">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-fg-secondary">
          An unexpected error occurred while loading this page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bento-btn-primary inline-flex h-11 items-center px-5 text-sm cursor-pointer"
          >
            Try again
          </button>
          <Link href="/" className="bento-btn-secondary inline-flex h-11 items-center px-4 text-sm">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
