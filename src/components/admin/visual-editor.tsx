"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { parseHeroFrame, serializeHeroFrame, type HeroImageFrame } from "@/lib/hero-frame";
import { parseContactConfig, serializeContactConfig } from "@/lib/contact-config";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Inbox,
  LayoutGrid,
  ListOrdered,
  Loader2,
  LogOut,
  Mail,
  Navigation,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  User,
  Wrench,
} from "lucide-react";
import { UploadButton } from "./upload-button";
import { InboxPanel } from "./inbox-panel";
import { parseFooterConfig, serializeFooterConfig, type FooterConfig } from "@/lib/footer-config";

type SectionTab =
  | "navbar"
  | "hero"
  | "services"
  | "work"
  | "process"
  | "about"
  | "faq"
  | "contact"
  | "footer"
  | "privacy"
  | "inbox"
  | "settings"
  | "account";

type AnyRow = Record<string, unknown> & { id: number };

interface SectionMeta {
  key: string;
  heading: string;
  subheading: string;
  sortOrder: number;
  isVisible: boolean;
}

interface EditorState {
  settings: Record<string, unknown>;
  hero: Record<string, unknown>;
  sections: SectionMeta[];
  navItems: AnyRow[];
  socialLinks: AnyRow[];
  services: AnyRow[];
  categories: AnyRow[];
  projects: AnyRow[];
  skills: AnyRow[];
  processSteps: AnyRow[];
  education: AnyRow[];
  certifications: AnyRow[];
  faqs: AnyRow[];
}

interface SelectedTarget {
  kind: string;
  id?: number;
}

const LEFT_SECTIONS: { key: SectionTab; label: string; icon: typeof Sparkles; group: "canvas" | "system" }[] = [
  { key: "navbar", label: "Navigation Bar", icon: Navigation, group: "canvas" },
  { key: "hero", label: "Hero", icon: Sparkles, group: "canvas" },
  { key: "services", label: "Services", icon: LayoutGrid, group: "canvas" },
  { key: "work", label: "Work / Projects", icon: Play, group: "canvas" },
  { key: "process", label: "How I Work", icon: ListOrdered, group: "canvas" },
  { key: "about", label: "About & Tools", icon: Wrench, group: "canvas" },
  { key: "faq", label: "FAQ", icon: HelpCircle, group: "canvas" },
  { key: "contact", label: "Contact", icon: Mail, group: "canvas" },
  { key: "footer", label: "Footer", icon: Navigation, group: "canvas" },
  { key: "privacy", label: "Privacy Policy", icon: Shield, group: "canvas" },
  { key: "inbox", label: "Inbox", icon: Inbox, group: "system" },
  { key: "settings", label: "Settings", icon: Settings, group: "system" },
  { key: "account", label: "Account", icon: Shield, group: "system" },
];

const EMPTY_STATE: EditorState = {
  settings: {},
  hero: {},
  sections: [],
  navItems: [],
  socialLinks: [],
  services: [],
  categories: [],
  projects: [],
  skills: [],
  processSteps: [],
  education: [],
  certifications: [],
  faqs: [],
};

function selectRing(active: boolean) {
  return active
    ? "ring-2 ring-accent ring-offset-2 ring-offset-bg"
    : "hover:ring-1 hover:ring-accent/50 hover:ring-offset-1 hover:ring-offset-bg";
}

function TextField({
  label,
  value,
  onChange,
  multiline = false,
  placeholder = "",
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs text-muted">{label}</label>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 text-sm text-fg transition-colors duration-150 focus:border-accent"
        />
      ) : (
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg transition-colors duration-150 focus:border-accent"
        />
      )}
    </div>
  );
}

function ToggleField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-bg px-3 py-2 text-xs text-fg">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-accent"
      />
    </label>
  );
}

function SaveButton({
  label,
  saving,
  saved,
  onClick,
  fullWidth = false,
}: {
  label: string;
  saving: boolean;
  saved: boolean;
  onClick: () => void;
  fullWidth?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={saving}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-colors duration-150 cursor-pointer disabled:opacity-70 ${
        fullWidth ? "w-full" : "flex-1"
      } ${
        saved
          ? "border border-accent bg-accent-soft text-accent"
          : "bento-btn-primary"
      }`}
    >
      {saving ? (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          <span>Saving...</span>
        </>
      ) : saved ? (
        <>
          <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          <span>Saved</span>
        </>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}

export function VisualEditor({ username }: { username: string }) {
  const router = useRouter();
  const [data, setData] = useState<EditorState>(EMPTY_STATE);
  const [savedData, setSavedData] = useState<EditorState>(EMPTY_STATE);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<SectionTab>("hero");
  const [selected, setSelected] = useState<SelectedTarget>({ kind: "hero-headline" });
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [workFilter, setWorkFilter] = useState<string>("all");
  const [newPwd, setNewPwd] = useState({ currentPassword: "", newPassword: "" });
  const dragRef = useRef<{
    mode: "pan" | "resize";
    startX: number;
    startY: number;
    orig: HeroImageFrame;
  } | null>(null);

  const showToast = useCallback((kind: "ok" | "err", text: string) => {
    setToast({ kind, text });
    if (kind === "ok" && !text.startsWith("Reset")) {
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 2000);
    }
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  }, []);

  const loadAll = useCallback(async () => {
    const endpoints = [
      "/api/admin/settings",
      "/api/admin/hero",
      "/api/admin/sections",
      "/api/admin/nav-items",
      "/api/admin/social-links",
      "/api/admin/services",
      "/api/admin/categories",
      "/api/admin/projects",
      "/api/admin/skills",
      "/api/admin/process-steps",
      "/api/admin/education",
      "/api/admin/certifications",
      "/api/admin/faqs",
    ];
    const results = await Promise.all(
      endpoints.map((u) => fetch(u).then((r) => (r.ok ? r.json() : {}))),
    );
    const nextState: EditorState = {
      settings: (results[0] as { item?: Record<string, unknown> }).item ?? {},
      hero: (results[1] as { item?: Record<string, unknown> }).item ?? {},
      sections: (results[2] as { items?: SectionMeta[] }).items ?? [],
      navItems: (results[3] as { items?: AnyRow[] }).items ?? [],
      socialLinks: (results[4] as { items?: AnyRow[] }).items ?? [],
      services: (results[5] as { items?: AnyRow[] }).items ?? [],
      categories: (results[6] as { items?: AnyRow[] }).items ?? [],
      projects: (results[7] as { items?: AnyRow[] }).items ?? [],
      skills: (results[8] as { items?: AnyRow[] }).items ?? [],
      processSteps: (results[9] as { items?: AnyRow[] }).items ?? [],
      education: (results[10] as { items?: AnyRow[] }).items ?? [],
      certifications: (results[11] as { items?: AnyRow[] }).items ?? [],
      faqs: (results[12] as { items?: AnyRow[] }).items ?? [],
    };
    setData(nextState);
    setSavedData(nextState);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (active) await loadAll();
    })();
    return () => {
      active = false;
    };
  }, [loadAll]);

  function sectionOf(key: string): SectionMeta | undefined {
    return data.sections.find((s) => s.key === key);
  }

  function switchTab(tab: SectionTab) {
    setActiveTab(tab);
    if (tab === "navbar") setSelected({ kind: "nav-brand" });
    else if (tab === "hero") setSelected({ kind: "hero-headline" });
    else if (tab === "services") setSelected({ kind: "section-meta", id: undefined });
    else if (tab === "work") setSelected({ kind: "section-meta" });
    else if (tab === "process") setSelected({ kind: "section-meta" });
    else if (tab === "about") setSelected({ kind: "about-bio" });
    else if (tab === "faq") setSelected({ kind: "section-meta" });
    else if (tab === "contact") setSelected({ kind: "section-meta" });
    else if (tab === "footer") setSelected({ kind: "footer-info" });
    else if (tab === "privacy") setSelected({ kind: "privacy-editor" });
    else setSelected({ kind: tab });
  }

  function computeAutoSeo() {
    const siteName = String(data.settings.siteName ?? "").trim() || "Portfolio";
    const serviceNames = data.services
      .filter((s) => s.isVisible !== false)
      .map((s) => String(s.title ?? "").trim())
      .filter(Boolean);
    const roleSummary =
      serviceNames.length > 0
        ? serviceNames.join(", ")
        : String(data.settings.headline ?? "").trim();
    const autoSeoTitle = roleSummary ? `${siteName} — ${roleSummary}` : siteName;
    const rawDesc =
      String(data.settings.bio ?? "").trim() ||
      String(data.hero.subheadline ?? "").trim() ||
      "Freelance portfolio showcasing Video Editing, Graphic Design, and Meta Marketing.";
    const autoSeoDescription = rawDesc.slice(0, 160);
    return { autoSeoTitle, autoSeoDescription };
  }

  async function saveSettings() {
    setSaving(true);
    try {
      const { autoSeoTitle, autoSeoDescription } = computeAutoSeo();
      const payload = {
        ...data.settings,
        defaultTheme: "dark",
        seoTitle: autoSeoTitle,
        seoDescription: autoSeoDescription,
      };
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        setData((prev) => ({ ...prev, settings: payload }));
        setSavedData((prev) => ({ ...prev, settings: payload }));
      }
      showToast(res.ok ? "ok" : "err", res.ok ? "Settings saved" : json.error || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function saveHero() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/hero", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data.hero),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.ok) {
        setSavedData((prev) => ({ ...prev, hero: { ...data.hero } }));
      }
      showToast(res.ok ? "ok" : "err", res.ok ? "Hero saved" : json.error || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function savePrivacy(heading: string, body: string) {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/sections/privacy", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heading, subheading: body, isVisible: false }),
      });
      if (res.ok) {
        await loadAll();
        showToast("ok", "Privacy policy saved");
      } else {
        showToast("err", "Save failed");
      }
    } finally {
      setSaving(false);
    }
  }

  async function saveFooterConfig(cfg: FooterConfig) {
    setSaving(true);
    try {
      const subheading = serializeFooterConfig(cfg);
      const res = await fetch("/api/admin/sections/footer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heading: "Footer", subheading, isVisible: false }),
      });
      if (res.ok) {
        await loadAll();
        showToast("ok", "Footer links saved");
      } else {
        showToast("err", "Save failed");
      }
    } finally {
      setSaving(false);
    }
  }

  async function saveSectionMeta(key: string) {
    const s = sectionOf(key);
    if (!s) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/sections/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heading: s.heading,
          subheading: s.subheading,
          sortOrder: Number(s.sortOrder),
          isVisible: Boolean(s.isVisible),
        }),
      });
      if (res.ok) {
        setSavedData((prev) => ({
          ...prev,
          sections: prev.sections.map((x) => (x.key === key ? { ...s } : x)),
        }));
      }
      showToast(res.ok ? "ok" : "err", res.ok ? "Section updated" : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function saveRow(resource: string, row: AnyRow) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/${resource}/${row.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(row),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; item?: AnyRow };
      if (!res.ok) {
        showToast("err", json.error || "Save failed");
        return;
      }
      showToast("ok", "Saved to live site");
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function createRow(resource: string, payload: Record<string, unknown>, targetKind: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/${resource}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; item?: AnyRow };
      if (!res.ok || !json.item) {
        showToast("err", json.error || "Could not create item");
        return;
      }
      showToast("ok", "Item added");
      await loadAll();
      setSelected({ kind: targetKind, id: json.item.id });
    } finally {
      setSaving(false);
    }
  }

  async function deleteRow(resource: string, id: number, label: string) {
    if (!window.confirm(`Delete "${label}"?`)) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/${resource}/${id}`, { method: "DELETE" });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        showToast("err", json.error || "Delete failed");
        return;
      }
      showToast("ok", "Deleted");
      await loadAll();
      setSelected({ kind: "section-meta" });
    } finally {
      setSaving(false);
    }
  }

  async function moveRow(
    resource: "nav-items" | "social-links" | "services" | "projects" | "process-steps" | "faqs",
    list: AnyRow[],
    index: number,
    direction: -1 | 1,
  ) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    const items = copy.map((row, idx) => ({ id: row.id, sortOrder: idx + 1 }));
    const res = await fetch("/api/admin/reorder", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resource, items }),
    });
    if (res.ok) {
      showToast("ok", "Order updated");
      await loadAll();
    } else {
      showToast("err", "Could not reorder");
    }
  }

  function updateLocalRow(key: keyof EditorState, id: number, patch: Record<string, unknown>) {
    setData((prev) => ({
      ...prev,
      [key]: (prev[key] as AnyRow[]).map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }

  function updateLocalSection(sectionKey: string, patch: Partial<SectionMeta>) {
    setData((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.key === sectionKey ? { ...s, ...patch } : s)),
    }));
  }

  function resetSettings() {
    setData((prev) => ({ ...prev, settings: { ...savedData.settings } }));
    showToast("ok", "Reset to last saved version");
  }

  function resetHero() {
    setData((prev) => ({ ...prev, hero: { ...savedData.hero } }));
    showToast("ok", "Reset to last saved version");
  }

  function resetSection(sectionKey: string) {
    const orig = savedData.sections.find((x) => x.key === sectionKey);
    if (!orig) return;
    setData((prev) => ({
      ...prev,
      sections: prev.sections.map((x) => (x.key === sectionKey ? { ...orig } : x)),
    }));
    showToast("ok", "Reset to last saved version");
  }

  function resetRow(stateKey: keyof EditorState, id: number) {
    const orig = (savedData[stateKey] as AnyRow[]).find((r) => r.id === id);
    if (!orig) return;
    setData((prev) => ({
      ...prev,
      [stateKey]: (prev[stateKey] as AnyRow[]).map((r) => (r.id === id ? { ...orig } : r)),
    }));
    showToast("ok", "Reset to last saved version");
  }

  function resetWholeSection() {
    if (!window.confirm("Reset all unsaved changes in this entire section?")) return;
    setData((prev) => {
      if (activeTab === "navbar") {
        return { ...prev, settings: { ...savedData.settings }, navItems: [...savedData.navItems] };
      }
      if (activeTab === "hero") {
        return { ...prev, hero: { ...savedData.hero } };
      }
      if (activeTab === "settings") {
        return { ...prev, settings: { ...savedData.settings } };
      }
      if (activeTab === "services") {
        return {
          ...prev,
          services: [...savedData.services],
          sections: prev.sections.map((s) =>
            s.key === "services" ? savedData.sections.find((x) => x.key === "services") ?? s : s,
          ),
        };
      }
      if (activeTab === "work") {
        return {
          ...prev,
          projects: [...savedData.projects],
          sections: prev.sections.map((s) =>
            s.key === "work" ? savedData.sections.find((x) => x.key === "work") ?? s : s,
          ),
        };
      }
      if (activeTab === "process") {
        return {
          ...prev,
          processSteps: [...savedData.processSteps],
          sections: prev.sections.map((s) =>
            s.key === "process" ? savedData.sections.find((x) => x.key === "process") ?? s : s,
          ),
        };
      }
      if (activeTab === "about") {
        return {
          ...prev,
          settings: { ...savedData.settings },
          skills: [...savedData.skills],
          education: [...savedData.education],
          certifications: [...savedData.certifications],
        };
      }
      if (activeTab === "faq") {
        return {
          ...prev,
          faqs: [...savedData.faqs],
          sections: prev.sections.map((s) =>
            s.key === "faq" ? savedData.sections.find((x) => x.key === "faq") ?? s : s,
          ),
        };
      }
      if (activeTab === "contact") {
        return {
          ...prev,
          socialLinks: [...savedData.socialLinks],
          sections: prev.sections.map((s) =>
            s.key === "contact" ? savedData.sections.find((x) => x.key === "contact") ?? s : s,
          ),
        };
      }
      return prev;
    });
    showToast("ok", "Reset entire section");
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const catNameById = new Map(data.categories.map((c) => [c.id, String(c.name)]));
  const catSlugById = new Map(data.categories.map((c) => [c.id, String(c.slug)]));
  const filteredProjects = data.projects.filter(
    (p) => workFilter === "all" || catSlugById.get(Number(p.categoryId)) === workFilter,
  );

  const showInspector = activeTab !== "inbox" && activeTab !== "account";

  function renderCanvas(): ReactNode {
    if (loading) {
      return <div className="p-10 text-sm text-muted">Loading studio editor...</div>;
    }

    if (activeTab === "inbox") {
      return (
        <div className="mx-auto max-w-4xl p-6">
          <InboxPanel />
        </div>
      );
    }

    if (activeTab === "account") {
      return (
        <div className="mx-auto max-w-md p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void (async () => {
                const res = await fetch("/api/admin/password", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(newPwd),
                });
                const json = (await res.json().catch(() => ({}))) as { error?: string };
                if (res.ok) {
                  setNewPwd({ currentPassword: "", newPassword: "" });
                  showToast("ok", "Password updated. Old cookies invalidated.");
                } else {
                  showToast("err", json.error || "Update failed");
                }
              })();
            }}
            className="bento-card space-y-4 p-6"
          >
            <h2 className="font-display text-xl text-fg">Change password</h2>
            <p className="text-xs text-muted">
              Signed in as <span className="text-fg">{username}</span>
            </p>
            <div className="space-y-1.5">
              <label className="block text-xs text-muted">Current password</label>
              <input
                type="password"
                required
                value={newPwd.currentPassword}
                onChange={(e) => setNewPwd({ ...newPwd, currentPassword: e.target.value })}
                className="h-10 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs text-muted">New password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPwd.newPassword}
                onChange={(e) => setNewPwd({ ...newPwd, newPassword: e.target.value })}
                className="h-10 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
              />
            </div>
            <button type="submit" className="bento-btn-primary h-10 w-full text-sm cursor-pointer">
              Update password
            </button>
          </form>
        </div>
      );
    }

    if (activeTab === "settings") {
      const { autoSeoTitle, autoSeoDescription } = computeAutoSeo();
      return (
        <div className="mx-auto max-w-3xl space-y-5 p-6">
          <div className="space-y-1">
            <p className="font-mono text-xs text-accent">Global settings</p>
            <h2 className="font-display text-2xl text-fg">Site identity &amp; SEO</h2>
          </div>
          <div className="bento-card grid gap-4 p-6">
            <TextField
              label="Site name"
              value={String(data.settings.siteName ?? "")}
              onChange={(v) => setData({ ...data, settings: { ...data.settings, siteName: v } })}
            />
            <div className="rounded-xl border border-border bg-bg p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-accent">Automatic SEO Preview</span>
                <span className="text-[11px] text-muted">Auto-updates from Site name, Services &amp; Bio</span>
              </div>
              <p className="text-sm font-medium text-fg">{autoSeoTitle}</p>
              <p className="text-xs leading-relaxed text-fg-secondary">{autoSeoDescription}</p>
            </div>
            <div className="space-y-2">
              <TextField
                label="Social share image (og:image URL — optional)"
                value={String(data.settings.ogImageUrl ?? "")}
                onChange={(v) => setData({ ...data, settings: { ...data.settings, ogImageUrl: v } })}
              />
              <p className="text-[11px] text-muted">
                Shown as the preview thumbnail when your website link is shared on WhatsApp, Facebook, or LinkedIn. Leave empty to use the auto-generated card.
              </p>
              <UploadButton
                folder="creative-portfolio/images"
                label="Upload share image"
                onUploaded={(url) =>
                  setData((prev) => ({ ...prev, settings: { ...prev.settings, ogImageUrl: url } }))
                }
              />
            </div>
          </div>
          <p className="text-xs text-muted">
            Logo, Bio, CV, Email, WhatsApp, Social links, and Footer text live inside their own dedicated sections on the left.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetSettings}
              className="bento-btn-secondary inline-flex h-9 items-center gap-1.5 px-4 text-xs cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              Reset
            </button>
            <SaveButton label="Save settings" saving={saving} saved={justSaved} onClick={() => void saveSettings()} />
          </div>
        </div>
      );
    }

    if (activeTab === "navbar") {
      return (
        <div className="mx-auto max-w-4xl space-y-6 p-6">
          <p className="font-mono text-xs text-muted">
            Click logo, any menu link, or CTA button to edit it on the right
          </p>
          <div className="bento-card flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <button
              type="button"
              onClick={() => setSelected({ kind: "nav-brand" })}
              className={`inline-flex items-center gap-2.5 rounded-lg px-2 py-1 text-left cursor-pointer ${selectRing(selected.kind === "nav-brand")}`}
            >
              {data.settings.logoUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={String(data.settings.logoUrl)}
                  alt="Logo"
                  className="h-8 w-auto max-w-[120px] rounded object-contain"
                />
              ) : null}
              <span className="font-display text-base text-fg">
                {String(data.settings.logoText || data.settings.siteName || "Your Name")}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {data.navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected({ kind: "nav-item", id: item.id })}
                  className={`rounded-lg px-3 py-1.5 text-sm cursor-pointer ${
                    item.isVisible ? "text-fg-secondary" : "text-muted line-through opacity-60"
                  } ${selectRing(selected.kind === "nav-item" && selected.id === item.id)}`}
                >
                  {String(item.label)}
                </button>
              ))}
              <button
                type="button"
                onClick={() =>
                  void createRow(
                    "nav-items",
                    { label: "New Link", href: "#work", sortOrder: data.navItems.length + 1, isVisible: true },
                    "nav-item",
                  )
                }
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-dashed border-border-strong px-2.5 text-xs text-muted hover:text-fg cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" /> Add link
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSelected({ kind: "nav-cta" })}
              className={`bento-btn-secondary h-9 px-4 text-sm cursor-pointer ${
                data.settings.headerCtaVisible === false ? "opacity-50" : ""
              } ${selectRing(selected.kind === "nav-cta")}`}
            >
              {String(data.settings.headerCtaLabel || "Hire Me")}
            </button>
          </div>
        </div>
      );
    }

    if (activeTab === "hero") {
      const heroFrame = parseHeroFrame(data.hero.showreelDuration);
      const isFullHero = heroFrame.aspect === "full";
      const isPortraitHero = heroFrame.aspect === "portrait";
      const imgSrc = String(data.hero.avatarUrl || "/demo-hero.jpg");
      const updateHeroFrame = (next: HeroImageFrame) => {
        setData((prev) => ({
          ...prev,
          hero: { ...prev.hero, showreelDuration: serializeHeroFrame(next) },
        }));
      };

      return (
        <div className="mx-auto max-w-5xl space-y-6 p-6">
          <p className="font-mono text-xs text-muted">
            Click any text, button, or drag the photo directly to adjust framing
          </p>
          <div
            className="relative grid items-center gap-8 overflow-hidden rounded-2xl p-6 sm:p-10 lg:grid-cols-12"
            style={isFullHero ? { minHeight: `${Math.max(heroFrame.height, 440)}px` } : undefined}
          >
            {isFullHero && data.hero.showreelVisible !== false ? (
              <>
                <div
                  role="button"
                  tabIndex={0}
                  onPointerDown={(e) => {
                    setSelected({ kind: "hero-media" });
                    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                    dragRef.current = { mode: "pan", startX: e.clientX, startY: e.clientY, orig: heroFrame };
                  }}
                  onPointerMove={(e) => {
                    if (!dragRef.current || dragRef.current.mode !== "pan") return;
                    const dx = e.clientX - dragRef.current.startX;
                    const dy = e.clientY - dragRef.current.startY;
                    updateHeroFrame({ ...dragRef.current.orig, x: dragRef.current.orig.x - dx * 0.2, y: dragRef.current.orig.y - dy * 0.2 });
                  }}
                  onPointerUp={() => { dragRef.current = null; }}
                  className="absolute inset-0 cursor-grab active:cursor-grabbing"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt="Hero backdrop"
                    draggable={false}
                    className="h-full w-full object-cover pointer-events-none"
                    style={{
                      objectPosition: `${heroFrame.x}% ${heroFrame.y}%`,
                      transform: `scale(${heroFrame.scale})`,
                      transformOrigin: `${heroFrame.x}% ${heroFrame.y}%`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(to right, var(--bg) 20%, color-mix(in srgb, var(--bg) 72%, transparent) 55%, transparent 100%), linear-gradient(to top, var(--bg) 0%, transparent 25%)",
                    }}
                  />
                </div>
              </>
            ) : null}

            <div className={`relative z-10 space-y-5 ${isFullHero ? "lg:col-span-8" : "lg:col-span-6"}`}>
              <button
                type="button"
                onClick={() => setSelected({ kind: "hero-badge" })}
                className={`inline-flex items-center gap-2 rounded-lg px-2 py-1 text-xs text-muted cursor-pointer ${
                  data.hero.badgeVisible === false ? "opacity-40 line-through" : ""
                } ${selectRing(selected.kind === "hero-badge")}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                <span>{String(data.hero.badgeText || "Availability badge")}</span>
              </button>

              <button
                type="button"
                onClick={() => setSelected({ kind: "hero-headline" })}
                className={`block w-full rounded-xl p-2 text-left cursor-pointer ${selectRing(selected.kind === "hero-headline")}`}
              >
                <h1 className="font-display text-3xl leading-[1.08] text-fg sm:text-4xl">
                  {String(data.hero.headline || "Your headline")}
                </h1>
              </button>

              <button
                type="button"
                onClick={() => setSelected({ kind: "hero-subhead" })}
                className={`block w-full rounded-xl p-2 text-left cursor-pointer ${selectRing(selected.kind === "hero-subhead")}`}
              >
                <p className="text-sm leading-relaxed text-fg-secondary">
                  {String(data.hero.subheadline || "Short supporting sentence")}
                </p>
              </button>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSelected({ kind: "hero-cta-1" })}
                  className={`bento-btn-primary h-10 px-4 text-sm cursor-pointer ${
                    data.hero.primaryCtaVisible === false ? "opacity-40" : ""
                  } ${selectRing(selected.kind === "hero-cta-1")}`}
                >
                  {String(data.hero.primaryCtaLabel || "Primary CTA")}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected({ kind: "hero-cta-2" })}
                  className={`bento-btn-secondary h-10 px-4 text-sm cursor-pointer ${
                    data.hero.secondaryCtaVisible === false ? "opacity-40" : ""
                  } ${selectRing(selected.kind === "hero-cta-2")}`}
                >
                  {String(data.hero.secondaryCtaLabel || "Secondary CTA")}
                </button>
              </div>
            </div>

            {!isFullHero ? (
              <div className="relative z-10 lg:col-span-6">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelected({ kind: "hero-media" })}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected({ kind: "hero-media" });
                    }
                  }}
                  className={`group relative text-left select-none ${
                    isPortraitHero ? "mx-auto max-w-[400px] lg:ml-auto lg:mr-0" : "w-full"
                  } ${
                    data.hero.showreelVisible === false ? "opacity-40" : ""
                  } ${selectRing(selected.kind === "hero-media")}`}
                >
                  <div
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelected({ kind: "hero-media" });
                      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                      dragRef.current = {
                        mode: "pan",
                        startX: e.clientX,
                        startY: e.clientY,
                        orig: heroFrame,
                      };
                    }}
                    onPointerMove={(e) => {
                      if (!dragRef.current || dragRef.current.mode !== "pan") return;
                      const dx = e.clientX - dragRef.current.startX;
                      const dy = e.clientY - dragRef.current.startY;
                      updateHeroFrame({
                        ...dragRef.current.orig,
                        x: dragRef.current.orig.x - dx * 0.25,
                        y: dragRef.current.orig.y - dy * 0.25,
                      });
                    }}
                    onPointerUp={() => {
                      dragRef.current = null;
                    }}
                    className="relative w-full overflow-hidden cursor-grab active:cursor-grabbing"
                    style={{ height: `${heroFrame.height}px` }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgSrc}
                      alt="Hero visual"
                      draggable={false}
                      className="h-full w-full object-cover pointer-events-none"
                      style={{
                        objectPosition: `${heroFrame.x}% ${heroFrame.y}%`,
                        transform: `scale(${heroFrame.scale})`,
                        transformOrigin: `${heroFrame.x}% ${heroFrame.y}%`,
                      }}
                    />
                    {heroFrame.softFade ? (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(to top, var(--bg) 0%, transparent 32%), radial-gradient(circle at 50% 42%, transparent 55%, var(--bg) 100%)",
                        }}
                      />
                    ) : null}
                    <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md bg-bg/80 px-2 py-1 font-mono text-[10px] text-fg opacity-0 transition-opacity group-hover:opacity-100 tabular-nums">
                      Drag to move · {heroFrame.x}%, {heroFrame.y}% · {heroFrame.height}px
                    </span>
                  </div>

                  {/* Diagonal corner resize handle */}
                  <button
                    type="button"
                    aria-label="Drag corner to resize image height"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelected({ kind: "hero-media" });
                      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                      dragRef.current = {
                        mode: "resize",
                        startX: e.clientX,
                        startY: e.clientY,
                        orig: heroFrame,
                      };
                    }}
                    onPointerMove={(e) => {
                      if (!dragRef.current || dragRef.current.mode !== "resize") return;
                      const dy = e.clientY - dragRef.current.startY;
                      const dx = e.clientX - dragRef.current.startX;
                      const delta = Math.round(dy + dx * 0.35);
                      updateHeroFrame({
                        ...dragRef.current.orig,
                        height: dragRef.current.orig.height + delta,
                      });
                    }}
                    onPointerUp={() => {
                      dragRef.current = null;
                    }}
                    className="absolute right-2 bottom-2 flex h-6 w-6 cursor-nwse-resize items-center justify-center rounded-md border border-border-strong bg-surface text-accent shadow-sm"
                  >
                    <span className="h-2.5 w-2.5 border-r-2 border-b-2 border-current" />
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      );
    }

    if (activeTab === "services") {
      const meta = sectionOf("services");
      return (
        <div className="mx-auto max-w-5xl space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelected({ kind: "section-meta" })}
              className={`rounded-xl px-2 py-1 text-left cursor-pointer ${selectRing(selected.kind === "section-meta")}`}
            >
              <h2 className="font-display text-2xl text-fg">{meta?.heading || "Services"}</h2>
              <p className="text-xs text-muted">{meta?.subheading || "Click to edit heading"}</p>
            </button>
            <button
              type="button"
              onClick={() =>
                void createRow(
                  "services",
                  {
                    slug: `service-${Date.now()}`,
                    title: "New Service",
                    shortDescription: "Short service summary",
                    isLead: false,
                    isHighlighted: true,
                    sortOrder: data.services.length + 1,
                    isVisible: true,
                  },
                  "service",
                )
              }
              className="bento-btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" /> Add service
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
            {data.services.map((svc, idx) => {
              const isLead = Boolean(svc.isLead);
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setSelected({ kind: "service", id: svc.id })}
                  className={`bento-card flex flex-col p-5 text-left cursor-pointer ${
                    isLead ? "md:col-span-2 lg:col-span-6 bg-surface-2/60" : "md:col-span-1 lg:col-span-3"
                  } ${svc.isVisible === false ? "opacity-45" : ""} ${selectRing(selected.kind === "service" && selected.id === svc.id)}`}
                >
                  <div className="mb-4 flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
                    <span>{String(idx + 1).padStart(2, "0")}</span>
                    <span>{svc.isVisible === false ? "Hidden" : isLead ? "Lead" : "Visible"}</span>
                  </div>
                  <h3 className="font-display text-lg text-fg">{String(svc.title)}</h3>
                  <p className="mt-1.5 text-xs text-fg-secondary line-clamp-3">
                    {String(svc.shortDescription || "")}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (activeTab === "work") {
      const meta = sectionOf("work");
      return (
        <div className="mx-auto max-w-5xl space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelected({ kind: "section-meta" })}
              className={`rounded-xl px-2 py-1 text-left cursor-pointer ${selectRing(selected.kind === "section-meta")}`}
            >
              <h2 className="font-display text-2xl text-fg">{meta?.heading || "Selected Work"}</h2>
              <p className="text-xs text-muted">{meta?.subheading || "Click to edit section heading"}</p>
            </button>
            <button
              type="button"
              onClick={() =>
                void createRow(
                  "projects",
                  {
                    slug: `project-${Date.now()}`,
                    title: "New Project",
                    summary: "Short project summary",
                    categoryId: data.categories[0]?.id ?? 1,
                    status: "published",
                    format: "16:9",
                    isPractice: true,
                    practiceLabel: "Practice / Concept",
                    sortOrder: data.projects.length + 1,
                    isVisible: true,
                  },
                  "project",
                )
              }
              className="bento-btn-primary inline-flex h-9 items-center gap-1.5 px-3 text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" /> New project
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setWorkFilter("all")}
              className={`rounded-lg border px-3 py-1 text-xs cursor-pointer ${
                workFilter === "all"
                  ? "border-accent/50 bg-accent-soft text-accent"
                  : "border-border bg-surface text-muted"
              }`}
            >
              All ({data.projects.length})
            </button>
            {data.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setWorkFilter(String(cat.slug))}
                className={`rounded-lg border px-3 py-1 text-xs cursor-pointer ${
                  workFilter === String(cat.slug)
                    ? "border-accent/50 bg-accent-soft text-accent"
                    : "border-border bg-surface text-muted"
                }`}
              >
                {String(cat.name)}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelected({ kind: "project", id: project.id })}
                className={`bento-card flex flex-col overflow-hidden text-left cursor-pointer ${
                  project.isVisible === false ? "opacity-45" : ""
                } ${selectRing(selected.kind === "project" && selected.id === project.id)}`}
              >
                <div className="flex aspect-[16/9] items-center justify-center border-b border-border bg-bg text-xs text-muted">
                  {project.coverUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={String(project.coverUrl)}
                      alt={String(project.title)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="font-mono">{String(project.format || "16:9")} preview</span>
                  )}
                </div>
                <div className="space-y-1.5 p-4">
                  <div className="flex items-center justify-between font-mono text-[11px] text-muted">
                    <span>{catNameById.get(Number(project.categoryId)) || "Category"}</span>
                    <span>{String(project.status)}</span>
                  </div>
                  <h3 className="font-display text-base text-fg">{String(project.title)}</h3>
                  <p className="line-clamp-2 text-xs text-fg-secondary">
                    {String(project.summary || "")}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (activeTab === "process") {
      const meta = sectionOf("process");
      return (
        <div className="mx-auto max-w-5xl space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelected({ kind: "section-meta" })}
              className={`rounded-xl px-2 py-1 text-left cursor-pointer ${selectRing(selected.kind === "section-meta")}`}
            >
              <h2 className="font-display text-2xl text-fg">{meta?.heading || "How I Work"}</h2>
              <p className="text-xs text-muted">{meta?.subheading || "Click any step to edit"}</p>
            </button>
            <button
              type="button"
              onClick={() =>
                void createRow(
                  "process-steps",
                  {
                    stepNumber: String(data.processSteps.length + 1).padStart(2, "0"),
                    title: "New Step",
                    description: "Describe this step",
                    sortOrder: data.processSteps.length + 1,
                    isVisible: true,
                  },
                  "process",
                )
              }
              className="bento-btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" /> Add step
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.processSteps.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setSelected({ kind: "process", id: step.id })}
                className={`bento-card p-5 text-left cursor-pointer ${selectRing(selected.kind === "process" && selected.id === step.id)}`}
              >
                <span className="font-mono text-xs text-accent tabular-nums">
                  {String(step.stepNumber)}
                </span>
                <h3 className="mt-3 font-display text-base text-fg">{String(step.title)}</h3>
                <p className="mt-1.5 text-xs text-fg-secondary">{String(step.description || "")}</p>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (activeTab === "about") {
      const meta = sectionOf("about");
      return (
        <div className="mx-auto max-w-5xl space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelected({ kind: "section-meta" })}
              className={`rounded-xl px-2 py-1 text-left cursor-pointer ${selectRing(selected.kind === "section-meta")}`}
            >
              <h2 className="font-display text-2xl text-fg">{meta?.heading || "About & Tools"}</h2>
              <p className="text-xs text-muted">{meta?.subheading || "Click to edit section heading"}</p>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSelected({ kind: "about-bio" })}
            className={`bento-card block w-full p-6 text-left cursor-pointer ${selectRing(selected.kind === "about-bio")}`}
          >
            <p className="font-mono text-xs text-accent">Background / Bio</p>
            <p className="mt-2 text-sm text-fg-secondary">
              {String(data.settings.bio || "Click to write your short bio")}
            </p>
          </button>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="bento-card space-y-3 p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base text-fg">Tools</h3>
                <button
                  type="button"
                  onClick={() =>
                    void createRow(
                      "skills",
                      { name: "New Tool", groupLabel: "Video Editing", sortOrder: data.skills.length + 1, isVisible: true },
                      "skill",
                    )
                  }
                  className="text-xs text-accent hover:underline cursor-pointer"
                >
                  + Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {data.skills.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelected({ kind: "skill", id: s.id })}
                    className={`rounded-md border border-border bg-bg px-2.5 py-1 text-xs text-fg cursor-pointer ${selectRing(selected.kind === "skill" && selected.id === s.id)}`}
                  >
                    {String(s.name)}
                  </button>
                ))}
              </div>
            </div>

            <div className="bento-card space-y-3 p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base text-fg">Education</h3>
                <button
                  type="button"
                  onClick={() =>
                    void createRow(
                      "education",
                      { degree: "Degree Name", institution: "Institution", period: "2020–2024", sortOrder: data.education.length + 1, isVisible: true },
                      "education",
                    )
                  }
                  className="text-xs text-accent hover:underline cursor-pointer"
                >
                  + Add
                </button>
              </div>
              <div className="space-y-2">
                {data.education.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => setSelected({ kind: "education", id: e.id })}
                    className={`block w-full rounded-lg border border-border bg-bg p-3 text-left cursor-pointer ${selectRing(selected.kind === "education" && selected.id === e.id)}`}
                  >
                    <p className="text-xs font-medium text-fg">{String(e.degree)}</p>
                    <p className="text-[11px] text-muted">{String(e.institution)}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bento-card space-y-3 p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base text-fg">Certifications</h3>
                <button
                  type="button"
                  onClick={() =>
                    void createRow(
                      "certifications",
                      { title: "Certificate Title", issuer: "Issuer", issueYear: "2025", sortOrder: data.certifications.length + 1, isVisible: true },
                      "certification",
                    )
                  }
                  className="text-xs text-accent hover:underline cursor-pointer"
                >
                  + Add
                </button>
              </div>
              <div className="space-y-2">
                {data.certifications.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelected({ kind: "certification", id: c.id })}
                    className={`block w-full rounded-lg border border-border bg-bg p-3 text-left cursor-pointer ${selectRing(selected.kind === "certification" && selected.id === c.id)}`}
                  >
                    <p className="text-xs font-medium text-fg">{String(c.title)}</p>
                    <p className="text-[11px] text-muted">{String(c.issuer)}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelected({ kind: "about-cv" })}
            className={`bento-card flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left cursor-pointer ${selectRing(selected.kind === "about-cv")}`}
          >
            <div className="space-y-1">
              <p className="font-mono text-xs text-accent">Download CV button</p>
              <p className="text-sm text-fg">
                {String(data.hero.cvButtonLabel || "Download CV")}
                {data.hero.cvButtonVisible === false ? " · Hidden" : " · Visible"}
              </p>
              <p className="text-xs text-muted">
                {data.settings.cvUrl ? "PDF linked" : "No CV PDF uploaded yet"}
              </p>
            </div>
            <span className="bento-btn-secondary inline-flex h-8 items-center px-3 text-xs">
              Edit CV
            </span>
          </button>
        </div>
      );
    }

    if (activeTab === "faq") {
      const meta = sectionOf("faq");
      return (
        <div className="mx-auto max-w-4xl space-y-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelected({ kind: "section-meta" })}
              className={`rounded-xl px-2 py-1 text-left cursor-pointer ${selectRing(selected.kind === "section-meta")}`}
            >
              <h2 className="font-display text-2xl text-fg">{meta?.heading || "FAQ"}</h2>
              <p className="text-xs text-muted">{meta?.subheading || "Click any question to edit"}</p>
            </button>
            <button
              type="button"
              onClick={() =>
                void createRow(
                  "faqs",
                  { question: "New question?", answer: "Clear concise answer.", sortOrder: data.faqs.length + 1, isVisible: true },
                  "faq",
                )
              }
              className="bento-btn-secondary inline-flex h-9 items-center gap-1.5 px-3 text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" /> Add FAQ
            </button>
          </div>
          <div className="space-y-3">
            {data.faqs.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setSelected({ kind: "faq", id: f.id })}
                className={`bento-card block w-full p-5 text-left cursor-pointer ${selectRing(selected.kind === "faq" && selected.id === f.id)}`}
              >
                <p className="font-display text-base text-fg">{String(f.question)}</p>
                <p className="mt-1.5 text-xs text-fg-secondary">{String(f.answer)}</p>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (activeTab === "footer") {
      const footerRow = sectionOf("footer");
      const footerCfg = parseFooterConfig(footerRow?.subheading);

      return (
        <div className="mx-auto max-w-4xl space-y-6 p-6">
          <p className="font-mono text-xs text-muted">
            Click footer text, Privacy, or Back to top to edit it on the right
          </p>
          <div className="bento-card flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
            <button
              type="button"
              onClick={() => setSelected({ kind: "footer-info" })}
              className={`rounded-xl p-2 text-left cursor-pointer ${selectRing(selected.kind === "footer-info")}`}
            >
              <p className="font-display text-base text-fg">
                {String(data.settings.siteName || "Your Name")}
              </p>
              <p className="mt-1 text-xs text-muted">
                {String(data.settings.footerText || "Freelance creative portfolio")}
              </p>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelected({ kind: "footer-privacy" })}
                className={`rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-fg cursor-pointer ${
                  !footerCfg.showPrivacy ? "opacity-45 line-through" : ""
                } ${selectRing(selected.kind === "footer-privacy")}`}
              >
                {footerCfg.privacyLabel || "Privacy"}
              </button>

              <button
                type="button"
                onClick={() => setSelected({ kind: "footer-top" })}
                className={`inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-fg cursor-pointer ${
                  !footerCfg.showBackToTop ? "opacity-45 line-through" : ""
                } ${selectRing(selected.kind === "footer-top")}`}
              >
                <span>{footerCfg.backToTopLabel || "Back to top"}</span>
                <ArrowUp className="h-3 w-3 text-muted" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === "privacy") {
      const pRow = sectionOf("privacy");
      const heading = pRow?.heading || "Privacy policy";
      const body =
        pRow?.subheading ||
        "This portfolio collects only the details you submit through the contact form (name, email address, and project message) solely to reply to your inquiry.\n\nVideos use privacy-enhanced YouTube embeds (youtube-nocookie.com) that load only after you click play. Your theme choice is stored locally in your browser.\n\nTo remove a message you submitted, contact the email address listed on the home page or footer.";

      return (
        <div className="mx-auto max-w-3xl space-y-6 p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-xs text-muted">
              Click the policy card to edit heading and paragraphs
            </p>
            <Link
              href="/privacy"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
            >
              Open /privacy <ExternalLink className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
          <button
            type="button"
            onClick={() => setSelected({ kind: "privacy-editor" })}
            className={`bento-card block w-full space-y-4 p-6 text-left cursor-pointer ${selectRing(selected.kind === "privacy-editor")}`}
          >
            <h2 className="font-display text-2xl text-fg">{heading}</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-fg-secondary">
              {body}
            </p>
          </button>
        </div>
      );
    }

    // contact
    const meta = sectionOf("contact");
    const contactCfg = parseContactConfig(meta?.subheading);
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <button
          type="button"
          onClick={() => setSelected({ kind: "section-meta" })}
          className={`bento-card block w-full p-6 text-left cursor-pointer ${selectRing(selected.kind === "section-meta")}`}
        >
          <h2 className="font-display text-2xl text-fg">{meta?.heading || "Start a project"}</h2>
          <p className="mt-1 text-xs text-muted">Click to edit section heading</p>
        </button>

        <button
          type="button"
          onClick={() => setSelected({ kind: "contact-info" })}
          className={`bento-card block w-full space-y-2 p-6 text-left cursor-pointer ${selectRing(selected.kind === "contact-info")}`}
        >
          <p className="font-mono text-xs text-accent">Quick Info &amp; Intro</p>
          {contactCfg.introText ? (
            <p className="text-sm text-fg-secondary">{contactCfg.introText}</p>
          ) : null}
          <div className="grid gap-1 pt-1 text-xs text-muted">
            <p><span className="text-fg">Response time:</span> {contactCfg.responseTime || "Hidden"}</p>
            <p><span className="text-fg">Availability:</span> {contactCfg.availability || "Hidden"}</p>
            <p><span className="text-fg">Location:</span> {contactCfg.location || "Hidden"}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelected({ kind: "contact-details" })}
          className={`bento-card block w-full space-y-2 p-6 text-left cursor-pointer ${selectRing(selected.kind === "contact-details")}`}
        >
          <p className="font-mono text-xs text-accent">Email &amp; WhatsApp</p>
          <p className="text-sm text-fg">{String(data.settings.publicEmail || "Set public email")}</p>
          <p className="text-xs text-muted">
            WhatsApp button: {data.settings.whatsappNumber ? `wa.me/${String(data.settings.whatsappNumber).replace(/[^\d]/g, "")}` : "Not set"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSelected({ kind: "contact-form" })}
          className={`bento-card flex w-full flex-wrap items-center justify-between gap-3 p-6 text-left cursor-pointer ${selectRing(selected.kind === "contact-form")}`}
        >
          <div className="space-y-1">
            <p className="font-mono text-xs text-accent">Contact form</p>
            <p className="text-sm text-fg">
              Button: &ldquo;{contactCfg.buttonText}&rdquo; · Email delivery
            </p>
            <p className="text-xs text-muted">
              Service field: {contactCfg.showService ? "Shown" : "Hidden"} · Budget field:{" "}
              {contactCfg.showBudget ? "Shown" : "Hidden"}
            </p>
          </div>
          <span className="bento-btn-secondary inline-flex h-8 items-center px-3 text-xs">
            Edit form
          </span>
        </button>

        <div className="bento-card space-y-4 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base text-fg">Social links (optional · 3 per row)</h3>
              <p className="text-xs text-muted">Hide all to remove social links from Contact</p>
            </div>
            <button
              type="button"
              onClick={() =>
                void createRow(
                  "social-links",
                  { platform: "website", label: "New Link", url: "https://example.com", sortOrder: data.socialLinks.length + 1, isVisible: true },
                  "social",
                )
              }
              className="bento-btn-secondary inline-flex h-8 items-center gap-1 px-2.5 text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" /> Add social
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {data.socialLinks.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelected({ kind: "social", id: s.id })}
                className={`inline-flex items-center justify-between gap-1.5 rounded-lg border border-border bg-bg px-3 py-2 text-xs text-fg cursor-pointer ${
                  s.isVisible === false ? "opacity-45 line-through" : ""
                } ${selectRing(selected.kind === "social" && selected.id === s.id)}`}
              >
                <span className="truncate">{String(s.label)}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0 text-muted" strokeWidth={1.5} aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function renderInspector(): ReactNode {
    const k = selected.kind;

    if (k === "about-cv") {
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Download CV Inspector</p>
          <TextField
            label="Button label"
            value={String(data.hero.cvButtonLabel ?? "Download CV")}
            onChange={(v) => setData({ ...data, hero: { ...data.hero, cvButtonLabel: v } })}
          />
          <ToggleField
            label="Show Download CV button"
            checked={data.hero.cvButtonVisible !== false}
            onChange={(v) => setData({ ...data, hero: { ...data.hero, cvButtonVisible: v } })}
          />
          <div className="space-y-2">
            <TextField
              label="CV PDF URL"
              value={String(data.settings.cvUrl ?? "")}
              onChange={(v) => setData({ ...data, settings: { ...data.settings, cvUrl: v } })}
            />
            <UploadButton
              folder="creative-portfolio/cv"
              accept="application/pdf"
              label="Upload CV PDF"
              onUploaded={(url) =>
                setData((prev) => ({ ...prev, settings: { ...prev.settings, cvUrl: url } }))
              }
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                resetHero();
                resetSettings();
              }}
              className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset
            </button>
            <SaveButton
              label="Save CV"
              saving={saving}
              saved={justSaved}
              onClick={async () => {
                await saveHero();
                await saveSettings();
              }}
            />
          </div>
        </div>
      );
    }

    if (k === "contact-info") {
      const s = sectionOf("contact");
      const cfg = parseContactConfig(s?.subheading);
      const setCfg = (patch: Partial<typeof cfg>) => {
        const next = { ...cfg, ...patch };
        updateLocalSection("contact", { subheading: serializeContactConfig(next) });
      };
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Quick Info Inspector</p>
          <TextField
            label="Intro text"
            multiline
            value={cfg.introText}
            onChange={(v) => setCfg({ introText: v })}
          />
          <TextField
            label="Response time"
            value={cfg.responseTime}
            placeholder="Usually within 24 hours"
            onChange={(v) => setCfg({ responseTime: v })}
          />
          <TextField
            label="Availability"
            value={cfg.availability}
            placeholder="Open for freelance & monthly retainers"
            onChange={(v) => setCfg({ availability: v })}
          />
          <TextField
            label="Location"
            value={cfg.location}
            placeholder="Bangladesh (GMT+6) · Remote worldwide"
            onChange={(v) => setCfg({ location: v })}
          />
          <p className="text-xs text-muted">Leave any field blank to hide that line on the live site.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => resetSection("contact")}
              className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset
            </button>
            <SaveButton
              label="Save info"
              saving={saving}
              saved={justSaved}
              onClick={() => void saveSectionMeta("contact")}
            />
          </div>
        </div>
      );
    }

    if (k === "contact-form") {
      const s = sectionOf("contact");
      const cfg = parseContactConfig(s?.subheading);
      const setCfg = (patch: Partial<typeof cfg>) => {
        const next = { ...cfg, ...patch, sendMode: "email" as const };
        updateLocalSection("contact", { subheading: serializeContactConfig(next) });
      };
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Contact Form Inspector</p>
          <ToggleField
            label="Show Service field"
            checked={cfg.showService}
            onChange={(v) => setCfg({ showService: v })}
          />
          <ToggleField
            label="Show Budget field"
            checked={cfg.showBudget}
            onChange={(v) => setCfg({ showBudget: v })}
          />
          <TextField
            label="Submit button text"
            value={cfg.buttonText}
            onChange={(v) => setCfg({ buttonText: v })}
          />
          <p className="text-xs leading-relaxed text-muted">
            Every inquiry is saved to Inbox and emailed automatically when Resend is configured.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => resetSection("contact")}
              className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset
            </button>
            <SaveButton
              label="Save form"
              saving={saving}
              saved={justSaved}
              onClick={() => void saveSectionMeta("contact")}
            />
          </div>
        </div>
      );
    }

    if (k === "footer-info") {
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Footer Inspector</p>
          <TextField
            label="Footer brand name"
            value={String(data.settings.siteName ?? "")}
            onChange={(v) => setData({ ...data, settings: { ...data.settings, siteName: v } })}
          />
          <TextField
            label="Footer text"
            multiline
            value={String(data.settings.footerText ?? "")}
            onChange={(v) => setData({ ...data, settings: { ...data.settings, footerText: v } })}
          />
          <div className="flex gap-2">
            <button type="button" onClick={resetSettings} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save footer" saving={saving} saved={justSaved} onClick={() => void saveSettings()} />
          </div>
        </div>
      );
    }

    if (k === "footer-top" || k === "footer-privacy") {
      const footerRow = sectionOf("footer");
      const footerCfg = parseFooterConfig(footerRow?.subheading);

      const updateFooterLocal = (nextCfg: FooterConfig) => {
        const serialized = serializeFooterConfig(nextCfg);
        setData((prev) => {
          const exists = prev.sections.some((s) => s.key === "footer");
          if (exists) {
            return {
              ...prev,
              sections: prev.sections.map((s) =>
                s.key === "footer" ? { ...s, subheading: serialized } : s,
              ),
            };
          }
          return {
            ...prev,
            sections: [
              ...prev.sections,
              { key: "footer", heading: "Footer", subheading: serialized, sortOrder: 99, isVisible: false },
            ],
          };
        });
      };

      if (k === "footer-top") {
        return (
          <div className="space-y-4">
            <p className="font-mono text-xs text-accent">Back to top link</p>
            <TextField
              label="Label"
              value={footerCfg.backToTopLabel}
              onChange={(v) => updateFooterLocal({ ...footerCfg, backToTopLabel: v })}
            />
            <ToggleField
              label="Show Back to top"
              checked={footerCfg.showBackToTop}
              onChange={(v) => updateFooterLocal({ ...footerCfg, showBackToTop: v })}
            />
            <div className="flex gap-2">
              <button type="button" onClick={() => resetSection("footer")} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
              <SaveButton label="Save footer" saving={saving} saved={justSaved} onClick={() => void saveFooterConfig(footerCfg)} />
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Footer Privacy Link</p>
          <TextField
            label="Link label"
            value={footerCfg.privacyLabel}
            onChange={(v) => updateFooterLocal({ ...footerCfg, privacyLabel: v })}
          />
          <ToggleField
            label="Show Privacy link"
            checked={footerCfg.showPrivacy}
            onChange={(v) => updateFooterLocal({ ...footerCfg, showPrivacy: v })}
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => resetSection("footer")} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save footer" saving={saving} saved={justSaved} onClick={() => void saveFooterConfig(footerCfg)} />
          </div>
        </div>
      );
    }

    if (k === "privacy-editor") {
      const pRow = sectionOf("privacy");
      const heading = pRow?.heading || "Privacy policy";
      const body =
        pRow?.subheading ||
        "This portfolio collects only the details you submit through the contact form (name, email address, and project message) solely to reply to your inquiry.\n\nVideos use privacy-enhanced YouTube embeds (youtube-nocookie.com) that load only after you click play. Your theme choice is stored locally in your browser.\n\nTo remove a message you submitted, contact the email address listed on the home page or footer.";

      const updatePrivacyLocal = (patch: Partial<SectionMeta>) => {
        setData((prev) => {
          const exists = prev.sections.some((s) => s.key === "privacy");
          if (exists) {
            return {
              ...prev,
              sections: prev.sections.map((s) => (s.key === "privacy" ? { ...s, ...patch } : s)),
            };
          }
          return {
            ...prev,
            sections: [
              ...prev.sections,
              { key: "privacy", heading, subheading: body, sortOrder: 99, isVisible: false, ...patch },
            ],
          };
        });
      };

      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Privacy Policy Inspector</p>
          <TextField
            label="Page title"
            value={heading}
            onChange={(v) => updatePrivacyLocal({ heading: v })}
          />
          <TextField
            label="Policy paragraphs (separate with blank line)"
            multiline
            value={body}
            onChange={(v) => updatePrivacyLocal({ subheading: v })}
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => resetSection("privacy")} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save privacy" saving={saving} saved={justSaved} onClick={() => void savePrivacy(heading, body)} />
          </div>
        </div>
      );
    }

    if (k === "section-meta") {
      const s = sectionOf(activeTab);
      if (!s) return <p className="text-xs text-muted">Select an item on the canvas to edit.</p>;
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Section · {s.key}</p>
          <TextField
            label="Heading"
            value={s.heading}
            onChange={(v) => updateLocalSection(s.key, { heading: v })}
          />
          {s.key === "contact" ? (
            <p className="text-xs text-muted">
              Form fields, send mode, and button text are edited inside the Contact form card on the canvas.
            </p>
          ) : (
            <TextField
              label="Subheading"
              multiline
              value={s.subheading}
              onChange={(v) => updateLocalSection(s.key, { subheading: v })}
            />
          )}
          <ToggleField
            label="Visible on site"
            checked={Boolean(s.isVisible)}
            onChange={(v) => updateLocalSection(s.key, { isVisible: v })}
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => resetSection(s.key)} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save section" saving={saving} saved={justSaved} onClick={() => void saveSectionMeta(s.key)} />
          </div>
        </div>
      );
    }

    if (k === "nav-brand" || k === "nav-cta") {
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">
            {k === "nav-brand" ? "Brand / Logo" : "Header CTA Button"}
          </p>
          {k === "nav-brand" ? (
            <>
              <TextField
                label="Logo text"
                value={String(data.settings.logoText ?? "")}
                onChange={(v) => setData({ ...data, settings: { ...data.settings, logoText: v } })}
              />
              <TextField
                label="Logo image URL"
                value={String(data.settings.logoUrl ?? "")}
                onChange={(v) => setData({ ...data, settings: { ...data.settings, logoUrl: v } })}
              />
              <UploadButton
                folder="creative-portfolio/logos"
                label="Upload logo"
                onUploaded={(url) =>
                  setData((prev) => ({ ...prev, settings: { ...prev.settings, logoUrl: url } }))
                }
              />
            </>
          ) : (
            <>
              <TextField
                label="Button text"
                value={String(data.settings.headerCtaLabel ?? "")}
                onChange={(v) => setData({ ...data, settings: { ...data.settings, headerCtaLabel: v } })}
              />
              <TextField
                label="Button link"
                value={String(data.settings.headerCtaHref ?? "#contact")}
                onChange={(v) => setData({ ...data, settings: { ...data.settings, headerCtaHref: v } })}
              />
              <ToggleField
                label="Show CTA button"
                checked={data.settings.headerCtaVisible !== false}
                onChange={(v) => setData({ ...data, settings: { ...data.settings, headerCtaVisible: v } })}
              />
            </>
          )}
          <div className="flex gap-2">
            <button type="button" onClick={resetSettings} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save changes" saving={saving} saved={justSaved} onClick={() => void saveSettings()} />
          </div>
        </div>
      );
    }

    if (k === "nav-item") {
      const idx = data.navItems.findIndex((r) => r.id === selected.id);
      const row = data.navItems[idx];
      if (!row) return null;
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Navigation Link</p>
          <TextField label="Label" value={String(row.label ?? "")} onChange={(v) => updateLocalRow("navItems", row.id, { label: v })} />
          <TextField label="Link / hash" value={String(row.href ?? "")} onChange={(v) => updateLocalRow("navItems", row.id, { href: v })} />
          <ToggleField label="Visible" checked={Boolean(row.isVisible)} onChange={(v) => updateLocalRow("navItems", row.id, { isVisible: v })} />
          <div className="flex gap-2">
            <button type="button" onClick={() => void moveRow("nav-items", data.navItems, idx, -1)} className="bento-btn-secondary flex h-8 flex-1 items-center justify-center gap-1 text-xs cursor-pointer">
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} /> Earlier
            </button>
            <button type="button" onClick={() => void moveRow("nav-items", data.navItems, idx, 1)} className="bento-btn-secondary flex h-8 flex-1 items-center justify-center gap-1 text-xs cursor-pointer">
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} /> Later
            </button>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => resetRow("navItems", row.id)} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save link" saving={saving} saved={justSaved} onClick={() => void saveRow("nav-items", row)} />
          </div>
          <button type="button" onClick={() => void deleteRow("nav-items", row.id, String(row.label))} className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-negative/40 text-xs text-negative cursor-pointer">
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Delete
          </button>
        </div>
      );
    }

    if (k.startsWith("hero-")) {
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Hero Inspector</p>
          {k === "hero-badge" ? (
            <>
              <TextField label="Status text" value={String(data.hero.badgeText ?? "")} onChange={(v) => setData({ ...data, hero: { ...data.hero, badgeText: v } })} />
              <ToggleField label="Show status line" checked={Boolean(data.hero.badgeVisible)} onChange={(v) => setData({ ...data, hero: { ...data.hero, badgeVisible: v } })} />
            </>
          ) : null}
          {k === "hero-headline" ? (
            <TextField label="Headline" multiline value={String(data.hero.headline ?? "")} onChange={(v) => setData({ ...data, hero: { ...data.hero, headline: v } })} />
          ) : null}
          {k === "hero-subhead" ? (
            <TextField label="Subheadline" multiline value={String(data.hero.subheadline ?? "")} onChange={(v) => setData({ ...data, hero: { ...data.hero, subheadline: v } })} />
          ) : null}
          {k === "hero-cta-1" ? (
            <>
              <TextField label="Button text" value={String(data.hero.primaryCtaLabel ?? "")} onChange={(v) => setData({ ...data, hero: { ...data.hero, primaryCtaLabel: v } })} />
              <TextField label="Link" value={String(data.hero.primaryCtaHref ?? "")} onChange={(v) => setData({ ...data, hero: { ...data.hero, primaryCtaHref: v } })} />
              <ToggleField label="Show button" checked={Boolean(data.hero.primaryCtaVisible)} onChange={(v) => setData({ ...data, hero: { ...data.hero, primaryCtaVisible: v } })} />
            </>
          ) : null}
          {k === "hero-cta-2" ? (
            <>
              <TextField label="Button text" value={String(data.hero.secondaryCtaLabel ?? "")} onChange={(v) => setData({ ...data, hero: { ...data.hero, secondaryCtaLabel: v } })} />
              <TextField label="Link" value={String(data.hero.secondaryCtaHref ?? "")} onChange={(v) => setData({ ...data, hero: { ...data.hero, secondaryCtaHref: v } })} />
              <ToggleField label="Show button" checked={Boolean(data.hero.secondaryCtaVisible)} onChange={(v) => setData({ ...data, hero: { ...data.hero, secondaryCtaVisible: v } })} />
            </>
          ) : null}
          {k === "hero-media" ? (
            (() => {
              const frame = parseHeroFrame(data.hero.showreelDuration);
              const setFrame = (next: HeroImageFrame) =>
                setData((p) => ({
                  ...p,
                  hero: { ...p.hero, showreelDuration: serializeHeroFrame(next) },
                }));
              return (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-xs text-muted">
                      Drag the photo on the canvas to position it, or drag the bottom-right corner to resize.
                    </p>
                    <UploadButton
                      folder="creative-portfolio/images"
                      label="Upload hero image"
                      allowBgRemoval
                      onUploaded={(url) =>
                        setData((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            avatarUrl: url,
                            showreelVisible: true,
                            showreelDuration: serializeHeroFrame({
                              ...frame,
                              x: 50,
                              y: 22,
                              scale: 1,
                            }),
                          },
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFrame({ ...frame, aspect: "portrait", height: 440 })}
                      className={`h-8 rounded-lg border text-xs cursor-pointer ${
                        frame.aspect === "portrait"
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-bg text-muted"
                      }`}
                    >
                      Portrait (Tall)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrame({ ...frame, aspect: "wide", height: 380 })}
                      className={`h-8 rounded-lg border text-xs cursor-pointer ${
                        frame.aspect === "wide"
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-bg text-muted"
                      }`}
                    >
                      Wide
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrame({ ...frame, aspect: "short", height: 260 })}
                      className={`h-8 rounded-lg border text-xs cursor-pointer ${
                        frame.aspect === "short"
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-bg text-muted"
                      }`}
                    >
                      Short
                    </button>
                    <button
                      type="button"
                      onClick={() => setFrame({ ...frame, aspect: "full", height: 500 })}
                      className={`h-8 rounded-lg border text-xs cursor-pointer ${
                        frame.aspect === "full"
                          ? "border-accent bg-accent-soft text-accent"
                          : "border-border bg-bg text-muted"
                      }`}
                    >
                      Full Hero
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-muted tabular-nums">
                      <span>Zoom</span>
                      <span>{frame.scale.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={2.2}
                      step={0.05}
                      value={frame.scale}
                      onChange={(e) => setFrame({ ...frame, scale: Number(e.target.value) })}
                      className="w-full accent-accent"
                    />
                  </div>
                  <ToggleField
                    label="Soft edge fade (blends background)"
                    checked={frame.softFade}
                    onChange={(v) => setFrame({ ...frame, softFade: v })}
                  />
                  <button
                    type="button"
                    onClick={() => setFrame({ x: 50, y: 22, scale: 1, height: 420, aspect: frame.aspect, softFade: frame.softFade })}
                    className="bento-btn-secondary h-8 w-full text-xs cursor-pointer"
                  >
                    Center &amp; default size
                  </button>
                  <ToggleField
                    label="Show hero image"
                    checked={Boolean(data.hero.showreelVisible)}
                    onChange={(v) => setData({ ...data, hero: { ...data.hero, showreelVisible: v } })}
                  />
                </div>
              );
            })()
          ) : null}
          <div className="flex gap-2">
            <button type="button" onClick={resetHero} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save hero" saving={saving} saved={justSaved} onClick={() => void saveHero()} />
          </div>
        </div>
      );
    }

    if (k === "service") {
      const idx = data.services.findIndex((r) => r.id === selected.id);
      const row = data.services[idx];
      if (!row) return null;
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Service Inspector</p>
          <TextField label="Title" value={String(row.title ?? "")} onChange={(v) => updateLocalRow("services", row.id, { title: v })} />
          <TextField label="Slug" value={String(row.slug ?? "")} onChange={(v) => updateLocalRow("services", row.id, { slug: v })} />
          <TextField label="Short description" multiline value={String(row.shortDescription ?? "")} onChange={(v) => updateLocalRow("services", row.id, { shortDescription: v })} />
          <ToggleField label="Lead discipline (wide card)" checked={Boolean(row.isLead)} onChange={(v) => updateLocalRow("services", row.id, { isLead: v })} />
          <ToggleField label="Visible on site" checked={Boolean(row.isVisible)} onChange={(v) => updateLocalRow("services", row.id, { isVisible: v })} />
          <div className="flex gap-2">
            <button type="button" onClick={() => void moveRow("services", data.services, idx, -1)} className="bento-btn-secondary flex h-8 flex-1 items-center justify-center gap-1 text-xs cursor-pointer"><ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} /> Up</button>
            <button type="button" onClick={() => void moveRow("services", data.services, idx, 1)} className="bento-btn-secondary flex h-8 flex-1 items-center justify-center gap-1 text-xs cursor-pointer"><ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} /> Down</button>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => resetRow("services", row.id)} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save service" saving={saving} saved={justSaved} onClick={() => void saveRow("services", row)} />
          </div>
          <button type="button" onClick={() => void deleteRow("services", row.id, String(row.title))} className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-negative/40 text-xs text-negative cursor-pointer"><Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Delete</button>
        </div>
      );
    }

    if (k === "project") {
      const idx = data.projects.findIndex((r) => r.id === selected.id);
      const row = data.projects[idx];
      if (!row) return null;
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Project Inspector</p>
          <TextField label="Title" value={String(row.title ?? "")} onChange={(v) => updateLocalRow("projects", row.id, { title: v })} />
          <div className="space-y-1.5">
            <label className="block text-xs text-muted">Category</label>
            <select
              value={String(row.categoryId ?? "")}
              onChange={(e) => updateLocalRow("projects", row.id, { categoryId: Number(e.target.value) })}
              className="h-9 w-full rounded-lg border border-border bg-bg px-3 text-sm text-fg"
            >
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>{String(c.name)}</option>
              ))}
            </select>
          </div>
          <TextField label="Card summary" multiline value={String(row.summary ?? "")} onChange={(v) => updateLocalRow("projects", row.id, { summary: v })} />
          <TextField label="Tools used" value={String(row.toolsUsed ?? "")} onChange={(v) => updateLocalRow("projects", row.id, { toolsUsed: v })} />
          <TextField label="YouTube URL (opens video popup)" value={String(row.youtubeUrl ?? "")} onChange={(v) => updateLocalRow("projects", row.id, { youtubeUrl: v })} />
          <div className="space-y-2">
            <TextField label="Image URL (opens image popup / thumbnail)" value={String(row.coverUrl ?? "")} onChange={(v) => updateLocalRow("projects", row.id, { coverUrl: v })} />
            <UploadButton folder="creative-portfolio/images" label="Upload image" onUploaded={(url) => updateLocalRow("projects", row.id, { coverUrl: url })} />
          </div>
          <ToggleField label="Visible on site" checked={Boolean(row.isVisible)} onChange={(v) => updateLocalRow("projects", row.id, { isVisible: v })} />
          <div className="flex gap-2">
            <button type="button" onClick={() => void moveRow("projects", data.projects, idx, -1)} className="bento-btn-secondary flex h-8 flex-1 items-center justify-center gap-1 text-xs cursor-pointer"><ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} /> Earlier</button>
            <button type="button" onClick={() => void moveRow("projects", data.projects, idx, 1)} className="bento-btn-secondary flex h-8 flex-1 items-center justify-center gap-1 text-xs cursor-pointer"><ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} /> Later</button>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => resetRow("projects", row.id)} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save project" saving={saving} saved={justSaved} onClick={() => void saveRow("projects", row)} />
          </div>
          <button type="button" onClick={() => void deleteRow("projects", row.id, String(row.title))} className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-negative/40 text-xs text-negative cursor-pointer"><Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Delete</button>
        </div>
      );
    }

    if (k === "process") {
      const idx = data.processSteps.findIndex((r) => r.id === selected.id);
      const row = data.processSteps[idx];
      if (!row) return null;
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">Process Step</p>
          <TextField label="Step #" value={String(row.stepNumber ?? "")} onChange={(v) => updateLocalRow("processSteps", row.id, { stepNumber: v })} />
          <TextField label="Title" value={String(row.title ?? "")} onChange={(v) => updateLocalRow("processSteps", row.id, { title: v })} />
          <TextField label="Description" multiline value={String(row.description ?? "")} onChange={(v) => updateLocalRow("processSteps", row.id, { description: v })} />
          <div className="flex gap-2">
            <button type="button" onClick={() => void moveRow("process-steps", data.processSteps, idx, -1)} className="bento-btn-secondary flex h-8 flex-1 items-center justify-center gap-1 text-xs cursor-pointer"><ArrowUp className="h-3.5 w-3.5" strokeWidth={1.5} /> Up</button>
            <button type="button" onClick={() => void moveRow("process-steps", data.processSteps, idx, 1)} className="bento-btn-secondary flex h-8 flex-1 items-center justify-center gap-1 text-xs cursor-pointer"><ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} /> Down</button>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => resetRow("processSteps", row.id)} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save step" saving={saving} saved={justSaved} onClick={() => void saveRow("process-steps", row)} />
          </div>
          <button type="button" onClick={() => void deleteRow("process-steps", row.id, String(row.title))} className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-negative/40 text-xs text-negative cursor-pointer"><Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Delete</button>
        </div>
      );
    }

    if (k === "about-bio" || k === "contact-details") {
      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">
            {k === "contact-details" ? "Contact Email & WhatsApp" : "Background / Bio"}
          </p>
          {k === "contact-details" ? (
            <>
              <TextField
                label="Public email"
                value={String(data.settings.publicEmail ?? "")}
                onChange={(v) => setData({ ...data, settings: { ...data.settings, publicEmail: v } })}
              />
              <TextField
                label="WhatsApp number (with country code, e.g. 8801640026177)"
                value={String(data.settings.whatsappNumber ?? "")}
                onChange={(v) => setData({ ...data, settings: { ...data.settings, whatsappNumber: v } })}
              />
            </>
          ) : (
            <>
              <TextField label="Bio" multiline value={String(data.settings.bio ?? "")} onChange={(v) => setData({ ...data, settings: { ...data.settings, bio: v } })} />
              <TextField label="Location" value={String(data.settings.location ?? "")} onChange={(v) => setData({ ...data, settings: { ...data.settings, location: v } })} />
            </>
          )}
          <div className="flex gap-2">
            <button type="button" onClick={resetSettings} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save changes" saving={saving} saved={justSaved} onClick={() => void saveSettings()} />
          </div>
        </div>
      );
    }

    if (k === "skill" || k === "education" || k === "certification" || k === "faq" || k === "social") {
      const cfgMap = {
        skill: { stateKey: "skills" as const, resource: "skills", title: "Tool / Skill", labelField: "name" },
        education: { stateKey: "education" as const, resource: "education", title: "Education", labelField: "degree" },
        certification: { stateKey: "certifications" as const, resource: "certifications", title: "Certification", labelField: "title" },
        faq: { stateKey: "faqs" as const, resource: "faqs", title: "FAQ Item", labelField: "question" },
        social: { stateKey: "socialLinks" as const, resource: "social-links", title: "Social Link", labelField: "label" },
      };
      const cfg = cfgMap[k];
      const row = (data[cfg.stateKey] as AnyRow[]).find((r) => r.id === selected.id);
      if (!row) return null;

      return (
        <div className="space-y-4">
          <p className="font-mono text-xs text-accent">{cfg.title}</p>
          {k === "skill" ? (
            <>
              <TextField label="Name" value={String(row.name ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { name: v })} />
              <TextField label="Group" value={String(row.groupLabel ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { groupLabel: v })} />
            </>
          ) : null}
          {k === "education" ? (
            <>
              <TextField label="Degree" value={String(row.degree ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { degree: v })} />
              <TextField label="Institution" value={String(row.institution ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { institution: v })} />
              <TextField label="Period" value={String(row.period ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { period: v })} />
            </>
          ) : null}
          {k === "certification" ? (
            <>
              <TextField label="Title" value={String(row.title ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { title: v })} />
              <TextField label="Issuer" value={String(row.issuer ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { issuer: v })} />
              <TextField label="Year" value={String(row.issueYear ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { issueYear: v })} />
              <TextField label="Credential URL" value={String(row.credentialUrl ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { credentialUrl: v })} />
            </>
          ) : null}
          {k === "faq" ? (
            <>
              <TextField label="Question" value={String(row.question ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { question: v })} />
              <TextField label="Answer" multiline value={String(row.answer ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { answer: v })} />
            </>
          ) : null}
          {k === "social" ? (
            <>
              <TextField label="Platform" value={String(row.platform ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { platform: v })} />
              <TextField label="Label" value={String(row.label ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { label: v })} />
              <TextField label="URL" value={String(row.url ?? "")} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { url: v })} />
            </>
          ) : null}
          <ToggleField label="Visible" checked={Boolean(row.isVisible)} onChange={(v) => updateLocalRow(cfg.stateKey, row.id, { isVisible: v })} />
          <div className="flex gap-2">
            <button type="button" onClick={() => resetRow(cfg.stateKey, row.id)} className="bento-btn-secondary inline-flex h-9 items-center justify-center gap-1.5 px-3 text-xs cursor-pointer"><RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} /> Reset</button>
            <SaveButton label="Save" saving={saving} saved={justSaved} onClick={() => void saveRow(cfg.resource, row)} />
          </div>
          <button type="button" onClick={() => void deleteRow(cfg.resource, row.id, String(row[cfg.labelField]))} className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg border border-negative/40 text-xs text-negative cursor-pointer"><Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} /> Delete</button>
        </div>
      );
    }

    return (
      <p className="text-xs text-muted">
        Click any element on the canvas to edit its text, link, media, or visibility.
      </p>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      {/* Top Studio Bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b border-border bg-surface px-4">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent">
            Studio
          </span>
          <span className="font-display text-sm text-fg">Visual Portfolio Editor</span>
          {toast ? (
            <span
              role="status"
              className={`rounded-md px-2.5 py-1 text-xs ${
                toast.kind === "ok"
                  ? "bg-accent-soft text-accent"
                  : "bg-negative/15 text-negative"
              }`}
            >
              {toast.text}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {showInspector ? (
            <button
              type="button"
              onClick={resetWholeSection}
              className="bento-btn-secondary inline-flex h-8 items-center gap-1.5 px-3 text-xs cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden sm:inline">Reset section</span>
            </button>
          ) : null}
          <Link
            href="/"
            target="_blank"
            className="bento-btn-secondary inline-flex h-8 items-center gap-1.5 px-3 text-xs"
          >
            Live Site <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="bento-btn-secondary inline-flex h-8 items-center gap-1.5 px-3 text-xs cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* 3-Panel Studio Workspace */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[224px_1fr_320px]">
        {/* Left: Section Navigator */}
        <aside className="border-b border-border bg-surface p-3 lg:border-b-0 lg:border-r">
          <p className="mb-2 px-2 text-xs text-muted">Sections</p>
          <nav aria-label="Editor sections" className="flex flex-wrap gap-1 lg:flex-col">
            {LEFT_SECTIONS.filter((s) => s.group === "canvas").map((item) => {
              const Icon = item.icon;
              const sec = sectionOf(item.key);
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => switchTab(item.key)}
                  className={`flex h-9 items-center justify-between gap-2 rounded-lg px-2.5 text-xs transition-colors duration-150 cursor-pointer ${
                    active ? "bg-surface-2 text-fg" : "text-muted hover:bg-bg/60 hover:text-fg"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {sec ? (
                    sec.isVisible ? (
                      <Eye className="h-3 w-3 text-accent/80" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3 w-3 text-muted/60" strokeWidth={1.5} aria-hidden="true" />
                    )
                  ) : null}
                </button>
              );
            })}
          </nav>

          <p className="mb-2 mt-5 px-2 text-xs text-muted">System</p>
          <nav aria-label="System sections" className="flex flex-wrap gap-1 lg:flex-col">
            {LEFT_SECTIONS.filter((s) => s.group === "system").map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => switchTab(item.key)}
                  className={`flex h-9 items-center gap-2 rounded-lg px-2.5 text-xs transition-colors duration-150 cursor-pointer ${
                    active ? "bg-surface-2 text-fg" : "text-muted hover:bg-bg/60 hover:text-fg"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 hidden items-center gap-2 border-t border-border px-2 pt-3 text-xs text-muted lg:flex">
            <User className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span className="truncate">{username}</span>
          </div>
        </aside>

        {/* Center: Live Visual Preview Canvas */}
        <main className="min-w-0 overflow-y-auto bg-bg">{renderCanvas()}</main>

        {/* Right: Properties Inspector */}
        {showInspector ? (
          <aside className="border-t border-border bg-surface p-4 lg:border-t-0 lg:border-l">
            {renderInspector()}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
