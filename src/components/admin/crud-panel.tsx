"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { UploadButton } from "./upload-button";

export interface FieldDef {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "checkbox" | "select" | "url";
  required?: boolean;
  options?: { value: string | number; label: string }[];
  defaultValue?: string | number | boolean;
  uploadFolder?: "creative-portfolio/images" | "creative-portfolio/cv" | "creative-portfolio/logos";
  uploadAccept?: string;
}

interface CrudPanelProps {
  title: string;
  resource: string;
  fields: FieldDef[];
  titleField: string;
  subtitleField?: string;
  onChanged?: () => void;
}

type RecordItem = Record<string, unknown> & { id: number };

export function CrudPanel({
  title,
  resource,
  fields,
  titleField,
  subtitleField,
  onChanged,
}: CrudPanelProps) {
  const [items, setItems] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/${resource}`);
      const data = (await res.json()) as { items?: RecordItem[] };
      setItems(data.items ?? []);
    } finally {
      setLoading(false);
    }
  }, [resource]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch(`/api/admin/${resource}`);
        const data = (await res.json()) as { items?: RecordItem[] };
        if (active) setItems(data.items ?? []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [resource]);

  function openNew() {
    const initial: Record<string, unknown> = {};
    for (const f of fields) {
      if (f.defaultValue !== undefined) initial[f.name] = f.defaultValue;
      else if (f.type === "checkbox") initial[f.name] = true;
      else if (f.type === "number") initial[f.name] = 0;
      else initial[f.name] = "";
    }
    setEditingId(null);
    setEditing(initial);
    setStatus(null);
  }

  function openEdit(item: RecordItem) {
    setEditingId(item.id);
    setEditing({ ...item });
    setStatus(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setStatus(null);

    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      const raw = editing[f.name];
      if (f.type === "number") payload[f.name] = Number(raw ?? 0);
      else if (f.type === "checkbox") payload[f.name] = Boolean(raw);
      else if (f.type === "select" && f.options?.some((o) => typeof o.value === "number")) {
        payload[f.name] = raw === "" || raw === null || raw === undefined ? null : Number(raw);
      } else {
        payload[f.name] = String(raw ?? "");
      }
    }

    const url = editingId
      ? `/api/admin/${resource}/${editingId}`
      : `/api/admin/${resource}`;
    const res = await fetch(url, {
      method: editingId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setStatus({ kind: "err", text: data.error || "Save failed" });
      return;
    }
    setEditing(null);
    setEditingId(null);
    setStatus({ kind: "ok", text: "Saved and revalidated." });
    await load();
    onChanged?.();
  }

  async function handleDelete(item: RecordItem) {
    if (!window.confirm(`Delete "${String(item[titleField] ?? item.id)}"? This cannot be undone.`)) {
      return;
    }
    setStatus(null);
    const res = await fetch(`/api/admin/${resource}/${item.id}`, {
      method: "DELETE",
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setStatus({ kind: "err", text: data.error || "Delete failed" });
      return;
    }
    setStatus({ kind: "ok", text: "Deleted." });
    await load();
    onChanged?.();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-fg">{title}</h2>
        <button
          type="button"
          onClick={openNew}
          className="bento-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Add New
        </button>
      </div>

      {status ? (
        <div
          className={`rounded-lg border-2 px-3 py-2 text-xs font-medium ${
            status.kind === "ok"
              ? "border-accent/60 bg-accent-soft text-fg"
              : "border-red-500/60 bg-red-500/10 text-red-300"
          }`}
        >
          {status.text}
        </div>
      ) : null}

      {editing ? (
        <form onSubmit={handleSave} className="bento-card-sm space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-fg">
              {editingId ? `Edit #${editingId}` : "New Item"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close form"
              className="rounded-lg p-1 text-muted hover:text-fg cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => {
              const val = editing[f.name];
              if (f.type === "checkbox") {
                return (
                  <label key={f.name} className="flex items-center gap-2 text-sm text-fg">
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => setEditing({ ...editing, [f.name]: e.target.checked })}
                      className="h-4 w-4 accent-accent"
                    />
                    {f.label}
                  </label>
                );
              }
              return (
                <div
                  key={f.name}
                  className={f.type === "textarea" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}
                >
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                    {f.label}
                  </label>
                  {f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      required={f.required}
                      value={String(val ?? "")}
                      onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                      className="w-full rounded-[10px] border-2 border-border bg-bg px-3 py-2 text-sm text-fg"
                    />
                  ) : f.type === "select" ? (
                    <select
                      value={String(val ?? "")}
                      onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                      className="w-full rounded-[10px] border-2 border-border bg-bg px-3 py-2 text-sm text-fg"
                    >
                      {f.options?.map((opt) => (
                        <option key={String(opt.value)} value={String(opt.value)}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <input
                        type={f.type === "number" ? "number" : "text"}
                        required={f.required}
                        value={String(val ?? "")}
                        onChange={(e) => setEditing({ ...editing, [f.name]: e.target.value })}
                        className="w-full rounded-[10px] border-2 border-border bg-bg px-3 py-2 text-sm text-fg"
                      />
                      {f.uploadFolder ? (
                        <UploadButton
                          folder={f.uploadFolder}
                          accept={f.uploadAccept}
                          label={`Upload ${f.label}`}
                          onUploaded={(url) =>
                            setEditing((prev) => (prev ? { ...prev, [f.name]: url } : prev))
                          }
                        />
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="bento-btn-secondary px-4 py-2 text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="bento-btn-primary px-5 py-2 text-xs cursor-pointer">
              Save
            </button>
          </div>
        </form>
      ) : null}

      <div className="bento-card-sm divide-y-2 divide-border overflow-hidden">
        {loading ? (
          <p className="p-5 text-sm text-muted">Loading...</p>
        ) : items.length === 0 ? (
          <p className="p-5 text-sm text-muted">No items yet.</p>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-fg">
                  {String(item[titleField] ?? `#${item.id}`)}
                  {item.isVisible === false ? (
                    <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-[10px] font-bold uppercase text-muted">
                      Hidden
                    </span>
                  ) : null}
                  {item.status === "draft" ? (
                    <span className="ml-2 rounded-full bg-badge-bg px-2 py-0.5 text-[10px] font-bold uppercase text-badge-fg">
                      Draft
                    </span>
                  ) : null}
                </p>
                {subtitleField && item[subtitleField] ? (
                  <p className="truncate text-xs text-muted">
                    {String(item[subtitleField])}
                  </p>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${String(item[titleField] ?? item.id)}`}
                  className="bento-btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete(item)}
                  aria-label={`Delete ${String(item[titleField] ?? item.id)}`}
                  className="inline-flex items-center gap-1 rounded-[10px] border-2 border-red-500/50 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
