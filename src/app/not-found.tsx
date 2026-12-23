import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg p-6 text-fg">
      <div className="bento-card w-full max-w-md p-8 text-center">
        <span className="inline-flex rounded-full bg-badge-bg px-3 py-1 text-xs font-bold text-badge-fg">
          404
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-fg">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-muted">
          The page or case study you are looking for does not exist or is currently hidden.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="bento-btn-primary px-5 py-2.5 text-sm">
            Back to Home
          </Link>
          <Link href="/#work" className="bento-btn-secondary px-4 py-2.5 text-sm">
            View Work
          </Link>
        </div>
      </div>
    </main>
  );
}
