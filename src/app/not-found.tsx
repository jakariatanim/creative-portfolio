import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6 text-fg">
      <div className="bento-card w-full max-w-md p-8 text-center">
        <p className="font-mono text-xs text-muted tabular-nums">404</p>
        <h1 className="mt-3 font-display text-3xl text-fg">Page not found</h1>
        <p className="mt-2 text-sm text-fg-secondary">
          The page or case study does not exist or is currently hidden.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className="bento-btn-primary inline-flex h-11 items-center px-5 text-sm">
            Back to home
          </Link>
          <Link href="/#work" className="bento-btn-secondary inline-flex h-11 items-center px-4 text-sm">
            View work
          </Link>
        </div>
      </div>
    </main>
  );
}
