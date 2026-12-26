"use client";

import { useState, type FormEvent } from "react";
import type { ContactSendMode } from "@/lib/contact-config";

interface ContactFormProps {
  services: string[];
  showService?: boolean;
  showBudget?: boolean;
  sendMode?: ContactSendMode;
  buttonText?: string;
  whatsappNumber?: string;
}

export function ContactForm({
  services,
  showService = true,
  showBudget = true,
  sendMode = "email",
  buttonText = "Send inquiry",
  whatsappNumber = "",
}: ContactFormProps) {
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
        body: JSON.stringify({
          name,
          email,
          service: showService ? service : "",
          budget: showBudget ? budget : "",
          body,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus({ kind: "err", text: data.error || "Could not send message." });
        return;
      }

      const rawWa = whatsappNumber.replace(/[^\d]/g, "");
      const waDigits = rawWa ? (rawWa.startsWith("01") ? `88${rawWa}` : rawWa) : "";
      if ((sendMode === "whatsapp" || sendMode === "both") && waDigits) {
        const lines = [
          `Hi, I am ${name}.`,
          `Email: ${email}`,
          showService && service ? `Service: ${service}` : "",
          showBudget && budget ? `Budget: ${budget}` : "",
          "",
          body,
        ].filter(Boolean);
        window.open(
          `https://wa.me/${waDigits}?text=${encodeURIComponent(lines.join("\n"))}`,
          "_blank",
          "noopener,noreferrer",
        );
      }

      setName("");
      setEmail("");
      setBudget("");
      setBody("");
      setStatus({
        kind: "ok",
        text:
          sendMode === "whatsapp"
            ? "Saved to inbox. Opening WhatsApp with your message."
            : sendMode === "both"
              ? "Saved to inbox, email alert triggered, and opening WhatsApp."
              : "Thank you. Your inquiry has been saved and I will reply soon.",
      });
    } catch {
      setStatus({ kind: "err", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
          className={`rounded-lg border px-4 py-3 text-xs ${
            status.kind === "ok"
              ? "border-accent/40 bg-accent-soft text-fg"
              : "border-negative/50 bg-negative/10 text-negative"
          }`}
        >
          {status.text}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="contact-name" className="block text-xs text-muted">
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
            className="h-11 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg placeholder:text-muted/70 transition-colors duration-150 focus:border-border-strong"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="block text-xs text-muted">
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
            className="h-11 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg placeholder:text-muted/70 transition-colors duration-150 focus:border-border-strong"
          />
        </div>
      </div>

      {showService || showBudget ? (
        <div className={`grid gap-4 ${showService && showBudget ? "sm:grid-cols-2" : "sm:grid-cols-1"}`}>
          {showService ? (
            <div className="space-y-1.5">
              <label htmlFor="contact-service" className="block text-xs text-muted">
                Service
              </label>
              <select
                id="contact-service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="h-11 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg transition-colors duration-150 focus:border-border-strong"
              >
                {services.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
          ) : null}
          {showBudget ? (
            <div className="space-y-1.5">
              <label htmlFor="contact-budget" className="block text-xs text-muted">
                Budget (optional)
              </label>
              <input
                id="contact-budget"
                type="text"
                maxLength={80}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="e.g. $250"
                className="h-11 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg placeholder:text-muted/70 transition-colors duration-150 focus:border-border-strong"
              />
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="contact-body" className="block text-xs text-muted">
          Project details
        </label>
        <textarea
          id="contact-body"
          rows={4}
          required
          minLength={10}
          maxLength={4000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Scope, timeline, and links if you have them"
          className="w-full rounded-lg border border-border bg-bg px-3 py-2.5 text-sm text-fg placeholder:text-muted/70 transition-colors duration-150 focus:border-border-strong"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bento-btn-primary h-11 w-full px-5 text-sm cursor-pointer disabled:opacity-60"
      >
        {submitting ? "Sending" : buttonText}
      </button>
    </form>
  );
}
