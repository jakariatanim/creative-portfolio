"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bento-card w-full max-w-sm space-y-5 p-7">
      <div className="space-y-2">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent border border-accent/30">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="font-display text-2xl font-bold text-fg">Admin Sign In</h1>
        <p className="text-sm text-muted">
          Manage portfolio content, projects, and settings.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-lg border-2 border-red-500/60 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
        >
          {error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="username" className="block text-xs font-bold uppercase tracking-wider text-muted">
          Username
        </label>
        <input
          id="username"
          type="text"
          required
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full rounded-[10px] border-2 border-border bg-bg px-3.5 py-2.5 text-sm text-fg"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-muted">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-[10px] border-2 border-border bg-bg px-3.5 py-2.5 text-sm text-fg"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="bento-btn-primary w-full px-4 py-2.5 text-sm cursor-pointer disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Sign In"}
      </button>

      <div className="pt-1 text-center">
        <Link href="/" className="text-xs font-medium text-muted hover:text-fg">
          ← Back to public site
        </Link>
      </div>
    </form>
  );
}
