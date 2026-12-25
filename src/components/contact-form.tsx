"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";

interface ContactFormProps {
  services: string[];
}

export function ContactForm({ services }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(services[0] ?? "");
  const [budget, setBudget] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, service, budget, body, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus({ kind: "err", text: data.error || "Could not send message." });
        return;
      }
      setName("");
      setEmail("");
      setBudget("");
      setBody("");
      setStatus({
        kind: "ok",
        text: "Thank you! Your inquiry has been saved and I will reply soon.",
      });
    } catch {
      setStatus({ kind: "err", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Honeypot field — hidden from humans */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {status ? (
        <div
          role="status"
          className={`rounded-xl border-2 px-4 py-3 text-xs font-medium ${
            status.kind === "ok"
              ? "border-accent bg-accent-soft text-fg"
              : "border-red-500/60 bg-red-500/10 text-red-300"
          }`}
        >
          {status.text}
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="contact-name" className="block text-xs font-bold uppercase tracking-wider text-muted">
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-[10px] border-2 border-border bg-bg px-3.5 py-2.5 text-sm text-fg placeholder:text-muted"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="contact-email" className="block text-xs font-bold uppercase tracking-wider text-muted">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-[10px] border-2 border-border bg-bg px-3.5 py-2.5 text-sm text-fg placeholder:text-muted"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="contact-service" className="block text-xs font-bold uppercase tracking-wider text-muted">
            Service
          </label>
          <select
            id="contact-service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="w-full rounded-[10px] border-2 border-border bg-bg px-3.5 py-2.5 text-sm text-fg"
          >
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="Other">Other</option>
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="contact-budget" className="block text-xs font-bold uppercase tracking-wider text-muted">
            Budget (Optional)
          </label>
          <input
            id="contact-budget"
            type="text"
            maxLength={80}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. $200–$500"
            className="w-full rounded-[10px] border-2 border-border bg-bg px-3.5 py-2.5 text-sm text-fg placeholder:text-muted"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="contact-body" className="block text-xs font-bold uppercase tracking-wider text-muted">
          Project Details
        </label>
        <textarea
          id="contact-body"
          rows={4}
          required
          minLength={10}
          maxLength={4000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tell me about your video, design, or Meta Ads project..."
          className="w-full rounded-[10px] border-2 border-border bg-bg px-3.5 py-2.5 text-sm text-fg placeholder:text-muted"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bento-btn-primary inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm cursor-pointer disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {submitting ? "Sending..." : "Send Inquiry"}
      </button>
    </form>
  );
}
