"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { CrudPanel, type FieldDef } from "./crud-panel";
import { InboxPanel } from "./inbox-panel";
import { UploadButton } from "./upload-button";

type TabKey =
  | "overview"
  | "inbox"
  | "settings"
  | "header"
  | "hero"
  | "sections"
  | "services"
  | "projects"
  | "skills"
  | "content"
  | "account";

interface AdminShellProps {
  username: string;
}

interface SectionRow {
  key: string;
  heading: string;
  subheading: string;
  sortOrder: number;
  isVisible: boolean;
}

interface OptionRow {
  id: number;
  title?: string;
  name?: string;
}

const TABS: { key: TabKey; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "inbox", label: "Inbox" },
  { key: "header", label: "Header & Links" },
  { key: "hero", label: "Hero" },
  { key: "sections", label: "Sections" },
  { key: "services", label: "Services & Categories" },
  { key: "projects", label: "Projects" },
  { key: "skills", label: "Skills / Tools" },
  { key: "content", label: "Other Content" },
  { key: "settings", label: "Settings" },
  { key: "account", label: "Account" },
];

export function AdminShell({ username }: AdminShellProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("overview");
  const [serviceOpts, setServiceOpts] = useState<{ value: number | string; label: string }[]>([]);
  const [categoryOpts, setCategoryOpts] = useState<{ value: number | string; label: string }[]>([]);

  const loadRefs = useCallback(async () => {
    const [svcRes, catRes] = await Promise.all([
      fetch("/api/admin/services"),
      fetch("/api/admin/categories"),
    ]);
    if (svcRes.ok) {
      const d = (await svcRes.json()) as { items?: OptionRow[] };
      setServiceOpts([
        { value: "", label: "None" },
        ...(d.items ?? []).map((s) => ({ value: s.id, label: s.title ?? String(s.id) })),
      ]);
    }
    if (catRes.ok) {
      const d = (await catRes.json()) as { items?: OptionRow[] };
      setCategoryOpts(
        (d.items ?? []).map((c) => ({ value: c.id, label: c.name ?? String(c.id) })),
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const [svcRes, catRes] = await Promise.all([
        fetch("/api/admin/services"),
        fetch("/api/admin/categories"),
      ]);
      if (!active) return;
      if (svcRes.ok) {
        const d = (await svcRes.json()) as { items?: OptionRow[] };
        setServiceOpts([
          { value: "", label: "None" },
          ...(d.items ?? []).map((s) => ({ value: s.id, label: s.title ?? String(s.id) })),
        ]);
      }
      if (catRes.ok) {
        const d = (await catRes.json()) as { items?: OptionRow[] };
        setCategoryOpts(
          (d.items ?? []).map((c) => ({ value: c.id, label: c.name ?? String(c.id) })),
        );
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const projectFields: FieldDef[] = [
    { name: "title", label: "Title", type: "text", required: true },
    { name: "slug", label: "Slug (lowercase-hyphens)", type: "text", required: true },
    { name: "summary", label: "Summary", type: "textarea" },
    { name: "categoryId", label: "Category", type: "select", options: categoryOpts, defaultValue: categoryOpts[0]?.value ?? 1 },
    { name: "serviceId", label: "Service", type: "select", options: serviceOpts, defaultValue: "" },
    { name: "status", label: "Status", type: "select", options: [{ value: "draft", label: "Draft" }, { value: "published", label: "Published" }], defaultValue: "draft" },
    { name: "format", label: "Format", type: "select", options: [{ value: "16:9", label: "16:9 Video" }, { value: "9:16", label: "9:16 Vertical" }, { value: "gallery", label: "Gallery" }, { value: "campaign", label: "Meta Campaign" }], defaultValue: "16:9" },
    { name: "duration", label: "Duration (e.g. 00:48)", type: "text" },
    { name: "campaignDuration", label: "Campaign Duration", type: "text" },
    { name: "clientName", label: "Client Name", type: "text" },
    { name: "role", label: "Role", type: "text" },
    { name: "toolsUsed", label: "Tools Used", type: "text" },
    { name: "problem", label: "Problem", type: "textarea" },
    { name: "solution", label: "Solution", type: "textarea" },
    { name: "result", label: "Result", type: "textarea" },
    { name: "coverUrl", label: "Cover Image URL", type: "url", uploadFolder: "creative-portfolio/images" },
    { name: "coverAlt", label: "Cover Alt Text", type: "text" },
    { name: "youtubeUrl", label: "YouTube Unlisted URL", type: "url" },
    { name: "beforeImageUrl", label: "Before Image URL", type: "url", uploadFolder: "creative-portfolio/images" },
    { name: "afterImageUrl", label: "After Image URL", type: "url", uploadFolder: "creative-portfolio/images" },
    { name: "externalUrl", label: "External Link", type: "url" },
    { name: "practiceLabel", label: "Practice Label", type: "text", defaultValue: "Practice / Concept" },
    { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
    { name: "isPractice", label: "Label as Practice / Concept", type: "checkbox", defaultValue: true },
    { name: "isFeatured", label: "Featured", type: "checkbox", defaultValue: false },
    { name: "isVisible", label: "Visible on public site", type: "checkbox", defaultValue: true },
  ];

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="border-b-2 border-border bg-surface">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-badge-bg px-2.5 py-0.5 text-[11px] font-bold text-badge-fg">
              /admin
            </span>
            <h1 className="font-display text-lg font-bold text-fg">
              Portfolio CMS
            </h1>
            <span className="hidden text-xs text-muted sm:inline">
              Signed in as <strong className="text-fg">{username}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="bento-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs"
            >
              View Site <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="bento-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1280px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Admin sections" className="flex flex-wrap gap-1.5 lg:flex-col">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              aria-current={tab === t.key ? "page" : undefined}
              className={`rounded-[10px] border-2 px-3.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer ${
                tab === t.key
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-border bg-surface text-fg hover:bg-surface-2"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <main className="min-w-0 space-y-6">
          {tab === "overview" ? (
            <div className="bento-card space-y-3 p-6">
              <h2 className="font-display text-2xl font-bold text-fg">
                Welcome, {username}
              </h2>
              <p className="text-sm text-muted">
                Every public section, service, project, link, and visibility toggle is editable from the sidebar. All saves automatically revalidate public pages.
              </p>
            </div>
          ) : null}

          {tab === "inbox" ? <InboxPanel /> : null}

          {tab === "header" ? (
            <div className="space-y-8">
              <CrudPanel
                title="Navigation Items"
                resource="nav-items"
                titleField="label"
                subtitleField="href"
                fields={[
                  { name: "label", label: "Label", type: "text", required: true },
                  { name: "href", label: "Link / Hash", type: "text", required: true },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
              <CrudPanel
                title="Social Links"
                resource="social-links"
                titleField="label"
                subtitleField="url"
                fields={[
                  { name: "platform", label: "Platform", type: "text", required: true },
                  { name: "label", label: "Label", type: "text", required: true },
                  { name: "url", label: "URL", type: "url", required: true },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
            </div>
          ) : null}

          {tab === "hero" ? <HeroEditor /> : null}
          {tab === "sections" ? <SectionsEditor /> : null}

          {tab === "services" ? (
            <div className="space-y-8">
              <CrudPanel
                title="Services"
                resource="services"
                titleField="title"
                subtitleField="slug"
                onChanged={() => void loadRefs()}
                fields={[
                  { name: "title", label: "Title", type: "text", required: true },
                  { name: "slug", label: "Slug", type: "text", required: true },
                  { name: "shortDescription", label: "Short Description", type: "textarea" },
                  { name: "description", label: "Full Description", type: "textarea" },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isLead", label: "Lead Service", type: "checkbox", defaultValue: false },
                  { name: "isHighlighted", label: "Highlighted", type: "checkbox", defaultValue: true },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
              <CrudPanel
                title="Categories"
                resource="categories"
                titleField="name"
                subtitleField="slug"
                onChanged={() => void loadRefs()}
                fields={[
                  { name: "name", label: "Name", type: "text", required: true },
                  { name: "slug", label: "Slug", type: "text", required: true },
                  { name: "serviceId", label: "Linked Service", type: "select", options: serviceOpts, defaultValue: "" },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
            </div>
          ) : null}

          {tab === "projects" ? (
            <CrudPanel
              title="Projects & Case Studies"
              resource="projects"
              titleField="title"
              subtitleField="slug"
              fields={projectFields}
            />
          ) : null}

          {tab === "skills" ? (
            <CrudPanel
              title="Skills & Tools"
              resource="skills"
              titleField="name"
              subtitleField="groupLabel"
              fields={[
                { name: "name", label: "Tool / Skill Name", type: "text", required: true },
                { name: "groupLabel", label: "Group (e.g. Video Editing)", type: "text" },
                { name: "serviceId", label: "Linked Service", type: "select", options: serviceOpts, defaultValue: "" },
                { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
              ]}
            />
          ) : null}

          {tab === "content" ? (
            <div className="space-y-8">
              <CrudPanel
                title="How I Work (Process Steps)"
                resource="process-steps"
                titleField="title"
                subtitleField="stepNumber"
                fields={[
                  { name: "stepNumber", label: "Step # (e.g. 01)", type: "text", required: true },
                  { name: "title", label: "Title", type: "text", required: true },
                  { name: "description", label: "Description", type: "textarea" },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
              <CrudPanel
                title="Education"
                resource="education"
                titleField="degree"
                subtitleField="institution"
                fields={[
                  { name: "degree", label: "Degree / Program", type: "text", required: true },
                  { name: "institution", label: "Institution", type: "text", required: true },
                  { name: "period", label: "Period", type: "text" },
                  { name: "note", label: "Note", type: "textarea" },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
              <CrudPanel
                title="Certifications"
                resource="certifications"
                titleField="title"
                subtitleField="issuer"
                fields={[
                  { name: "title", label: "Title", type: "text", required: true },
                  { name: "issuer", label: "Issuer", type: "text", required: true },
                  { name: "issueYear", label: "Year", type: "text" },
                  { name: "credentialUrl", label: "Credential URL", type: "url" },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
              <CrudPanel
                title="Client Logos"
                resource="client-logos"
                titleField="name"
                fields={[
                  { name: "name", label: "Client Name", type: "text", required: true },
                  { name: "logoUrl", label: "Logo URL", type: "url", required: true, uploadFolder: "creative-portfolio/logos" },
                  { name: "websiteUrl", label: "Website URL", type: "url" },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
              <CrudPanel
                title="Testimonials"
                resource="testimonials"
                titleField="authorName"
                subtitleField="authorRole"
                fields={[
                  { name: "authorName", label: "Author Name", type: "text", required: true },
                  { name: "authorRole", label: "Role / Company", type: "text" },
                  { name: "quote", label: "Quote", type: "textarea", required: true },
                  { name: "avatarUrl", label: "Avatar URL", type: "url", uploadFolder: "creative-portfolio/images" },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
              <CrudPanel
                title="FAQ"
                resource="faqs"
                titleField="question"
                fields={[
                  { name: "question", label: "Question", type: "text", required: true },
                  { name: "answer", label: "Answer", type: "textarea", required: true },
                  { name: "sortOrder", label: "Sort Order", type: "number", defaultValue: 0 },
                  { name: "isVisible", label: "Visible", type: "checkbox", defaultValue: true },
                ]}
              />
            </div>
          ) : null}

          {tab === "settings" ? <SettingsEditor /> : null}
          {tab === "account" ? <PasswordEditor /> : null}
        </main>
      </div>
    </div>
  );
}

function SingletonForm({
  title,
  endpoint,
  fields,
}: {
  title: string;
  endpoint: string;
  fields: FieldDef[];
}) {
  const [form, setForm] = useState<Record<string, unknown> | null>(null);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch(endpoint);
      const data = (await res.json()) as { item?: Record<string, unknown> | null };
      setForm(data.item ?? {});
    })();
  }, [endpoint]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setMsg(null);
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      payload[f.name] = f.type === "checkbox" ? Boolean(form[f.name]) : String(form[f.name] ?? "");
    }
    const res = await fetch(endpoint, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    setMsg(
      res.ok
        ? { kind: "ok", text: "Saved and revalidated." }
        : { kind: "err", text: data.error || "Save failed" },
    );
  }

  if (!form) return <p className="text-sm text-muted">Loading {title}...</p>;

  return (
    <form onSubmit={onSubmit} className="bento-card space-y-4 p-6">
      <h2 className="font-display text-2xl font-bold text-fg">{title}</h2>
      {msg ? (
        <div
          className={`rounded-lg border-2 px-3 py-2 text-xs font-medium ${
            msg.kind === "ok"
              ? "border-accent/60 bg-accent-soft text-fg"
              : "border-red-500/60 bg-red-500/10 text-red-300"
          }`}
        >
          {msg.text}
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) =>
          f.type === "checkbox" ? (
            <label key={f.name} className="flex items-center gap-2 text-sm text-fg">
              <input
                type="checkbox"
                checked={Boolean(form[f.name])}
                onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                className="h-4 w-4 accent-accent"
              />
              {f.label}
            </label>
          ) : (
            <div key={f.name} className={f.type === "textarea" ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                {f.label}
              </label>
              {f.type === "textarea" ? (
                <textarea
                  rows={3}
                  value={String(form[f.name] ?? "")}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  className="w-full rounded-[10px] border-2 border-border bg-bg px-3 py-2 text-sm text-fg"
                />
              ) : f.type === "select" ? (
                <select
                  value={String(form[f.name] ?? "dark")}
                  onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                  className="w-full rounded-[10px] border-2 border-border bg-bg px-3 py-2 text-sm text-fg"
                >
                  {f.options?.map((o) => (
                    <option key={String(o.value)} value={String(o.value)}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    required={f.required}
                    value={String(form[f.name] ?? "")}
                    onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                    className="w-full rounded-[10px] border-2 border-border bg-bg px-3 py-2 text-sm text-fg"
                  />
                  {f.uploadFolder ? (
                    <UploadButton
                      folder={f.uploadFolder}
                      accept={f.uploadAccept}
                      label={`Upload ${f.label}`}
                      onUploaded={(url) => setForm((p) => (p ? { ...p, [f.name]: url } : p))}
                    />
                  ) : null}
                </div>
              )}
            </div>
          ),
        )}
      </div>
      <div className="flex justify-end">
        <button type="submit" className="bento-btn-primary px-5 py-2.5 text-sm cursor-pointer">
          Save Changes
        </button>
      </div>
    </form>
  );
}

function HeroEditor() {
  return (
    <SingletonForm
      title="Hero Settings"
      endpoint="/api/admin/hero"
      fields={[
        { name: "badgeText", label: "Badge Text", type: "text" },
        { name: "badgeVisible", label: "Show Badge", type: "checkbox" },
        { name: "headline", label: "Headline", type: "textarea", required: true },
        { name: "subheadline", label: "Subheadline", type: "textarea" },
        { name: "avatarUrl", label: "Avatar URL", type: "url", uploadFolder: "creative-portfolio/images" },
        { name: "avatarVisible", label: "Show Avatar", type: "checkbox" },
        { name: "showreelYoutubeUrl", label: "Showreel YouTube URL", type: "url" },
        { name: "showreelTitle", label: "Showreel Title", type: "text" },
        { name: "showreelDuration", label: "Showreel Duration", type: "text" },
        { name: "showreelVisible", label: "Show Showreel", type: "checkbox" },
        { name: "primaryCtaLabel", label: "Primary CTA Label", type: "text" },
        { name: "primaryCtaHref", label: "Primary CTA Link", type: "text" },
        { name: "primaryCtaVisible", label: "Show Primary CTA", type: "checkbox" },
        { name: "secondaryCtaLabel", label: "Secondary CTA Label", type: "text" },
        { name: "secondaryCtaHref", label: "Secondary CTA Link", type: "text" },
        { name: "secondaryCtaVisible", label: "Show Secondary CTA", type: "checkbox" },
        { name: "cvButtonLabel", label: "CV Button Label", type: "text" },
        { name: "cvButtonVisible", label: "Show CV Button", type: "checkbox" },
      ]}
    />
  );
}

function SettingsEditor() {
  return (
    <SingletonForm
      title="Site Settings & SEO"
      endpoint="/api/admin/settings"
      fields={[
        { name: "siteName", label: "Site Name", type: "text", required: true },
        { name: "logoText", label: "Logo Text", type: "text", required: true },
        { name: "logoUrl", label: "Logo Image URL", type: "url", uploadFolder: "creative-portfolio/logos" },
        { name: "headline", label: "Profile Headline", type: "text" },
        { name: "bio", label: "Short Bio", type: "textarea" },
        { name: "publicEmail", label: "Public Email", type: "text" },
        { name: "whatsappNumber", label: "WhatsApp Number", type: "text" },
        { name: "whatsappEnabled", label: "Show Floating WhatsApp", type: "checkbox" },
        { name: "location", label: "Location", type: "text" },
        { name: "cvUrl", label: "CV PDF URL", type: "url", uploadFolder: "creative-portfolio/cv", uploadAccept: "application/pdf" },
        { name: "headerCtaLabel", label: "Header CTA Label", type: "text" },
        { name: "headerCtaHref", label: "Header CTA Link", type: "text" },
        { name: "headerCtaVisible", label: "Show Header CTA", type: "checkbox" },
        { name: "seoTitle", label: "SEO Title", type: "text" },
        { name: "seoDescription", label: "SEO Description", type: "textarea" },
        { name: "ogImageUrl", label: "OG Image URL", type: "url", uploadFolder: "creative-portfolio/images" },
        { name: "footerText", label: "Footer Text", type: "text" },
        { name: "defaultTheme", label: "Default Theme", type: "select", options: [{ value: "dark", label: "Dark (Deep Slate)" }, { value: "light", label: "Light" }] },
      ]}
    />
  );
}

function SectionsEditor() {
  const [rows, setRows] = useState<SectionRow[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/admin/sections");
      const data = (await res.json()) as { items?: SectionRow[] };
      setRows(data.items ?? []);
    })();
  }, []);

  async function saveRow(row: SectionRow) {
    setMsg("");
    const res = await fetch(`/api/admin/sections/${row.key}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        heading: row.heading,
        subheading: row.subheading,
        sortOrder: Number(row.sortOrder),
        isVisible: Boolean(row.isVisible),
      }),
    });
    setMsg(res.ok ? `Saved "${row.key}".` : "Save failed.");
  }

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold text-fg">Home Sections</h2>
      {msg ? <p className="text-xs font-semibold text-accent">{msg}</p> : null}
      <div className="space-y-3">
        {rows.map((row, idx) => (
          <div key={row.key} className="bento-card-sm grid gap-3 p-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-3 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-accent">{row.key}</p>
              <input
                type="text"
                value={row.heading}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx] = { ...row, heading: e.target.value };
                  setRows(next);
                }}
                className="w-full rounded-lg border-2 border-border bg-bg px-2.5 py-1.5 text-sm text-fg"
              />
            </div>
            <div className="sm:col-span-4 space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted">Subheading</label>
              <input
                type="text"
                value={row.subheading}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx] = { ...row, subheading: e.target.value };
                  setRows(next);
                }}
                className="w-full rounded-lg border-2 border-border bg-bg px-2.5 py-1.5 text-sm text-fg"
              />
            </div>
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-muted">Order</label>
              <input
                type="number"
                value={row.sortOrder}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx] = { ...row, sortOrder: Number(e.target.value) };
                  setRows(next);
                }}
                className="w-full rounded-lg border-2 border-border bg-bg px-2.5 py-1.5 text-sm text-fg"
              />
            </div>
            <label className="sm:col-span-1 flex items-center gap-1.5 text-xs text-fg">
              <input
                type="checkbox"
                checked={row.isVisible}
                onChange={(e) => {
                  const next = [...rows];
                  next[idx] = { ...row, isVisible: e.target.checked };
                  setRows(next);
                }}
                className="h-4 w-4 accent-accent"
              />
              Show
            </label>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="button"
                onClick={() => void saveRow(row)}
                className="bento-btn-primary px-3 py-1.5 text-xs cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PasswordEditor() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setMsg({ kind: "err", text: data.error || "Password update failed" });
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setMsg({ kind: "ok", text: "Password updated. All previous cookies invalidated." });
  }

  return (
    <form onSubmit={onSubmit} className="bento-card max-w-md space-y-4 p-6">
      <h2 className="font-display text-2xl font-bold text-fg">Change Password</h2>
      {msg ? (
        <div
          className={`rounded-lg border-2 px-3 py-2 text-xs font-medium ${
            msg.kind === "ok"
              ? "border-accent/60 bg-accent-soft text-fg"
              : "border-red-500/60 bg-red-500/10 text-red-300"
          }`}
        >
          {msg.text}
        </div>
      ) : null}
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-muted">
          Current Password
        </label>
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full rounded-[10px] border-2 border-border bg-bg px-3 py-2 text-sm text-fg"
        />
      </div>
      <div className="space-y-1.5">
        <label className="block text-xs font-bold uppercase tracking-wider text-muted">
          New Password (min 8 chars)
        </label>
        <input
          type="password"
          required
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-[10px] border-2 border-border bg-bg px-3 py-2 text-sm text-fg"
        />
      </div>
      <button type="submit" className="bento-btn-primary px-5 py-2.5 text-sm cursor-pointer">
        Update Password
      </button>
    </form>
  );
}
