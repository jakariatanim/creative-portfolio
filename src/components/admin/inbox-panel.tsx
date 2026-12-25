"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, Download, MailOpen, Trash2 } from "lucide-react";

interface MessageItem {
  id: number;
  name: string;
  email: string;
  service: string;
  budget: string;
  body: string;
  isRead: boolean;
  isArchived: boolean;
  emailSent: boolean;
  emailError: string;
  createdAt: string;
}

export function InboxPanel() {
  const [items, setItems] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const res = await fetch("/api/admin/messages");
    if (res.ok) {
      const data = (await res.json()) as { items?: MessageItem[] };
      setItems(data.items ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/messages");
      if (active && res.ok) {
        const data = (await res.json()) as { items?: MessageItem[] };
        setItems(data.items ?? []);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  async function toggleRead(item: MessageItem) {
    await fetch(`/api/admin/messages/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !item.isRead }),
    });
    await reload();
  }

  async function toggleArchive(item: MessageItem) {
    await fetch(`/api/admin/messages/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !item.isArchived }),
    });
    await reload();
  }

  async function remove(item: MessageItem) {
    if (!window.confirm(`Delete message from "${item.name}"?`)) return;
    await fetch(`/api/admin/messages/${item.id}`, { method: "DELETE" });
    await reload();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-fg">Inbox</h2>
        <a
          href="/api/admin/messages/export"
          download="portfolio-messages.csv"
          className="bento-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" /> Export CSV
        </a>
      </div>

      <div className="space-y-3">
        {loading ? (
          <p className="text-sm text-muted">Loading messages...</p>
        ) : items.length === 0 ? (
          <div className="bento-card-sm p-6 text-sm text-muted">
            No inquiries yet.
          </div>
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className={`bento-card-sm space-y-3 p-5 ${item.isArchived ? "opacity-65" : ""}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-base font-bold text-fg">
                      {item.name}
                    </h3>
                    {!item.isRead ? (
                      <span className="rounded-full bg-badge-bg px-2 py-0.5 text-[10px] font-bold uppercase text-badge-fg">
                        Unread
                      </span>
                    ) : null}
                    {item.isArchived ? (
                      <span className="rounded-full border border-border px-2 py-0.5 text-[10px] font-bold uppercase text-muted">
                        Archived
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted">
                    {item.email}
                    {item.service ? ` · ${item.service}` : ""}
                    {item.budget ? ` · ${item.budget}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleRead(item)}
                    className="bento-btn-secondary inline-flex items-center gap-1 px-3 py-1 text-xs cursor-pointer"
                  >
                    <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.isRead ? "Mark Unread" : "Mark Read"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleArchive(item)}
                    className="bento-btn-secondary inline-flex items-center gap-1 px-3 py-1 text-xs cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.isArchived ? "Unarchive" : "Archive"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(item)}
                    className="inline-flex items-center gap-1 rounded-[10px] border-2 border-red-500/50 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-300 hover:bg-red-500/20 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>

              <p className="whitespace-pre-wrap text-sm text-fg">{item.body}</p>

              <p className="text-[11px] text-muted">
                Received: {new Date(item.createdAt).toLocaleString()} · Email alert:{" "}
                {item.emailSent ? "Sent" : item.emailError || "Not sent"}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
