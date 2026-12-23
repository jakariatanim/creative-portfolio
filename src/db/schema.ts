import {
  sqliteTable,
  integer,
  text,
  index,
} from "drizzle-orm/sqlite-core";

const nowIso = () => new Date().toISOString();

/* =========================================================
   1. SITE GROUP: site_settings, hero, nav_items, sections, social_links
========================================================= */

export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey(),
  siteName: text("site_name").notNull(),
  logoText: text("logo_text").notNull(),
  logoUrl: text("logo_url").notNull().default(""),
  headline: text("headline").notNull().default(""),
  bio: text("bio").notNull().default(""),
  publicEmail: text("public_email").notNull().default(""),
  whatsappNumber: text("whatsapp_number").notNull().default(""),
  whatsappEnabled: integer("whatsapp_enabled", { mode: "boolean" }).notNull().default(false),
  location: text("location").notNull().default(""),
  cvUrl: text("cv_url").notNull().default(""),
  headerCtaLabel: text("header_cta_label").notNull().default("Hire Me"),
  headerCtaHref: text("header_cta_href").notNull().default("#contact"),
  headerCtaVisible: integer("header_cta_visible", { mode: "boolean" }).notNull().default(true),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  ogImageUrl: text("og_image_url").notNull().default(""),
  footerText: text("footer_text").notNull().default(""),
  defaultTheme: text("default_theme").notNull().default("dark"), // "dark" | "light"
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const hero = sqliteTable("hero", {
  id: integer("id").primaryKey(),
  badgeText: text("badge_text").notNull().default("Open for freelance projects"),
  badgeVisible: integer("badge_visible", { mode: "boolean" }).notNull().default(true),
  headline: text("headline").notNull(),
  subheadline: text("subheadline").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  avatarVisible: integer("avatar_visible", { mode: "boolean" }).notNull().default(true),
  showreelYoutubeUrl: text("showreel_youtube_url").notNull().default(""),
  showreelTitle: text("showreel_title").notNull().default("Showreel"),
  showreelDuration: text("showreel_duration").notNull().default(""),
  showreelVisible: integer("showreel_visible", { mode: "boolean" }).notNull().default(true),
  primaryCtaLabel: text("primary_cta_label").notNull().default("View Selected Work"),
  primaryCtaHref: text("primary_cta_href").notNull().default("#work"),
  primaryCtaVisible: integer("primary_cta_visible", { mode: "boolean" }).notNull().default(true),
  secondaryCtaLabel: text("secondary_cta_label").notNull().default("Start a Project"),
  secondaryCtaHref: text("secondary_cta_href").notNull().default("#contact"),
  secondaryCtaVisible: integer("secondary_cta_visible", { mode: "boolean" }).notNull().default(true),
  cvButtonLabel: text("cv_button_label").notNull().default("Download CV"),
  cvButtonVisible: integer("cv_button_visible", { mode: "boolean" }).notNull().default(true),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const navItems = sqliteTable("nav_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  label: text("label").notNull(),
  href: text("href").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const sections = sqliteTable("sections", {
  key: text("key").primaryKey(),
  heading: text("heading").notNull(),
  subheading: text("subheading").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const socialLinks = sqliteTable("social_links", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  platform: text("platform").notNull(),
  label: text("label").notNull(),
  url: text("url").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

/* =========================================================
   2. WORK GROUP: services, categories, projects, project_media, project_metrics, skills
========================================================= */

export const services = sqliteTable("services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  shortDescription: text("short_description").notNull().default(""),
  description: text("description").notNull().default(""),
  isLead: integer("is_lead", { mode: "boolean" }).notNull().default(false),
  isHighlighted: integer("is_highlighted", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  serviceId: integer("service_id").references(() => services.id, { onDelete: "set null" }),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const projects = sqliteTable(
  "projects",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    serviceId: integer("service_id").references(() => services.id, { onDelete: "set null" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    status: text("status").notNull().default("draft"), // "draft" | "published"
    isFeatured: integer("is_featured", { mode: "boolean" }).notNull().default(false),
    isPractice: integer("is_practice", { mode: "boolean" }).notNull().default(true),
    practiceLabel: text("practice_label").notNull().default("Practice / Concept"),
    clientName: text("client_name").notNull().default(""),
    role: text("role").notNull().default(""),
    toolsUsed: text("tools_used").notNull().default(""),
    format: text("format").notNull().default("16:9"), // "16:9" | "9:16" | "gallery" | "campaign"
    duration: text("duration").notNull().default(""),
    campaignDuration: text("campaign_duration").notNull().default(""),
    problem: text("problem").notNull().default(""),
    solution: text("solution").notNull().default(""),
    result: text("result").notNull().default(""),
    coverUrl: text("cover_url").notNull().default(""),
    coverAlt: text("cover_alt").notNull().default(""),
    youtubeUrl: text("youtube_url").notNull().default(""),
    beforeImageUrl: text("before_image_url").notNull().default(""),
    afterImageUrl: text("after_image_url").notNull().default(""),
    externalUrl: text("external_url").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at").notNull().$defaultFn(nowIso),
    updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
  },
  (table) => [
    index("projects_status_idx").on(table.status),
    index("projects_category_idx").on(table.categoryId),
  ],
);

export const projectMedia = sqliteTable(
  "project_media",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    type: text("type").notNull().default("image"), // "image" | "youtube" | "before" | "after"
    url: text("url").notNull(),
    alt: text("alt").notNull().default(""),
    caption: text("caption").notNull().default(""),
    aspectRatio: text("aspect_ratio").notNull().default("16:9"), // "16:9" | "9:16" | "4:5" | "1:1"
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: text("created_at").notNull().$defaultFn(nowIso),
  },
  (table) => [index("project_media_project_idx").on(table.projectId)],
);

export const projectMetrics = sqliteTable(
  "project_metrics",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    projectId: integer("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    value: text("value").notNull(),
    note: text("note").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: text("created_at").notNull().$defaultFn(nowIso),
  },
  (table) => [index("project_metrics_project_idx").on(table.projectId)],
);

export const skills = sqliteTable("skills", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  serviceId: integer("service_id").references(() => services.id, { onDelete: "set null" }),
  groupLabel: text("group_label").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

/* =========================================================
   3. CONTENT GROUP: process_steps, education, certifications, client_logos, testimonials, faqs
========================================================= */

export const processSteps = sqliteTable("process_steps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  stepNumber: text("step_number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const education = sqliteTable("education", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  degree: text("degree").notNull(),
  institution: text("institution").notNull(),
  period: text("period").notNull().default(""),
  note: text("note").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const certifications = sqliteTable("certifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  issuer: text("issuer").notNull(),
  issueYear: text("issue_year").notNull().default(""),
  credentialUrl: text("credential_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const clientLogos = sqliteTable("client_logos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  logoUrl: text("logo_url").notNull(),
  websiteUrl: text("website_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const testimonials = sqliteTable("testimonials", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull().default(""),
  quote: text("quote").notNull(),
  avatarUrl: text("avatar_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const faqs = sqliteTable("faqs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isVisible: integer("is_visible", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

/* =========================================================
   4. SYSTEM GROUP: messages, admin_users, rate_limits
========================================================= */

export const messages = sqliteTable(
  "messages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    service: text("service").notNull().default(""),
    budget: text("budget").notNull().default(""),
    body: text("body").notNull(),
    isRead: integer("is_read", { mode: "boolean" }).notNull().default(false),
    isArchived: integer("is_archived", { mode: "boolean" }).notNull().default(false),
    emailSent: integer("email_sent", { mode: "boolean" }).notNull().default(false),
    emailError: text("email_error").notNull().default(""),
    createdAt: text("created_at").notNull().$defaultFn(nowIso),
  },
  (table) => [index("messages_created_idx").on(table.createdAt)],
);

export const adminUsers = sqliteTable("admin_users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  passwordSalt: text("password_salt").notNull(),
  sessionVersion: integer("session_version").notNull().default(1),
  createdAt: text("created_at").notNull().$defaultFn(nowIso),
  updatedAt: text("updated_at").notNull().$defaultFn(nowIso),
});

export const rateLimits = sqliteTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  resetAt: integer("reset_at").notNull(), // unix epoch ms
});
